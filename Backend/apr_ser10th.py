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
    object_counts = {}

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

                    object_counts[cls_name] = object_counts.get(cls_name, 0) + 1

        except Exception as e:
            print(f"YOLO error on {img}: {str(e)}")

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
            # ✅ Updated: 10000 iterations for higher quality Gaussian Splatting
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
            # ✅ Training failed — skip YOLO, no point running on bad data
            print("❌ Training failed — YOLO skipped to avoid bad detections")
            return

        print("✅ Training completed")

        # Copy PLY file
        search_pattern = os.path.join(abs_temp_out, "**/point_cloud.ply")
        found_files = glob.glob(search_pattern, recursive=True)
        if found_files:
            found_files.sort(reverse=True)
            source_ply = found_files[0]
            final_destination = os.path.join(PLY_FILES_ROOT, f"{mission_id}.ply")
            shutil.copy2(source_ply, final_destination)
            print(f"✅ PLY copied: {final_destination}")

        # ✅ YOLO runs ONLY after successful 10000-iteration training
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
