#best working
'''
import os
import shutil
import subprocess
import glob
import json
import numpy as np
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from ultralytics import YOLO

app = FastAPI(title="Gaussian Training + YOLO API")

# Load YOLO model (global)
model = YOLO('/home/verababu/Downloads/hydroavia/Backend/yolov8s.pt')

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# BASE PATHS
BASE_DIR = "/home/verababu/Downloads/hydroavia/Backend"
BASE_MISSIONS_DIR = os.path.join(BASE_DIR, "public/missions")
BASE_TEMP_OUTPUT = os.path.join(BASE_DIR, "temp_outputs")
PLY_FILES_ROOT = os.path.join(BASE_DIR, "plyfiles")

for folder in [BASE_MISSIONS_DIR, BASE_TEMP_OUTPUT, PLY_FILES_ROOT]:
    os.makedirs(folder, exist_ok=True)

class MissionCreate(BaseModel):
    missisonfolderName: str

class TrainingStart(BaseModel):
    mission_folder: str

def run_yolo_detection(mission_id: str, input_dir: str):
    """Run YOLO on ALL images in mission folder"""
    detections = []
    image_extensions = ['*.jpg', '*.jpeg', '*.png', '*.JPG', '*.PNG']
    image_files = []
    
    for ext in image_extensions:
        image_files.extend(glob.glob(os.path.join(input_dir, ext)))
        image_files.extend(glob.glob(os.path.join(input_dir, "**", ext), recursive=True))
    
    print(f"🎯 Found {len(image_files)} images for YOLO")
    
    for img_path in image_files:
        results = model(img_path)
        if results[0].boxes is not None:
            boxes = results[0].boxes.xyxy.cpu().numpy()
            classes = results[0].boxes.cls.cpu().numpy()
            confidences = results[0].boxes.conf.cpu().numpy()
        else:
            boxes = np.array([])
            classes = np.array([])
            confidences = np.array([])
        
        detections.append({
            'image': os.path.basename(img_path),
            'boxes': boxes.tolist(),
            'classes': classes.tolist(),
            'confidences': confidences.tolist()
        })
    
    # Save detections
    det_path = os.path.join(PLY_FILES_ROOT, f"{mission_id}_detections.json")
    with open(det_path, 'w') as f:
        json.dump(detections, f, indent=2)
    
    print(f"✅ YOLO detections saved: {det_path} ({len(detections)} images)")
    return detections

def run_training_task(mission_id: str, input_dir: str, temp_out_dir: str):
    """FULL pipeline: YOLO → Gaussian Splatting → Copy"""
    try:
        print(f"\n🚀=== MISSION {mission_id} STARTED ===")
        
        # 1. YOLO Detection (before splatting)
        print("🎯 STEP 1: YOLO Detection")
        run_yolo_detection(mission_id, input_dir)
        
        # 2. Gaussian Splatting (Docker)
        print("🔄 STEP 2: Gaussian Splatting")
        abs_input = os.path.abspath(input_dir)
        abs_temp_out = os.path.abspath(temp_out_dir)
        os.makedirs(abs_temp_out, exist_ok=True)

        bash_script = (
            "source /opt/conda/etc/profile.d/conda.sh && "
            "conda activate gsplat && "
            "python3 convert.py -s images && "
            "python3 train.py -s images -m /workspace/output --iterations 1000 --save_iterations 1000 && "
            "chown -R 1000:1000 /workspace/output"
        )

        docker_cmd = [
            "docker", "run", "--rm", "--gpus", "all",
            "-v", f"{abs_input}:/workspace/images/input",
            "-v", f"{abs_temp_out}:/workspace/output",
            "gsplat-image", "bash", "-c", bash_script
        ]

        process = subprocess.Popen(docker_cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        for line in process.stdout:
            print(f"[{mission_id}] {line.strip()}")

        process.wait()
        if process.returncode != 0:
            print(f"❌ Docker FAILED for {mission_id}")
            return

        # 3. Copy LATEST PLY from iteration_1000
        print("📄 STEP 3: Copying point_cloud.ply")
        search_pattern = os.path.join(abs_temp_out, "**/point_cloud.ply")
        found_files = glob.glob(search_pattern, recursive=True)
        
        print(f"Found PLY files: {found_files}")
        
        if not found_files:
            print(f"❌ NO point_cloud.ply found for {mission_id}")
            return

        # Get LATEST iteration (iteration_1000)
        def extract_iteration(path):
            parts = os.path.basename(os.path.dirname(path)).split("_")
            return int(parts[1]) if len(parts) > 1 and parts[0] == "iteration" else 0

        found_files.sort(key=extract_iteration, reverse=True)
        source_ply = found_files[0]
        
        final_ply = os.path.join(PLY_FILES_ROOT, f"{mission_id}.ply")
        shutil.copy2(source_ply, final_ply)
        
        print(f"✅ SUCCESS: {final_ply}")
        print(f"✅ Temp folder: {temp_out_dir}")
        print(f"🎉 MISSION {mission_id} COMPLETE!\n")

    except Exception as e:
        print(f"❌ ERROR {mission_id}: {str(e)}")

# API Endpoints
@app.post("/api/createmission")
async def create_mission(data: MissionCreate):
    mission_folder = data.missisonfolderName  # e.g., "mission_69cf85153009659a3d666648"
    mission_id = mission_folder.replace("mission_", "")  # "69cf85153009659a3d666648"
    
    path = os.path.join(BASE_MISSIONS_DIR, mission_folder)
    os.makedirs(path, exist_ok=True)
    
    return {"status": True, "mission_folder": mission_folder, "mission_id": mission_id, "path": path}

@app.post("/api/start-training")
async def start_training(data: TrainingStart, background_tasks: BackgroundTasks):
    mission_folder_name = data.mission_folder  # "mission_69cf85153009659a3d666648"
    mission_id = mission_folder_name.replace("mission_", "")  # "69cf85153009659a3d666648"
    
    input_dir = os.path.join(BASE_MISSIONS_DIR, mission_folder_name)
    temp_out_dir = os.path.join(BASE_TEMP_OUTPUT, mission_id)
    
    if not os.path.exists(input_dir):
        raise HTTPException(status_code=404, detail=f"Mission folder not found: {input_dir}")
    
    background_tasks.add_task(run_training_task, mission_id, input_dir, temp_out_dir)
    return {"status": True, "message": f"YOLO + Splatting started for {mission_id}"}

@app.get("/api/ply/{mission_id}")
async def get_ply_info(mission_id: str):
    ply_path = os.path.join(PLY_FILES_ROOT, f"{mission_id}.ply")
    det_path = os.path.join(PLY_FILES_ROOT, f"{mission_id}_detections.json")
    
    return {
        "ply_exists": os.path.exists(ply_path),
        "detections_exists": os.path.exists(det_path),
        "ply_url": f"/Backend/plyfiles/{mission_id}.ply",
        "detections_url": f"/api/ply/{mission_id}/detections"
    }

@app.get("/api/ply/{mission_id}/detections")
async def get_detections(mission_id: str):
    det_path = os.path.join(PLY_FILES_ROOT, f"{mission_id}_detections.json")
    if os.path.exists(det_path):
        return FileResponse(det_path, media_type='application/json')
    raise HTTPException(status_code=404, detail="Detections not found")
'''

