#//unique frmaes only showing with all other frames null
import os
import shutil
import subprocess
import glob
import json
import numpy as np
from collections import defaultdict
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

model = YOLO("yolov8s.pt")

# ─────────────────────────────────────────────────────────────────────────────
# Step 1: Per-frame IoU NMS (removes duplicate boxes for same object in 1 image)
# ─────────────────────────────────────────────────────────────────────────────

MIN_CONFIDENCE = 0.35   # discard anything below this
NMS_IOU_THRESHOLD = 0.45  # boxes above this IoU = same object, keep highest conf

def compute_iou(box1, box2):
    """IoU between two [x1,y1,x2,y2] boxes."""
    ix1 = max(box1[0], box2[0])
    iy1 = max(box1[1], box2[1])
    ix2 = min(box1[2], box2[2])
    iy2 = min(box1[3], box2[3])
    inter = max(0, ix2 - ix1) * max(0, iy2 - iy1)
    area1 = (box1[2] - box1[0]) * (box1[3] - box1[1])
    area2 = (box2[2] - box2[0]) * (box2[3] - box2[1])
    union = area1 + area2 - inter
    return inter / union if union > 0 else 0.0


def deduplicate_per_frame(detections):
    """
    For each image, apply class-wise NMS.
    Returns a flat list with per-frame duplicates removed.
    """
    # Filter low confidence first
    detections = [d for d in detections if d["confidence"] >= MIN_CONFIDENCE]

    # Group by image path
    by_image = defaultdict(list)
    for det in detections:
        by_image[det["image_path"]].append(det)

    result = []
    for img_path, dets in by_image.items():
        # Group by class
        by_class = defaultdict(list)
        for d in dets:
            by_class[d["class"]].append(d)

        for cls, cls_dets in by_class.items():
            # Sort descending by confidence
            cls_dets.sort(key=lambda x: -x["confidence"])
            kept = []
            for d in cls_dets:
                suppressed = any(
                    compute_iou(d["bbox"], k["bbox"]) > NMS_IOU_THRESHOLD
                    for k in kept
                )
                if not suppressed:
                    kept.append(d)
            result.extend(kept)

    return result


# ─────────────────────────────────────────────────────────────────────────────
# Step 2a: Cross-frame dedup using 3D rays (requires cameras.json)
# ─────────────────────────────────────────────────────────────────────────────

def deduplicate_3d_rays(detections, cameras_path, distance_threshold=0.5):
    """
    Cast a 3D ray through each bbox center using camera intrinsics/extrinsics.
    Two detections of the same class whose rays come within distance_threshold
    are the same physical object — keep only the highest confidence one.
    """
    if not os.path.exists(cameras_path):
        return None   # Signal caller to use fallback

    with open(cameras_path, "r") as f:
        cameras_data = json.load(f)

    # Validate that cameras.json has the required fields
    required = {"img_name", "position", "rotation", "fx", "fy", "width", "height"}
    if not cameras_data or not required.issubset(cameras_data[0].keys()):
        print("⚠️  cameras.json missing required fields — falling back to sequential dedup")
        return None

    cam_map = {cam["img_name"]: cam for cam in cameras_data}
    unique_objects = []

    for det in detections:
        img_name = os.path.basename(det["image_path"])
        if img_name not in cam_map:
            continue

        cam = cam_map[img_name]
        pos = np.array(cam["position"])
        rot = np.array(cam["rotation"])

        bbox = det["bbox"]
        cx = (bbox[0] + bbox[2]) / 2.0
        cy = (bbox[1] + bbox[3]) / 2.0

        px = cam["width"] / 2.0
        py = cam["height"] / 2.0
        dir_c = np.array([(cx - px) / cam["fx"], (cy - py) / cam["fy"], 1.0])
        dir_c /= np.linalg.norm(dir_c)
        dir_w = rot.dot(dir_c)

        matched = False
        for obj in unique_objects:
            if obj["class"] != det["class"]:
                continue

            orig1, d1 = obj["ray_pos"], obj["ray_dir"]
            orig2, d2 = pos, dir_w
            cross = np.cross(d1, d2)
            denom = np.linalg.norm(cross)

            if denom < 1e-6:
                dist = np.linalg.norm(np.cross(d1, orig1 - orig2))
            else:
                dist = abs(np.dot(cross, orig2 - orig1)) / denom

            if dist < distance_threshold:
                matched = True
                if det["confidence"] > obj["best_detection"]["confidence"]:
                    obj["best_detection"] = det
                    obj["ray_pos"] = pos
                    obj["ray_dir"] = dir_w
                break

        if not matched:
            unique_objects.append({
                "class": det["class"],
                "ray_pos": pos,
                "ray_dir": dir_w,
                "best_detection": det,
            })

    return [obj["best_detection"] for obj in unique_objects]


# ─────────────────────────────────────────────────────────────────────────────
# Step 2b: Sequential window fallback (no cameras.json needed)
# ─────────────────────────────────────────────────────────────────────────────

