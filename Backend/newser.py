'''
import os
import shutil
import subprocess
import glob
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="Gaussian Training API")

# --- CORS CONFIGURATION ---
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

# Ensure directories exist
for folder in [BASE_MISSIONS_DIR, BASE_TEMP_OUTPUT, PLY_FILES_ROOT]:
    os.makedirs(folder, exist_ok=True)

# --- DATA MODELS (Schemas) ---
class MissionCreate(BaseModel):
    missisonfolderName: str

class TrainingStart(BaseModel):
    mission_folder: str

# --- BACKGROUND WORKER ---
def run_training_task(mission_id: str, input_dir: str, temp_out_dir: str):
    """The heavy lifting happens here in the background."""
    try:
        abs_input = os.path.abspath(input_dir)
        abs_temp_out = os.path.abspath(temp_out_dir)

        print(f"🚀 Starting training for Mission: {mission_id}")
        print(f"📂 Input Dir: {abs_input}")
        print(f"📂 Temp Output Dir: {abs_temp_out}")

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

        process = subprocess.Popen(
            docker_cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True
        )

        for line in process.stdout:
            print(f"[{mission_id}] {line.strip()}")

        process.wait()

        if process.returncode != 0:
            print(f"❌ Docker training failed for mission {mission_id}")
            return

        print("🔍 Searching for point_cloud.ply...")

        # Find all ply files
        search_pattern = os.path.join(abs_temp_out, "**/point_cloud.ply")
        found_files = glob.glob(search_pattern, recursive=True)

        if not found_files:
            print(f"❌ FAILED: point_cloud.ply not found for {mission_id}")
            return

        # Pick latest iteration ply
        def extract_iteration(path):
            parts = path.split("/")
            for p in parts:
                if "iteration_" in p:
                    return int(p.split("_")[1])
            return 0

        found_files.sort(key=extract_iteration, reverse=True)
        source_ply = found_files[0]

        print(f"📄 Found PLY: {source_ply}")

        # Copy to central ply folder
        final_destination = os.path.join(PLY_FILES_ROOT, f"{mission_id}.ply")
        shutil.copy2(source_ply, final_destination)

        print(f"✅ SUCCESS: Copied PLY to {final_destination}")
        print(f"📁 Temp folder kept at {abs_temp_out}")

    except Exception as e:
        print(f"❌ Error: {str(e)}")

# --- API ROUTES ---
@app.post("/api/createmission")
async def create_mission(data: MissionCreate):
    mission_id = data.missisonfolderName
    if not mission_id:
        raise HTTPException(status_code=400, detail="mission ID required")
    
    path = os.path.join(BASE_MISSIONS_DIR, mission_id)
    os.makedirs(path, exist_ok=True)

    return {"status": True, "id": mission_id, "path": path}

@app.post("/api/start-training")
async def start_training(data: TrainingStart, background_tasks: BackgroundTasks):
    mission_folder_name = data.mission_folder
    
    if not mission_folder_name:
        raise HTTPException(status_code=400, detail="mission_folder required")

    # Clean ID
    mission_id = mission_folder_name.replace("mission_", "")

    input_dir = os.path.join(BASE_MISSIONS_DIR, mission_folder_name)
    temp_out_dir = os.path.join(BASE_TEMP_OUTPUT, mission_id)
    
    if not os.path.exists(input_dir):
        raise HTTPException(status_code=404, detail="Mission folder not found")

    os.makedirs(temp_out_dir, exist_ok=True)

    background_tasks.add_task(run_training_task, mission_id, input_dir, temp_out_dir)

    return {"status": True, "message": f"Training started for ID: {mission_id}"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
    
'''

