"""
Gaussian Splatting + YOLO Pipeline with TRUE 3D Spatial Instance Deduplication

The core insight:
  - Old approach: "chair seen in 5 frames = 1 chair"  (WRONG for real scenes)
  - New approach: "chairs whose camera rays converge at the same 3D point = same chair"
                  "chairs whose rays diverge to different 3D regions = different chairs"

This correctly handles:
  - 8 chairs around a dining table → 8 unique chair instances
  - 1 table visible from 20 cameras → 1 table instance
  - 3 fire extinguishers in different hallways → 3 unique instances
"""

import os, shutil, subprocess, glob, json
import numpy as np
from collections import defaultdict
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from ultralytics import YOLO

app = FastAPI(title="GaussianSplat + YOLO Spatial API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

BASE_DIR          = "/home/sandhya/backup/hydroavia/Backend"
BASE_MISSIONS_DIR = os.path.join(BASE_DIR, "public/missions")
BASE_TEMP_OUTPUT  = os.path.join(BASE_DIR, "temp_outputs")
PLY_FILES_ROOT    = os.path.join(BASE_DIR, "plyfiles")

for d in [BASE_MISSIONS_DIR, BASE_TEMP_OUTPUT, PLY_FILES_ROOT]:
    os.makedirs(d, exist_ok=True)

yolo_model = YOLO("yolov8s.pt")

# ─────────────────────────────────────────────────────────────────────────────
# STEP 1: Per-frame NMS
# Remove overlapping boxes for the SAME object within a single image.
# ─────────────────────────────────────────────────────────────────────────────

MIN_CONF      = 0.30
NMS_IOU_THRES = 0.45

def iou(b1, b2):
    ix1, iy1 = max(b1[0], b2[0]), max(b1[1], b2[1])
    ix2, iy2 = min(b1[2], b2[2]), min(b1[3], b2[3])
    inter = max(0, ix2-ix1) * max(0, iy2-iy1)
    union = (b1[2]-b1[0])*(b1[3]-b1[1]) + (b2[2]-b2[0])*(b2[3]-b2[1]) - inter
    return inter/union if union > 0 else 0.0

def per_frame_nms(detections):
    dets = [d for d in detections if d["confidence"] >= MIN_CONF]
    by_img = defaultdict(list)
    for d in dets:
        by_img[d["image_path"]].append(d)
    result = []
    for dets_in_img in by_img.values():
        by_cls = defaultdict(list)
        for d in dets_in_img:
            by_cls[d["class"]].append(d)
        for cls_dets in by_cls.values():
            cls_dets.sort(key=lambda x: -x["confidence"])
            kept = []
            for d in cls_dets:
                if not any(iou(d["bbox"], k["bbox"]) > NMS_IOU_THRES for k in kept):
                    kept.append(d)
            result.extend(kept)
    return result


# ─────────────────────────────────────────────────────────────────────────────
# STEP 2: 3D Spatial Instance Deduplication
#
# Algorithm:
#   For each detection, compute a 3D ray from camera centre through bbox centre.
#   Within each class, cluster detections whose rays come within
#   `ray_distance_threshold` of each other → same physical object.
#   Rays that diverge → different physical instances.
#
# Result: one entry per unique physical object, with its estimated 3D position.
# ─────────────────────────────────────────────────────────────────────────────

RAY_DIST_THRESHOLD = 1.2   # metres — tune per scene scale

def ray_ray_distance(o1, d1, o2, d2):
    """Shortest distance between two infinite 3D rays."""
    cross = np.cross(d1, d2)
    denom = np.linalg.norm(cross)
    if denom < 1e-6:                        # parallel
        return np.linalg.norm(np.cross(d1, o2 - o1))
    return abs(np.dot(cross, o2 - o1)) / denom


def closest_approach_midpoint(o1, d1, o2, d2):
    """Midpoint of the shortest segment between two skew lines (= estimated 3D point)."""
    cross = np.cross(d1, d2)
    denom = np.dot(cross, cross)
    if denom < 1e-9:
        return (o1 + o2) / 2.0
    diff = o2 - o1
    t1 = np.dot(np.cross(diff, d2), cross) / denom
    t2 = np.dot(np.cross(diff, d1), cross) / denom
    return ((o1 + t1 * d1) + (o2 + t2 * d2)) / 2.0


def estimate_cluster_position(cluster):
    """Average midpoint across all ray-pairs in a cluster → 3D centroid."""
    if len(cluster) == 1:
        # Project 3 metres along the single ray as a rough estimate
        o, d = cluster[0]["ray_origin"], cluster[0]["ray_dir"]
        pt = o + d * 3.0
        return {"x": float(pt[0]), "y": float(pt[1]), "z": float(pt[2])}
    pts = []
    for i in range(len(cluster)):
        for j in range(i + 1, len(cluster)):
            pts.append(closest_approach_midpoint(
                cluster[i]["ray_origin"], cluster[i]["ray_dir"],
                cluster[j]["ray_origin"], cluster[j]["ray_dir"],
            ))
    avg = np.mean(pts, axis=0)
    return {"x": float(avg[0]), "y": float(avg[1]), "z": float(avg[2])}


def spatial_instance_dedup(detections, cameras_path):
    """
    Core spatial dedup.
    Returns list of spatialObject dicts, one per unique physical object instance.
    """
    if not os.path.exists(cameras_path):
        print("⚠️  cameras.json missing — sequential fallback")
        return sequential_fallback(detections)

    with open(cameras_path) as f:
        cameras_data = json.load(f)

    required = {"img_name", "position", "rotation", "fx", "fy", "width", "height"}
    if not cameras_data or not required.issubset(cameras_data[0].keys()):
        print("⚠️  cameras.json incomplete — sequential fallback")
        return sequential_fallback(detections)

    cam_map = {c["img_name"]: c for c in cameras_data}

    # Attach 3D ray to each detection
    enriched = []
    for det in detections:
        img_name = os.path.basename(det["image_path"])
        if img_name not in cam_map:
            continue
        cam  = cam_map[img_name]
        pos  = np.array(cam["position"])
        rot  = np.array(cam["rotation"])
        bbox = det["bbox"]
        cx   = (bbox[0] + bbox[2]) / 2.0
        cy   = (bbox[1] + bbox[3]) / 2.0
        px, py = cam["width"] / 2.0, cam["height"] / 2.0
        dir_c = np.array([(cx - px) / cam["fx"], (cy - py) / cam["fy"], 1.0])
        dir_c /= np.linalg.norm(dir_c)
        enriched.append({**det, "ray_origin": pos, "ray_dir": rot.dot(dir_c)})

    # Group by class, then cluster by 3D spatial proximity
    by_class = defaultdict(list)
    for e in enriched:
        by_class[e["class"]].append(e)

    spatial_objects = []
    obj_id = 0

    for cls, dets in by_class.items():
        clusters = []
        for det in dets:
            placed = False
            for cluster in clusters:
                # Check distance to every ray already in this cluster
                if any(
                    ray_ray_distance(
                        det["ray_origin"], det["ray_dir"],
                        ex["ray_origin"],  ex["ray_dir"]
                    ) < RAY_DIST_THRESHOLD
                    for ex in cluster
                ):
                    cluster.append(det)
                    placed = True
                    break
            if not placed:
                clusters.append([det])

        for cluster in clusters:
            best     = max(cluster, key=lambda x: x["confidence"])
            pos3d    = estimate_cluster_position(cluster)
            frames   = list({os.path.basename(d["image_path"]) for d in cluster})

            spatial_objects.append({
                "id":                  f"obj_{obj_id:04d}",
                "class":               cls,
                "confidence":          best["confidence"],
                "estimatedPosition":   pos3d,
                "seenByFrames":        frames,
                "seenFromCount":       len(cluster),
                "representativeFrame": os.path.basename(best["image_path"]),
                "representativeBbox":  best["bbox"],
            })
            obj_id += 1

    print(f"✅ Spatial dedup complete: {len(enriched)} detections → {len(spatial_objects)} unique objects")
    return spatial_objects


# ─────────────────────────────────────────────────────────────────────────────
# STEP 2b: Sequential fallback (no cameras.json)
# ─────────────────────────────────────────────────────────────────────────────

def sequential_fallback(detections, window=5, step=3):
    by_img   = defaultdict(list)
    for d in detections:
        by_img[d["image_path"]].append(d)
    imgs_sorted = sorted(by_img.keys(), key=lambda p: int(''.join(filter(str.isdigit, os.path.basename(p))) or '0'))

    window_best = {}
    for idx, img_path in enumerate(imgs_sorted):
        grp = idx // step
        for d in by_img[img_path]:
            key = (d["class"], grp)
            if key not in window_best or d["confidence"] > window_best[key]["confidence"]:
                window_best[key] = d

    spatial_objects = []
    for i, ((cls, grp), best) in enumerate(window_best.items()):
        spatial_objects.append({
            "id":                  f"obj_{i:04d}",
            "class":               cls,
            "confidence":          best["confidence"],
            "estimatedPosition":   None,      # no 3D info available
            "seenByFrames":        [os.path.basename(best["image_path"])],
            "seenFromCount":       1,
            "representativeFrame": os.path.basename(best["image_path"]),
            "representativeBbox":  best["bbox"],
        })
    return spatial_objects


# ─────────────────────────────────────────────────────────────────────────────
# YOLO runner
# ─────────────────────────────────────────────────────────────────────────────

def run_yolo(mission_id, image_dir, output_path, temp_dir):
    print(f"🔥 YOLO started for {mission_id}")
    image_paths = (
        glob.glob(os.path.join(image_dir, "**/*.jpg"),  recursive=True) +
        glob.glob(os.path.join(image_dir, "**/*.jpeg"), recursive=True) +
        glob.glob(os.path.join(image_dir, "**/*.png"),  recursive=True)
    )
    print(f"📸 {len(image_paths)} images found")

    raw = []
    for img in image_paths:
        try:
            for r in yolo_model(img, verbose=False):
                if r.boxes is None or len(r.boxes) == 0:
                    continue
                for box in r.boxes:
                    raw.append({
                        "image_path": img,
                        "class":      yolo_model.names[int(box.cls[0])],
                        "confidence": float(box.conf[0]),
                        "bbox":       box.xyxy[0].tolist(),
                    })
        except Exception as e:
            print(f"YOLO error on {img}: {e}")

    print(f"🔍 Raw detections: {len(raw)}")

    # Step 1: per-frame NMS
    after_nms = per_frame_nms(raw)
    print(f"🔍 After NMS: {len(after_nms)}")

    # Step 2: 3D spatial instance dedup
    cameras_path   = os.path.join(temp_dir, "cameras.json")
    spatial_objects = spatial_instance_dedup(after_nms, cameras_path)

    # Build objectSummary: class → count of unique instances
    object_summary = defaultdict(int)
    for obj in spatial_objects:
        object_summary[obj["class"]] += 1

    # Build per-image map for backend (image_path → list of representative detections)
    per_image = defaultdict(list)
    for obj in spatial_objects:
        per_image[obj["representativeFrame"]].append({
            "objectId":   obj["id"],
            "class":      obj["class"],
            "confidence": obj["confidence"],
            "bbox":       obj["representativeBbox"],
            "position3d": obj["estimatedPosition"],
        })

    payload = {
        # The ONLY authoritative list — one entry per unique physical object
        "spatialObjects": spatial_objects,

        # Class → instance count (e.g., {"chair": 3, "table": 1})
        "objectSummary": dict(object_summary),

        # Per-representative-image detections (for missionFiles mapping)
        "perImage": dict(per_image),

        # Stats
        "stats": {
            "totalImages":      len(image_paths),
            "rawDetections":    len(raw),
            "afterNMS":         len(after_nms),
            "uniqueObjects":    len(spatial_objects),
        },
    }

    with open(output_path, "w") as f:
        json.dump(payload, f, indent=2)
    print(f"📁 Saved — {len(spatial_objects)} unique spatial objects: {dict(object_summary)}")


# ─────────────────────────────────────────────────────────────────────────────
# Training
# ─────────────────────────────────────────────────────────────────────────────

def run_training(mission_id, input_dir, temp_dir):
    try:
        bash = (
            "source /opt/conda/etc/profile.d/conda.sh && conda activate gsplat && "
            "python3 convert.py -s images && "
            "python3 train.py -s images -m /workspace/output --iterations 2000 --save_iterations 2000 && "
            "chown -R 1000:1000 /workspace/output"
        )
        proc = subprocess.Popen(
            ["docker","run","--rm","--gpus","all",
             "-v",f"{os.path.abspath(input_dir)}:/workspace/images/input",
             "-v",f"{os.path.abspath(temp_dir)}:/workspace/output",
             "gsplat-image","bash","-c", bash],
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True
        )
        for line in proc.stdout:
            print(f"[{mission_id}] {line.strip()}")
        proc.wait()

        if proc.returncode == 0:
            found = glob.glob(os.path.join(temp_dir, "**/point_cloud.ply"), recursive=True)
            if found:
                shutil.copy2(sorted(found)[-1], os.path.join(PLY_FILES_ROOT, f"{mission_id}.ply"))
                print("✅ PLY copied")
        else:
            print("❌ Training failed — running YOLO anyway")

        run_yolo(mission_id, input_dir, os.path.join(temp_dir, "detections.json"), temp_dir)
    except Exception as e:
        print(f"❌ {e}")


# ─────────────────────────────────────────────────────────────────────────────
# API
# ─────────────────────────────────────────────────────────────────────────────

class MissionCreate(BaseModel):
    missisonfolderName: str

class TrainingStart(BaseModel):
    mission_folder: str

@app.post("/api/createmission")
async def create_mission(data: MissionCreate):
    os.makedirs(os.path.join(BASE_MISSIONS_DIR, data.missisonfolderName), exist_ok=True)
    return {"status": True}

@app.post("/api/start-training")
async def start_training(data: TrainingStart, bg: BackgroundTasks):
    mission_id = data.mission_folder.replace("mission_", "")
    input_dir  = os.path.join(BASE_MISSIONS_DIR, data.mission_folder)
    temp_dir   = os.path.join(BASE_TEMP_OUTPUT, mission_id)
    if not os.path.exists(input_dir):
        raise HTTPException(404, "Mission folder not found")
    os.makedirs(temp_dir, exist_ok=True)
    bg.add_task(run_training, mission_id, input_dir, temp_dir)
    return {"status": True}

@app.get("/api/get-detections/{mission_id}")
def get_detections(mission_id: str):
    p = os.path.join(BASE_TEMP_OUTPUT, mission_id, "detections.json")
    if not os.path.exists(p):
        return {"status": False}
    with open(p) as f:
        data = json.load(f)
    return {"status": True, "data": data}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