def deduplicate_sequential(detections, window_size=5, step=3):
    """
    Sort images by filename number. Slide a window of `window_size` frames
    with stride `step`. Within each window, keep only the highest-confidence
    detection per class. This removes cross-frame duplicates caused by
    overlapping camera positions in sequential photo captures.
    """
    by_image = defaultdict(list)
    for det in detections:
        by_image[det["image_path"]].append(det)

    # Sort images numerically by the digits in their filename
    def img_sort_key(p):
        base = os.path.basename(p)
        digits = "".join(filter(str.isdigit, base))
        return int(digits) if digits else 0

    sorted_images = sorted(by_image.keys(), key=img_sort_key)

    # (class, window_group) → best detection
    unique_map = {}

    for idx, img_path in enumerate(sorted_images):
        window_group = idx // step
        for det in by_image[img_path]:
            key = (det["class"], window_group)
            if key not in unique_map or det["confidence"] > unique_map[key]["confidence"]:
                unique_map[key] = det

    return list(unique_map.values())


# ─────────────────────────────────────────────────────────────────────────────
# YOLO runner
# ─────────────────────────────────────────────────────────────────────────────

def run_yolo(mission_id, image_dir, output_path, temp_out_dir):
    print(f"🔥 YOLO STARTED for {mission_id}")

    image_paths = glob.glob(os.path.join(image_dir, "**/*.jpg"), recursive=True)
    image_paths += glob.glob(os.path.join(image_dir, "**/*.jpeg"), recursive=True)
    image_paths += glob.glob(os.path.join(image_dir, "**/*.png"), recursive=True)
    print(f"📸 Found {len(image_paths)} images")

    raw_results = []

    for img in image_paths:
        try:
            results = model(img, verbose=False)
            for r in results:
                if r.boxes is None or len(r.boxes) == 0:
                    continue
                for box in r.boxes:
                    raw_results.append({
                        "image_path": img,
                        "class": model.names[int(box.cls[0])],
                        "confidence": float(box.conf[0]),
                        "bbox": box.xyxy[0].tolist(),
                    })
        except Exception as e:
            print(f"YOLO error on {img}: {e}")

    print(f"🔍 Raw detections: {len(raw_results)}")

    # ── Step 1: Per-frame NMS ─────────────────────────────────────────────────
    after_nms = deduplicate_per_frame(raw_results)
    print(f"🔍 After per-frame NMS + confidence filter: {len(after_nms)}")

    # ── Step 2: Cross-frame dedup ─────────────────────────────────────────────
    cameras_path = os.path.join(temp_out_dir, "cameras.json")
    clean_results = deduplicate_3d_rays(after_nms, cameras_path, distance_threshold=0.5)

    if clean_results is None:
        print("ℹ️  Using sequential window fallback for cross-frame dedup")
        clean_results = deduplicate_sequential(after_nms, window_size=5, step=3)

    print(f"✅ Final unique detections: {len(clean_results)}")

    # ── Build per-image detection map (for backend to map back to files) ──────
    # Each image only gets detections where IT was the best representative frame
    per_image_map = defaultdict(list)
    for det in clean_results:
        per_image_map[det["image_path"]].append(det)

    # ── Unique milestone counts ───────────────────────────────────────────────
    object_counts = defaultdict(int)
    for det in clean_results:
        object_counts[det["class"]] += 1

    final_payload = {
        "detections": clean_results,          # flat list, used by backend per-file mapping
        "per_image": dict(per_image_map),     # image_path → [detections] (convenience)
        "AIDetectedMilestones": {
            "Object": dict(object_counts)     # ← these are NOW truly unique counts
        },
    }

    with open(output_path, "w") as f:
        json.dump(final_payload, f, indent=2)

    print(f"📁 Saved detections.json  |  unique objects: {dict(object_counts)}")


# ─────────────────────────────────────────────────────────────────────────────
# Training task
# ─────────────────────────────────────────────────────────────────────────────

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
            "gsplat-image", "bash", "-c", bash_script,
        ]

        process = subprocess.Popen(
            docker_cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True
        )
        for line in process.stdout:
            print(f"[{mission_id}] {line.strip()}")
        process.wait()

        if process.returncode != 0:
            print("❌ Training failed — continuing with YOLO anyway")
        else:
            print("✅ Training completed")
            found = glob.glob(os.path.join(abs_temp_out, "**/point_cloud.ply"), recursive=True)
            if found:
                found.sort(reverse=True)
                shutil.copy2(found[0], os.path.join(PLY_FILES_ROOT, f"{mission_id}.ply"))
                print(f"✅ PLY copied")

        output_json = os.path.join(abs_temp_out, "detections.json")
        run_yolo(mission_id, abs_input, output_json, abs_temp_out)
        print("🎯 YOLO COMPLETED")

    except Exception as e:
        print(f"❌ Error: {e}")


# ─────────────────────────────────────────────────────────────────────────────
# API routes
# ─────────────────────────────────────────────────────────────────────────────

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