import os
import shutil
import subprocess
import glob
import numpy as np
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from ultralytics import YOLO
import cv2

app = FastAPI(title="Gaussian Training API")

# Load YOLO model once
model = YOLO('/home/verababu/Downloads/hydroavia/Backend/yolov8s.pt')

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- BASE PATHS ---
BASE_DIR = "/home/verababu/Downloads/hydroavia/Backend"
BASE_MISSIONS_DIR = os.path.join(BASE_DIR, "public/missions")
BASE_TEMP_OUTPUT = os.path.join(BASE_DIR, "temp_outputs")
PLY_FILES_ROOT = os.path.join(BASE_DIR, "plyfiles")

for folder in [BASE_MISSIONS_DIR, BASE_TEMP_OUTPUT, PLY_FILES_ROOT]:
    os.makedirs(folder, exist_ok=True)

class MissionCreate(BaseModel):
    missisonfolderName: str

class TrainingStart(BaseModel):
    mission_folder: str

def run_yolo_detection(mission_id: str, input_dir: str):
    """Run YOLO on all images in mission folder"""
    detections = []
    image_files = glob.glob(os.path.join(input_dir, "*.jpg")) + \
                  glob.glob(os.path.join(input_dir, "*.png")) + \
                  glob.glob(os.path.join(input_dir, "*.jpeg"))
    
    for img_path in image_files:
        results = model(img_path)
        boxes = results[0].boxes.xyxy.cpu().numpy() if results[0].boxes is not None else np.array([])
        classes = results[0].boxes.cls.cpu().numpy() if results[0].boxes is not None else np.array([])
        confidences = results[0].boxes.conf.cpu().numpy() if results[0].boxes is not None else np.array([])
        
        detections.append({
            'image': os.path.basename(img_path),
            'boxes': boxes.tolist(),
            'classes': classes.tolist(),
            'confidences': confidences.tolist()
        })
    
    # Save detections JSON
    det_path = os.path.join(PLY_FILES_ROOT, f"{mission_id}_detections.json")
    import json
    with open(det_path, 'w') as f:
        json.dump(detections, f)
    
    print(f"✅ YOLO detections saved: {det_path}")
    return detections