'''
#2code
import os
import shutil
import subprocess
import glob
import json
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from ultralytics import YOLO

app = FastAPI(title="Gaussian + YOLO API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = "/home/verababu/Downloads/hydroavia/Backend"
BASE_MISSIONS_DIR = os.path.join(BASE_DIR, "public/missions")
BASE_TEMP_OUTPUT = os.path.join(BASE_DIR, "temp_outputs")
PLY_FILES_ROOT = os.path.join(BASE_DIR, "plyfiles")

for folder in [BASE_MISSIONS_DIR, BASE_TEMP_OUTPUT, PLY_FILES_ROOT]:
    os.makedirs(folder, exist_ok=True)

# 🔥 LOAD YOLO
model = YOLO("yolov8s.pt")


# ================= YOLO =================
def run_yolo(mission_id, image_dir, output_path):
    print(f"🔥 YOLO STARTED for {mission_id}")

    results_list = []

    image_paths = glob.glob(os.path.join(image_dir, "**/*.jpg"), recursive=True)

    print(f"📸 Found {len(image_paths)} images")

    for img in image_paths:
        try:
            results = model(img)

            for r in results:
                if r.boxes is None:
                    continue

                for box in r.boxes:
                    cls = int(box.cls[0])
                    conf = float(box.conf[0])
                    xyxy = box.xyxy[0].tolist()

                    results_list.append({
                        "image_path": img,
                        "class": model.names[cls],
                        "confidence": conf,
                        "bbox": xyxy
                    })

        except Exception as e:
            print(f"YOLO error on {img}: {str(e)}")

    print(f"✅ Total detections: {len(results_list)}")

    with open(output_path, "w") as f:
        json.dump(results_list, f, indent=2)

    print(f"📁 Saved detections.json")


# ================= TRAINING =================
def run_training_task(mission_id: str, input_dir: str, temp_out_dir: str):
    try:
        abs_input = os.path.abspath(input_dir)
        abs_temp_out = os.path.abspath(temp_out_dir)

        print(f"🚀 Starting training for Mission: {mission_id}")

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

        process = subprocess.Popen(
            docker_cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True
        )

        for line in process.stdout:
            print(f"[{mission_id}] {line.strip()}")

        process.wait()

        if process.returncode != 0:
            print("❌ Training failed — CONTINUING WITH YOLO anyway")

        else:
            print("✅ Training completed")

            # Copy PLY (only if training worked)
            search_pattern = os.path.join(abs_temp_out, "**/point_cloud.ply")
            found_files = glob.glob(search_pattern, recursive=True)

            if found_files:
                found_files.sort(reverse=True)
                source_ply = found_files[0]

                final_destination = os.path.join(PLY_FILES_ROOT, f"{mission_id}.ply")
                shutil.copy2(source_ply, final_destination)

                print(f"✅ PLY copied: {final_destination}")

        # 🔥 ALWAYS RUN YOLO (THIS IS THE FIX)
        output_json = os.path.join(abs_temp_out, "detections.json")

        run_yolo(mission_id, abs_input, output_json)

        print("🎯 YOLO COMPLETED")

    except Exception as e:
        print(f"❌ Error: {str(e)}")


# ================= API =================
class MissionCreate(BaseModel):
    missisonfolderName: str

class TrainingStart(BaseModel):
    mission_folder: str


@app.post("/api/createmission")
async def create_mission(data: MissionCreate):
    path = os.path.join(BASE_MISSIONS_DIR, data.missisonfolderName)
    os.makedirs(path, exist_ok=True)

    return {"status": True}


@app.post("/api/start-training")
async def start_training(data: TrainingStart, background_tasks: BackgroundTasks):
    mission_id = data.mission_folder.replace("mission_", "")

    input_dir = os.path.join(BASE_MISSIONS_DIR, data.mission_folder)
    temp_dir = os.path.join(BASE_TEMP_OUTPUT, mission_id)

    if not os.path.exists(input_dir):
        raise HTTPException(status_code=404, detail="Mission folder not found")

    os.makedirs(temp_dir, exist_ok=True)

    background_tasks.add_task(run_training_task, mission_id, input_dir, temp_dir)

    return {"status": True}


@app.get("/api/get-detections/{mission_id}")
def get_detections(mission_id: str):
    file_path = os.path.join(BASE_TEMP_OUTPUT, mission_id, "detections.json")

    if not os.path.exists(file_path):
        return {"status": False}

    with open(file_path) as f:
        data = json.load(f)

    return {"status": True, "data": data}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)  
    
'''

