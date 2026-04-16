import os
import shutil
import subprocess
import glob
import json
import math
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
BASE_TEMP_OUTPUT  = os.path.join(BASE_DIR, "temp_outputs")
PLY_FILES_ROOT    = os.path.join(BASE_DIR, "plyfiles")

for folder in [BASE_MISSIONS_DIR, BASE_TEMP_OUTPUT, PLY_FILES_ROOT]:
    os.makedirs(folder, exist_ok=True)

model = YOLO("yolov8s.pt")

# ─────────────────────────────────────────────────────────────────────────────
# Tune this per scene size:
#   Small room      → 0.5
#   Medium room     → 1.0
#   Large open area → 2.0+
# ─────────────────────────────────────────────────────────────────────────────
DISTANCE_THRESHOLD = 1.0


# ================= CAMERA UTILS =================

def load_camera_positions(cameras_json_path):
    """
    Read cameras.json produced by Gaussian Splatting / COLMAP.
    Returns dict keyed by img_name (with and without extension) → [x, y, z].
    """
    if not os.path.exists(cameras_json_path):
        print(f"⚠️  cameras.json not found at {cameras_json_path}")
        return {}

    with open(cameras_json_path) as f:
        cameras = json.load(f)

    positions = {}
    for cam in cameras:
        img_name = cam.get("img_name", "")
        position = cam.get("position", [0.0, 0.0, 0.0])
        # Store both bare name and common extensions so lookups always hit
        positions[img_name]            = position
        positions[img_name + ".jpg"]   = position
        positions[img_name + ".JPG"]   = position
        positions[img_name + ".jpeg"]  = position
        positions[img_name + ".png"]   = position

    print(f"📷  Loaded {len(cameras)} camera entries from cameras.json")
    return positions


def camera_distance(pos1, pos2):
    """Euclidean distance between two [x, y, z] camera world positions."""
    return math.sqrt(sum((a - b) ** 2 for a, b in zip(pos1, pos2)))


# ================= DEDUPLICATION =================

def deduplicate_detections(all_detections, camera_positions, distance_threshold=DISTANCE_THRESHOLD):
    """
    Cluster YOLO detections that observe the SAME physical 3D object across
    multiple overlapping images.

    Algorithm (greedy NMS in camera space):
      1. Sort all detections by confidence descending.
      2. Take the highest-confidence unprocessed detection as a new unique object.
      3. Suppress every other detection of the same class whose camera is within
         `distance_threshold` world units of the seed camera.
      4. Repeat until all detections are processed.

    Returns a list of unique objects, each pointing to its best representative image.
    """
    # Attach camera world position to every raw detection
    enriched = []
    for det in all_detections:
        img_name = os.path.basename(det["image_path"])
        # Try full name first, then strip extension
        cam_pos = (
            camera_positions.get(img_name)
            or camera_positions.get(os.path.splitext(img_name)[0])
            or [0.0, 0.0, 0.0]          # fallback: no camera info → treat as isolated
        )
        enriched.append({**det, "img_name": img_name, "camera_pos": cam_pos})

    # Sort highest confidence first so the seed of each cluster is always the best detection
    enriched.sort(key=lambda x: -x["confidence"])

    suppressed   = set()
    unique_objects = []

    for i, det in enumerate(enriched):
        if i in suppressed:
            continue

        suppressed.add(i)
        observed_in = 1

        for j, other in enumerate(enriched):
            if j in suppressed:
                continue
            if other["class"] != det["class"]:
                continue
            dist = camera_distance(det["camera_pos"], other["camera_pos"])
            if dist < distance_threshold:
                suppressed.add(j)
                observed_in += 1

        unique_objects.append({
            "class":            det["class"],
            "confidence":       round(det["confidence"], 4),
            "bbox":             det["bbox"],
            "bestImage":        det["img_name"],          # filename only
            "bestImagePath":    det["image_path"],         # full disk path
            "cameraPosition":   det["camera_pos"],
            "observedInImages": observed_in,
            "clusterId":        len(unique_objects),
        })

    return unique_objects


# ================= YOLO =================