def run_training_task(mission_id: str, input_dir: str, temp_out_dir: str):
    """Enhanced training with YOLO"""
    try:
        # STEP 1: Run YOLO first
        print(f"🎯 Running YOLO detection for {mission_id}")
        run_yolo_detection(mission_id, input_dir)
        
        # STEP 2: Original Gaussian Splatting
        abs_input = os.path.abspath(input_dir)
        abs_temp_out = os.path.abspath(temp_out_dir)

        print(f"🚀 Starting Gaussian Splatting for Mission: {mission_id}")
        
        bash_script = (
            "source /opt/conda/etc/profile.d/conda.sh && "
            "conda activate gsplat && "
            "python3 convert.py -s images && "
            "python3 train.py -s images -m /workspace/output --iterations 1000 --save_iterations 1000 && "
            "chown -R 1000:1000 /workspace/output"
        )

        docker_cmd = [
            "docker", "run", "--rm", "--gpus", "all",
            "-v", f"{abs_input}:/workspace/images/input",
            "-v", f"{abs_temp_out}:/workspace/output",
            "gsplat-image", "bash", "-c", bash_script
        ]

        process = subprocess.Popen(docker_cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        for line in process.stdout:
            print(f"[{mission_id}] {line.strip()}")

        process.wait()
        
        if process.returncode != 0:
            print(f"❌ Docker training failed for mission {mission_id}")
            return

        # STEP 3: Copy PLY file
        search_pattern = os.path.join(abs_temp_out, "**/point_cloud.ply")
        found_files = glob.glob(search_pattern, recursive=True)

        if not found_files:
            print(f"❌ FAILED: point_cloud.ply not found for {mission_id}")
            return

        def extract_iteration(path):
            parts = path.split("/")
            for p in parts:
                if "iteration_" in p:
                    return int(p.split("_")[1])
            return 0

        found_files.sort(key=extract_iteration, reverse=True)
        source_ply = found_files[0]
        final_destination = os.path.join(PLY_FILES_ROOT, f"{mission_id}.ply")
        shutil.copy2(source_ply, final_destination)

        print(f"✅ COMPLETE: PLY + YOLO saved for {mission_id}")

    except Exception as e:
        print(f"❌ Error: {str(e)}")

# --- NEW API: Serve detections ---
@app.get("/api/ply/{mission_id}/detections")
async def get_detections(mission_id: str):
    det_path = os.path.join(PLY_FILES_ROOT, f"{mission_id}_detections.json")
    if os.path.exists(det_path):
        return FileResponse(det_path, media_type='application/json')
    raise HTTPException(status_code=404, detail="Detections not found")

# Original endpoints unchanged
@app.post("/api/createmission")
async def create_mission(data: MissionCreate):
    mission_id = data.missisonfolderName.replace("mission_", "")
    path = os.path.join(BASE_MISSIONS_DIR, data.missisonfolderName)
    os.makedirs(path, exist_ok=True)
    return {"status": True, "id": mission_id, "path": path}

@app.post("/api/start-training")
async def start_training(data: TrainingStart, background_tasks: BackgroundTasks):
    mission_folder_name = data.mission_folder
    mission_id = mission_folder_name.replace("mission_", "")
    input_dir = os.path.join(BASE_MISSIONS_DIR, mission_folder_name)
    temp_out_dir = os.path.join(BASE_TEMP_OUTPUT, mission_id)
    
    if not os.path.exists(input_dir):
        raise HTTPException(status_code=404, detail="Mission folder not found")

    os.makedirs(temp_out_dir, exist_ok=True)
    background_tasks.add_task(run_training_task, mission_id, input_dir, temp_out_dir)
    return {"status": True, "message": f"Training + YOLO started for ID: {mission_id}"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