#main code for before apr14
'''
import os
import shutil
import subprocess
import glob
import json
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from ultralytics import YOLO

app = FastAPI(title="Gaussian + YOLO API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = "/home/verababu/Downloads/hydroavia/Backend"
BASE_MISSIONS_DIR = os.path.join(BASE_DIR, "public/missions")
BASE_TEMP_OUTPUT = os.path.join(BASE_DIR, "temp_outputs")
PLY_FILES_ROOT = os.path.join(BASE_DIR, "plyfiles")

for folder in [BASE_MISSIONS_DIR, BASE_TEMP_OUTPUT, PLY_FILES_ROOT]:
    os.makedirs(folder, exist_ok=True)

# 🔥 LOAD YOLO
model = YOLO("yolov8s.pt")

# ================= YOLO =================
def run_yolo(mission_id, image_dir, output_path):
    print(f"🔥 YOLO STARTED for {mission_id}")
    results_list = []
    object_counts = {} # To store aggregate counts
    
    image_paths = glob.glob(os.path.join(image_dir, "**/*.jpg"), recursive=True)
    print(f"📸 Found {len(image_paths)} images")

    for img in image_paths:
        try:
            results = model(img)
            for r in results:
                if r.boxes is None:
                    continue
                for box in r.boxes:
                    cls_name = model.names[int(box.cls[0])]
                    conf = float(box.conf[0])
                    xyxy = box.xyxy[0].tolist()
                    
                    results_list.append({
                        "image_path": img,
                        "class": cls_name,
                        "confidence": conf,
                        "bbox": xyxy
                    })
                    
                    # Update aggregate counts
                    object_counts[cls_name] = object_counts.get(cls_name, 0) + 1
                    
        except Exception as e:
            print(f"YOLO error on {img}: {str(e)}")

    # Prepare final payload structure
    final_payload = {
        "detections": results_list,
        "AIDetectedMilestones": {
            "Object": object_counts
            
        }
    }

    print(f"✅ Total detections: {len(results_list)}")
    with open(output_path, "w") as f:
        json.dump(final_payload, f, indent=2)
    print(f"📁 Saved detections.json")

# ================= TRAINING =================
def run_training_task(mission_id: str, input_dir: str, temp_out_dir: str):
    try:
        abs_input = os.path.abspath(input_dir)
        abs_temp_out = os.path.abspath(temp_out_dir)
        print(f"🚀 Starting training for Mission: {mission_id}")
        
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
            print("❌ Training failed — CONTINUING WITH YOLO anyway")
        else:
            print("✅ Training completed")
            search_pattern = os.path.join(abs_temp_out, "**/point_cloud.ply")
            found_files = glob.glob(search_pattern, recursive=True)
            if found_files:
                found_files.sort(reverse=True)
                source_ply = found_files[0]
                final_destination = os.path.join(PLY_FILES_ROOT, f"{mission_id}.ply")
                shutil.copy2(source_ply, final_destination)
                print(f"✅ PLY copied: {final_destination}")

        output_json = os.path.join(abs_temp_out, "detections.json")
        run_yolo(mission_id, abs_input, output_json)
        print("🎯 YOLO COMPLETED")
    except Exception as e:
        print(f"❌ Error: {str(e)}")

# ================= API =================
class MissionCreate(BaseModel):
    missisonfolderName: str

class TrainingStart(BaseModel):
    mission_folder: str

@app.post("/api/createmission")
async def create_mission(data: MissionCreate):
    path = os.path.join(BASE_MISSIONS_DIR, data.missisonfolderName)
    os.makedirs(path, exist_ok=True)
    return {"status": True}

@app.post("/api/start-training")
async def start_training(data: TrainingStart, background_tasks: BackgroundTasks):
    mission_id = data.mission_folder.replace("mission_", "")
    input_dir = os.path.join(BASE_MISSIONS_DIR, data.mission_folder)
    temp_dir = os.path.join(BASE_TEMP_OUTPUT, mission_id)
    
    if not os.path.exists(input_dir):
        raise HTTPException(status_code=404, detail="Mission folder not found")
    
    os.makedirs(temp_dir, exist_ok=True)
    background_tasks.add_task(run_training_task, mission_id, input_dir, temp_dir)
    return {"status": True}

@app.get("/api/get-detections/{mission_id}")
def get_detections(mission_id: str):
    file_path = os.path.join(BASE_TEMP_OUTPUT, mission_id, "detections.json")
    if not os.path.exists(file_path):
        return {"status": False}
    with open(file_path) as f:
        data = json.load(f)
    return {"status": True, "data": data}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)     
    
'''