def run_yolo(mission_id, image_dir, output_path, temp_out_dir):
    print(f"🔥  YOLO STARTED for {mission_id}")
    all_detections = []

    # Collect all image files (common extensions)
    image_paths = []
    for ext in ("*.jpg", "*.JPG", "*.jpeg", "*.png", "*.PNG"):
        image_paths += glob.glob(os.path.join(image_dir, "**", ext), recursive=True)
    image_paths = list(set(image_paths))          # deduplicate paths
    print(f"📸  Found {len(image_paths)} images")

    # ── Run YOLO on every image ───────────────────────────────────────────────
    for img in image_paths:
        try:
            results = model(img)
            for r in results:
                if r.boxes is None:
                    continue
                for box in r.boxes:
                    all_detections.append({
                        "image_path": img,
                        "class":      model.names[int(box.cls[0])],
                        "confidence": float(box.conf[0]),
                        "bbox":       box.xyxy[0].tolist(),
                    })
        except Exception as e:
            print(f"YOLO error on {img}: {e}")

    print(f"📊  Raw detections: {len(all_detections)}")

    # ── Load COLMAP camera positions ──────────────────────────────────────────
    cameras_json_path = os.path.join(temp_out_dir, "cameras.json")
    camera_positions  = load_camera_positions(cameras_json_path)

    # ── Deduplicate → unique 3D objects ──────────────────────────────────────
    unique_objects = deduplicate_detections(all_detections, camera_positions)
    print(f"✅  Unique objects after deduplication: {len(unique_objects)}")

    # ── Build per-image detection map ─────────────────────────────────────────
    per_image = {}
    for det in all_detections:
        key = det["image_path"]
        per_image.setdefault(key, []).append({
            "class":      det["class"],
            "confidence": det["confidence"],
            "bbox":       det["bbox"],
        })

    # ── Filtered files: only images that had ≥1 detection ────────────────────
    filtered_files = [
        {
            "image_path": img_path,
            "img_name":   os.path.basename(img_path),
            "detections": per_image[img_path],
        }
        for img_path in per_image
    ]
    print(f"🗂️   Images with detections: {len(filtered_files)} / {len(image_paths)}")

    # ── Object summary counts (unique objects per class) ─────────────────────
    object_summary = {}
    for obj in unique_objects:
        object_summary[obj["class"]] = object_summary.get(obj["class"], 0) + 1

    # ── Write detections.json ─────────────────────────────────────────────────
    final_payload = {
        "uniqueObjects":  unique_objects,
        "filteredFiles":  filtered_files,
        "objectSummary":  object_summary,
        "stats": {
            "totalImages":          len(image_paths),
            "imagesWithDetections": len(filtered_files),
            "totalRawDetections":   len(all_detections),
            "uniqueObjectsFound":   len(unique_objects),
        },
    }

    with open(output_path, "w") as f:
        json.dump(final_payload, f, indent=2)

    print(f"📁  Saved detections.json  "
          f"({len(unique_objects)} unique objects, "
          f"{len(filtered_files)} images retained)")


# ================= TRAINING =================

def run_training_task(mission_id: str, input_dir: str, temp_out_dir: str):
    try:
        abs_input    = os.path.abspath(input_dir)
        abs_temp_out = os.path.abspath(temp_out_dir)
        print(f"🚀  Starting training for Mission: {mission_id}")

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
            "gsplat-image", "bash", "-c", bash_script,
        ]

        process = subprocess.Popen(
            docker_cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True
        )
        for line in process.stdout:
            print(f"[{mission_id}] {line.strip()}")
        process.wait()

        if process.returncode != 0:
            print("❌  Training failed — CONTINUING WITH YOLO anyway")
        else:
            print("✅  Training completed")
            found = glob.glob(os.path.join(abs_temp_out, "**/point_cloud.ply"), recursive=True)
            if found:
                found.sort(reverse=True)
                dest = os.path.join(PLY_FILES_ROOT, f"{mission_id}.ply")
                shutil.copy2(found[0], dest)
                print(f"✅  PLY copied → {dest}")

        # cameras.json is now on disk inside abs_temp_out — YOLO reads it directly
        output_json = os.path.join(abs_temp_out, "detections.json")
        run_yolo(mission_id, abs_input, output_json, abs_temp_out)
        print("🎯  YOLO + DEDUPLICATION COMPLETED")

    except Exception as e:
        print(f"❌  Error: {e}")


# ================= API =================

class MissionCreate(BaseModel):
    missisonfolderName: str

class TrainingStart(BaseModel):
    mission_folder: str


@app.post("/api/createmission")
async def create_mission(data: MissionCreate):
    p = os.path.join(BASE_MISSIONS_DIR, data.missisonfolderName)
    os.makedirs(p, exist_ok=True)
    return {"status": True}


@app.post("/api/start-training")
async def start_training(data: TrainingStart, background_tasks: BackgroundTasks):
    mission_id = data.mission_folder.replace("mission_", "")
    input_dir  = os.path.join(BASE_MISSIONS_DIR, data.mission_folder)
    temp_dir   = os.path.join(BASE_TEMP_OUTPUT, mission_id)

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