import os
import shutil
import subprocess
import glob
import json
import numpy as np
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from ultralytics import YOLO

app = FastAPI(title="Gaussian + YOLO API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = "/home/verababu/Downloads/hydroavia/Backend"
BASE_MISSIONS_DIR = os.path.join(BASE_DIR, "public/missions")
BASE_TEMP_OUTPUT = os.path.join(BASE_DIR, "temp_outputs")
PLY_FILES_ROOT = os.path.join(BASE_DIR, "plyfiles")

for folder in [BASE_MISSIONS_DIR, BASE_TEMP_OUTPUT, PLY_FILES_ROOT]:
    os.makedirs(folder, exist_ok=True)

# 🔥 LOAD YOLO
model = YOLO("yolov8s.pt")


# ================= 3D RAY DEDUPLICATION =================
def deduplicate_detections(detections, cameras_path, distance_threshold=0.5):
    """
    Uses COLMAP cameras.json to cast 3D rays from bounding boxes.
    If rays from different images intersect (are within distance_threshold),
    they are the same object. Keeps only the highest confidence detection.
    """
    if not os.path.exists(cameras_path):
        print("⚠️ cameras.json not found, skipping 3D deduplication.")
        return detections

    with open(cameras_path, 'r') as f:
        cameras_data = json.load(f)

    # Map image names to camera data for fast lookup
    cam_map = {cam['img_name']: cam for cam in cameras_data}
    unique_objects = []

    for det in detections:
        img_name = os.path.basename(det['image_path'])
        if img_name not in cam_map:
            continue

        cam = cam_map[img_name]
        pos = np.array(cam['position'])
        rot = np.array(cam['rotation'])

        # BBox center
        bbox = det['bbox']
        cx = (bbox[0] + bbox[2]) / 2.0
        cy = (bbox[1] + bbox[3]) / 2.0

        # Convert to normalized 3D ray (assuming center principal point)
        px = cam['width'] / 2.0
        py = cam['height'] / 2.0
        dir_c = np.array([(cx - px) / cam['fx'], (cy - py) / cam['fy'], 1.0])
        dir_c = dir_c / np.linalg.norm(dir_c)

        # Ray in world space
        dir_w = rot.dot(dir_c)

        matched = False
        for obj in unique_objects:
            if obj['class'] != det['class']:
                continue

            # Calculate shortest distance between the two 3D rays
            orig1, d1 = obj['ray_pos'], obj['ray_dir']
            orig2, d2 = pos, dir_w

            cross = np.cross(d1, d2)
            denom = np.linalg.norm(cross)

            if denom < 1e-6: # Rays are exactly parallel
                dist = np.linalg.norm(np.cross(d1, orig1 - orig2))
            else: # Standard shortest distance between skew lines
                dist = np.abs(np.dot(cross, orig2 - orig1)) / denom

            # If the distance between the two lines is tiny, it's the same object!
            if dist < distance_threshold:
                matched = True
                # Keep the detection with the highest YOLO confidence
                if det['confidence'] > obj['best_detection']['confidence']:
                    obj['best_detection'] = det
                    obj['ray_pos'] = pos
                    obj['ray_dir'] = dir_w
                break

        if not matched:
            unique_objects.append({
                'class': det['class'],
                'ray_pos': pos,
                'ray_dir': dir_w,
                'best_detection': det
            })

    # Return only the best detections from our unique objects
    return [obj['best_detection'] for obj in unique_objects]

# ================= YOLO =================
def run_yolo(mission_id, image_dir, output_path, temp_out_dir):
    print(f"🔥 YOLO STARTED for {mission_id}")
    raw_results_list = []
    
    image_paths = glob.glob(os.path.join(image_dir, "**/*.jpg"), recursive=True)
    print(f"📸 Found {len(image_paths)} images")

    for img in image_paths:
        try:
            results = model(img)
            for r in results:
                # 🛡️ Prevent saving empty detections
                if r.boxes is None or len(r.boxes) == 0:
                    continue
                    
                for box in r.boxes:
                    cls_name = model.names[int(box.cls[0])]
                    conf = float(box.conf[0])
                    xyxy = box.xyxy[0].tolist()
                    
                    raw_results_list.append({
                        "image_path": img,
                        "class": cls_name,
                        "confidence": conf,
                        "bbox": xyxy
                    })
                    
        except Exception as e:
            print(f"YOLO error on {img}: {str(e)}")

    print(f"🔍 Raw detections found: {len(raw_results_list)}")

    # 🔥 Apply 3D Deduplication
    cameras_path = os.path.join(temp_out_dir, "cameras.json")
    clean_results = deduplicate_detections(raw_results_list, cameras_path, distance_threshold=0.5)

    # Calculate final aggregate counts based ONLY on unique objects
    object_counts = {}
    for det in clean_results:
        cls_name = det['class']
        object_counts[cls_name] = object_counts.get(cls_name, 0) + 1

    # Prepare final payload structure
    final_payload = {
        "detections": clean_results,
        "AIDetectedMilestones": {
            "Object": object_counts
        }
    }

    print(f"✅ Unique deduplicated objects: {len(clean_results)}")
    with open(output_path, "w") as f:
        json.dump(final_payload, f, indent=2)
    print(f"📁 Saved final detections.json")

# ================= TRAINING =================
def run_training_task(mission_id: str, input_dir: str, temp_out_dir: str):
    try:
        abs_input = os.path.abspath(input_dir)
        abs_temp_out = os.path.abspath(temp_out_dir)
        print(f"🚀 Starting training for Mission: {mission_id}")
        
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
            print("❌ Training failed — CONTINUING WITH YOLO anyway")
        else:
            print("✅ Training completed")
            search_pattern = os.path.join(abs_temp_out, "**/point_cloud.ply")
            found_files = glob.glob(search_pattern, recursive=True)
            if found_files:
                found_files.sort(reverse=True)
                source_ply = found_files[0]
                final_destination = os.path.join(PLY_FILES_ROOT, f"{mission_id}.ply")
                shutil.copy2(source_ply, final_destination)
                print(f"✅ PLY copied: {final_destination}")

        # Pass temp_out_dir so YOLO can find cameras.json
        output_json = os.path.join(abs_temp_out, "detections.json")
        run_yolo(mission_id, abs_input, output_json, abs_temp_out)
        print("🎯 YOLO COMPLETED")
    except Exception as e:
        print(f"❌ Error: {str(e)}")

# ================= API =================
class MissionCreate(BaseModel):
    missisonfolderName: str

class TrainingStart(BaseModel):
    mission_folder: str

@app.post("/api/createmission")
async def create_mission(data: MissionCreate):
    path = os.path.join(BASE_MISSIONS_DIR, data.missisonfolderName)
    os.makedirs(path, exist_ok=True)
    return {"status": True}

@app.post("/api/start-training")
async def start_training(data: TrainingStart, background_tasks: BackgroundTasks):
    mission_id = data.mission_folder.replace("mission_", "")
    input_dir = os.path.join(BASE_MISSIONS_DIR, data.mission_folder)
    temp_dir = os.path.join(BASE_TEMP_OUTPUT, mission_id)
    
    if not os.path.exists(input_dir):
        raise HTTPException(status_code=404, detail="Mission folder not found")
    
    os.makedirs(temp_dir, exist_ok=True)
    background_tasks.add_task(run_training_task, mission_id, input_dir, temp_dir)
    return {"status": True}

@app.get("/api/get-detections/{mission_id}")
def get_detections(mission_id: str):
    file_path = os.path.join(BASE_TEMP_OUTPUT, mission_id, "detections.json")
    if not os.path.exists(file_path):
        return {"status": False}
    with open(file_path) as f:
        data = json.load(f)
    return {"status": True, "data": data}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)     
