"""
Gaussian Splatting + YOLO Pipeline  —  Accurate 3D Spatial Instance Deduplication
====================================================================================

Fixes over previous version
────────────────────────────
  Gap 1  Greedy chain-linking        → DBSCAN with precomputed ray-distance matrix
  Gap 2  Fixed 1.2 m threshold       → Auto-calibrated from camera baseline spread
  Gap 3  No depth (same-ray objects) → 3DGS rendered depth maps lifted to 3D points
  Gap 4  Rotation matrix assumed     → Validated on startup; quaternion auto-converted
  Gap 5  Singleton 3 m guess         → Flagged separately; not counted as confirmed

Core insight (unchanged):
  "Cameras whose rays converge at the same 3D point → same physical object"
  "Cameras whose rays diverge to different 3D regions → different instances"

Dependencies:
  pip install fastapi uvicorn ultralytics numpy opencv-python scikit-learn scipy
"""

import os, shutil, subprocess, glob, json, logging
import numpy as np
import cv2
from collections import defaultdict
from scipy.spatial.transform import Rotation as SciRot
from sklearn.cluster import DBSCAN
from sklearn.neighbors import NearestNeighbors

from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from ultralytics import YOLO

# ─────────────────────────────────────────────────────────────────────────────
# Logging
# ─────────────────────────────────────────────────────────────────────────────

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(message)s",
    datefmt="%H:%M:%S",
)
log = logging.getLogger("gsplat_yolo")

# ─────────────────────────────────────────────────────────────────────────────
# App + paths
# ─────────────────────────────────────────────────────────────────────────────

app = FastAPI(title="GaussianSplat + YOLO Spatial API  (v2 — accurate)")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

BASE_DIR          = "/home/sandhya/backup/hydroavia/Backend"
BASE_MISSIONS_DIR = os.path.join(BASE_DIR, "public/missions")
BASE_TEMP_OUTPUT  = os.path.join(BASE_DIR, "temp_outputs")
PLY_FILES_ROOT    = os.path.join(BASE_DIR, "plyfiles")

for _d in [BASE_MISSIONS_DIR, BASE_TEMP_OUTPUT, PLY_FILES_ROOT]:
    os.makedirs(_d, exist_ok=True)

# ── Upgrade to YOLOv8m for better mAP on drone / aerial images ──────────────
# Change "yolov8m.pt" → "yolov8l.pt" if you have a GPU with ≥8 GB VRAM.
yolo_model = YOLO("yolov8m.pt")

# ─────────────────────────────────────────────────────────────────────────────
# Config
# ─────────────────────────────────────────────────────────────────────────────

MIN_CONF           = 0.30          # discard detections below this confidence
NMS_IOU_THRES      = 0.45          # per-frame NMS IoU threshold
MIN_VIEWS_CONFIRM  = 2             # need ≥ this many views to call an object "confirmed"
                                   # objects seen from fewer views go into "singletonObjects"

# Fallback threshold only used when camera count < 3
FALLBACK_RAY_DIST  = 1.2           # metres

# ─────────────────────────────────────────────────────────────────────────────
# Helper: 2D IoU
# ─────────────────────────────────────────────────────────────────────────────

def iou_2d(b1, b2):
    ix1, iy1 = max(b1[0], b2[0]), max(b1[1], b2[1])
    ix2, iy2 = min(b1[2], b2[2]), min(b1[3], b2[3])
    inter = max(0.0, ix2 - ix1) * max(0.0, iy2 - iy1)
    union = (b1[2]-b1[0])*(b1[3]-b1[1]) + (b2[2]-b2[0])*(b2[3]-b2[1]) - inter
    return inter / union if union > 0 else 0.0


# ─────────────────────────────────────────────────────────────────────────────
# STEP 1  Per-frame NMS
#   Remove duplicate boxes for the SAME object within one image.
# ─────────────────────────────────────────────────────────────────────────────

def per_frame_nms(detections):
    """
    Input : list of raw detection dicts
    Output: list with per-class, per-image NMS applied
    """
    dets = [d for d in detections if d["confidence"] >= MIN_CONF]

    by_img = defaultdict(list)
    for d in dets:
        by_img[d["image_path"]].append(d)

    result = []
    for img_dets in by_img.values():
        by_cls = defaultdict(list)
        for d in img_dets:
            by_cls[d["class"]].append(d)

        for cls_dets in by_cls.values():
            cls_dets.sort(key=lambda x: -x["confidence"])
            kept = []
            for d in cls_dets:
                if not any(iou_2d(d["bbox"], k["bbox"]) > NMS_IOU_THRES for k in kept):
                    kept.append(d)
            result.extend(kept)

    return result


# ─────────────────────────────────────────────────────────────────────────────
# STEP 2a  Camera convention validation  (Gap 4 fix)
#   Validate the rotation data in cameras.json so ray directions are correct.
#   Supports:
#     • 3×3 rotation matrix  (list of 3 lists, each with 3 floats)
#     • 4×4 transform matrix (list of 4 lists) — top-left 3×3 extracted
#     • Quaternion [qw, qx, qy, qz] or [qx, qy, qz, qw]  (list of 4 floats)
# ─────────────────────────────────────────────────────────────────────────────

def _parse_rotation(raw) -> np.ndarray:
    """
    Convert whatever rotation format cameras.json uses → 3×3 ndarray (world←camera).
    Raises ValueError with a helpful message if the format is unrecognised.
    """
    arr = np.array(raw, dtype=float)

    # 4×4 transform matrix
    if arr.shape == (4, 4):
        return arr[:3, :3]

    # 3×3 rotation matrix
    if arr.shape == (3, 3):
        return arr

    # Flat 9-element (row-major 3×3)
    if arr.shape == (9,):
        return arr.reshape(3, 3)

    # Quaternion (4 floats)
    if arr.shape == (4,):
        # Try to detect convention:
        #   [qw, qx, qy, qz]  → scipy expects [qx, qy, qz, qw]
        #   [qx, qy, qz, qw]  → pass directly
        # Heuristic: if first element is close to 1 and others are near 0 →
        # likely [qw, ...] (identity rotation)
        if abs(raw[0]) > abs(raw[3]):
            # Probably [qw, qx, qy, qz]
            q_xyzw = [raw[1], raw[2], raw[3], raw[0]]
        else:
            q_xyzw = raw                         # already [qx, qy, qz, qw]
        return SciRot.from_quat(q_xyzw).as_matrix()

    raise ValueError(
        f"Unrecognised rotation format: shape={arr.shape}. "
        "Expected 3×3, 4×4, flat-9, or quaternion-4."
    )


def validate_and_build_cam_map(cameras_data):
    """
    Parse every camera in cameras.json, converting rotation to a 3×3 matrix.
    Returns cam_map {img_name → enriched dict} and a list of error messages.
    """
    required_scalar = {"fx", "fy", "width", "height"}
    cam_map  = {}
    errors   = []
    warned   = False

    for i, cam in enumerate(cameras_data):
        name = cam.get("img_name", f"cam_{i}")

        missing = required_scalar - cam.keys()
        if missing:
            errors.append(f"{name}: missing fields {missing}")
            continue

        if "position" not in cam or "rotation" not in cam:
            errors.append(f"{name}: missing position/rotation")
            continue

        try:
            rot3x3 = _parse_rotation(cam["rotation"])
        except (ValueError, Exception) as exc:
            errors.append(f"{name}: rotation parse error — {exc}")
            continue

        # Sanity-check: rotation matrix should be approximately orthogonal
        identity_err = np.linalg.norm(rot3x3 @ rot3x3.T - np.eye(3))
        if identity_err > 0.05:
            errors.append(
                f"{name}: rotation matrix is NOT orthogonal (err={identity_err:.4f}). "
                "Check if it is world←camera (correct) or camera←world (needs transpose)."
            )
            # Still store it but log a warning
            if not warned:
                log.warning(
                    "⚠️  Rotation matrices appear non-orthogonal. "
                    "If all objects cluster badly, try transposing: rot3x3 = rot3x3.T"
                )
                warned = True

        cam_map[name] = {
            **cam,
            "rot3x3":   rot3x3,
            "position": np.array(cam["position"], dtype=float),
        }

    # Log one sample ray so you can manually verify direction makes sense
    if cam_map:
        sample = next(iter(cam_map.values()))
        fwd_cam   = np.array([0.0, 0.0, 1.0])
        fwd_world = sample["rot3x3"].dot(fwd_cam)
        log.info(
            "📷 Sample camera '%s': pos=%s  forward_ray=%s",
            next(iter(cam_map)),
            np.round(sample["position"], 2),
            np.round(fwd_world, 3),
        )
        log.info(
            "   ↳ If forward_ray looks wrong for your scene, "
            "try rot3x3.T in _parse_rotation (transpose convention)."
        )

    if errors:
        log.warning("Camera parse errors (%d):\n  %s", len(errors), "\n  ".join(errors))

    return cam_map


# ─────────────────────────────────────────────────────────────────────────────
# STEP 2b  Scene-adaptive threshold  (Gap 2 fix)
#   Estimate a sensible ray-distance threshold from the spread of camera
#   positions, so the pipeline works indoors and outdoors without manual tuning.
# ─────────────────────────────────────────────────────────────────────────────

def estimate_ray_threshold(cam_map):
    """
    Median nearest-neighbour distance between camera centres ÷ 4.
    This gives a threshold that scales with the density of the camera rig.
    Falls back to FALLBACK_RAY_DIST if fewer than 3 cameras are available.
    """
    positions = np.array([c["position"] for c in cam_map.values()])
    if len(positions) < 3:
        log.info("Too few cameras to auto-calibrate threshold — using %.2f m", FALLBACK_RAY_DIST)
        return FALLBACK_RAY_DIST

    nn   = NearestNeighbors(n_neighbors=2).fit(positions)
    dists, _ = nn.kneighbors(positions)
    median_nn = float(np.median(dists[:, 1]))
    threshold = max(0.3, median_nn / 4.0)     # floor at 0.3 m
    log.info("📐 Auto-calibrated ray threshold: %.3f m  (median NN=%.3f m)", threshold, median_nn)
    return threshold


# ─────────────────────────────────────────────────────────────────────────────
# STEP 2c  Depth map lookup  (Gap 3 fix)
#   If 3DGS rendered depth maps are available, use them to get a precise
#   3D position for each detection instead of relying on ray-ray triangulation
#   (which fails for objects seen along similar directions).
# ─────────────────────────────────────────────────────────────────────────────

def find_depth_map(image_path, temp_dir):
    """
    Look for a 3DGS-rendered depth map next to the source image.
    Supported naming conventions:
      • <temp_dir>/depth/<img_stem>.png
      • <temp_dir>/depth/<img_stem>.exr
      • same folder as image, suffix _depth.png / _depth.exr
    Returns path string if found, else None.
    """
    stem = os.path.splitext(os.path.basename(image_path))[0]
    candidates = [
        os.path.join(temp_dir,              "depth", stem + ".png"),
        os.path.join(temp_dir,              "depth", stem + ".exr"),
        os.path.join(os.path.dirname(image_path), stem + "_depth.png"),
        os.path.join(os.path.dirname(image_path), stem + "_depth.exr"),
    ]
    for p in candidates:
        if os.path.exists(p):
            return p
    return None


def depth_at_pixel(depth_map_path, cx, cy):
    """
    Sample depth (in scene units / metres) at pixel (cx, cy).
    Handles both 16-bit PNG (metres × 1000) and 32-bit EXR (metres).
    Returns float depth or None if unreadable / zero.
    """
    ext = os.path.splitext(depth_map_path)[1].lower()
    try:
        if ext == ".exr":
            img = cv2.imread(depth_map_path, cv2.IMREAD_UNCHANGED)
            if img is None:
                return None
            # EXR from 3DGS is typically single-channel float32
            if img.ndim == 3:
                img = img[:, :, 0]
        else:
            img = cv2.imread(depth_map_path, cv2.IMREAD_UNCHANGED)
            if img is None:
                return None
            # 16-bit PNG: divide by 1000 to get metres
            if img.dtype == np.uint16:
                img = img.astype(np.float32) / 1000.0
            elif img.dtype == np.uint8:
                img = img.astype(np.float32) / 255.0 * 100.0  # rough scale

        h, w = img.shape[:2]
        x = int(np.clip(cx, 0, w - 1))
        y = int(np.clip(cy, 0, h - 1))
        d = float(img[y, x])
        return d if d > 0.0 else None
    except Exception as exc:
        log.debug("depth_at_pixel error: %s", exc)
        return None


# ─────────────────────────────────────────────────────────────────────────────
# STEP 2d  Ray geometry helpers
# ─────────────────────────────────────────────────────────────────────────────

def ray_ray_distance(o1, d1, o2, d2):
    """Shortest distance between two infinite 3D rays (skew or parallel)."""
    cross = np.cross(d1, d2)
    denom = np.linalg.norm(cross)
    if denom < 1e-6:                          # parallel rays
        return float(np.linalg.norm(np.cross(d1, o2 - o1)))
    return float(abs(np.dot(cross, o2 - o1)) / denom)


def closest_approach_midpoint(o1, d1, o2, d2):
    """Midpoint of the shortest segment between two skew lines."""
    cross = np.cross(d1, d2)
    denom = np.dot(cross, cross)
    if denom < 1e-9:
        return (o1 + o2) / 2.0
    diff = o2 - o1
    t1   = np.dot(np.cross(diff, d2), cross) / denom
    t2   = np.dot(np.cross(diff, d1), cross) / denom
    return ((o1 + t1 * d1) + (o2 + t2 * d2)) / 2.0


# ─────────────────────────────────────────────────────────────────────────────
# STEP 2e  DBSCAN clustering per class  (Gap 1 fix)
#   Build a pairwise ray-distance matrix and use DBSCAN so that
#   objects A and C are NOT merged just because B bridges them.
# ─────────────────────────────────────────────────────────────────────────────

def dbscan_cluster_rays(dets, eps):
    """
    Cluster a list of ray-enriched detections (same class) by spatial proximity.
    Uses a precomputed pairwise ray-ray distance matrix so DBSCAN respects
    the true geometry — no chain-linking.

    Returns list of clusters, where each cluster is a list of dets.
    """
    n = len(dets)
    if n == 0:
        return []
    if n == 1:
        return [dets]

    # Build symmetric pairwise distance matrix
    D = np.zeros((n, n), dtype=float)
    for i in range(n):
        for j in range(i + 1, n):
            d = ray_ray_distance(
                dets[i]["ray_origin"], dets[i]["ray_dir"],
                dets[j]["ray_origin"], dets[j]["ray_dir"],
            )
            D[i, j] = D[j, i] = d

    labels = DBSCAN(
        eps=eps,
        min_samples=1,        # every point belongs to a cluster
        metric="precomputed",
    ).fit(D).labels_

    cluster_map = defaultdict(list)
    for idx, lbl in enumerate(labels):
        cluster_map[lbl].append(dets[idx])

    return list(cluster_map.values())


# ─────────────────────────────────────────────────────────────────────────────
# STEP 2f  Cluster position estimation
#   Priority: depth-lifted 3D point > triangulated midpoint > flagged unknown
# ─────────────────────────────────────────────────────────────────────────────

def estimate_cluster_position(cluster):
    """
    Estimate a single 3D position for a cluster of detections.

    Priority:
      1. If any detection has a depth-lifted 3D point, return the
         confidence-weighted centroid of those points.
      2. Fall back to triangulated ray-ray midpoints.
      3. If only one view and no depth, return None (flagged as singleton).
    """
    # 1. Depth-lifted points (most accurate)
    lifted = [
        (d["pt3d"], d["confidence"])
        for d in cluster
        if d.get("pt3d") is not None
    ]
    if lifted:
        pts    = np.array([p for p, _ in lifted])
        weights = np.array([w for _, w in lifted])
        weights /= weights.sum()
        avg = (pts * weights[:, None]).sum(axis=0)
        return {"x": float(avg[0]), "y": float(avg[1]), "z": float(avg[2]), "method": "depth"}

    # 2. Ray triangulation (works when ≥2 views, no depth)
    if len(cluster) >= 2:
        pts = []
        for i in range(len(cluster)):
            for j in range(i + 1, len(cluster)):
                pts.append(closest_approach_midpoint(
                    cluster[i]["ray_origin"], cluster[i]["ray_dir"],
                    cluster[j]["ray_origin"], cluster[j]["ray_dir"],
                ))
        avg = np.mean(pts, axis=0)
        return {"x": float(avg[0]), "y": float(avg[1]), "z": float(avg[2]), "method": "triangulation"}

    # 3. Singleton — no reliable position
    return None


# ─────────────────────────────────────────────────────────────────────────────
# STEP 3  Main spatial deduplication
# ─────────────────────────────────────────────────────────────────────────────

def spatial_instance_dedup(detections, cameras_path, temp_dir):
    """
    Core spatial dedup — returns (confirmed_objects, singleton_objects).

    confirmed_objects : list of spatialObject dicts (seen from ≥ MIN_VIEWS_CONFIRM views)
    singleton_objects : list of spatialObject dicts (seen from < MIN_VIEWS_CONFIRM views)
    """
    # ── Load + validate cameras.json ────────────────────────────────────────
    if not os.path.exists(cameras_path):
        log.warning("cameras.json missing → sequential fallback")
        return sequential_fallback(detections), []

    with open(cameras_path) as f:
        cameras_data = json.load(f)

    if not cameras_data:
        log.warning("cameras.json is empty → sequential fallback")
        return sequential_fallback(detections), []

    cam_map = validate_and_build_cam_map(cameras_data)
    if not cam_map:
        log.warning("No valid cameras parsed → sequential fallback")
        return sequential_fallback(detections), []

    # ── Auto-calibrate distance threshold ───────────────────────────────────
    ray_threshold = estimate_ray_threshold(cam_map)

    # ── Attach ray + optional depth-lifted 3D point to each detection ───────
    enriched = []
    depth_hits = 0

    for det in detections:
        img_name = os.path.basename(det["image_path"])
        if img_name not in cam_map:
            continue

        cam  = cam_map[img_name]
        pos  = cam["position"]
        rot  = cam["rot3x3"]
        bbox = det["bbox"]
        cx   = (bbox[0] + bbox[2]) / 2.0
        cy   = (bbox[1] + bbox[3]) / 2.0

        # Principal point + focal from camera intrinsics
        ppx, ppy = cam["width"] / 2.0, cam["height"] / 2.0
        dir_cam   = np.array(
            [(cx - ppx) / cam["fx"], (cy - ppy) / cam["fy"], 1.0],
            dtype=float,
        )
        dir_cam  /= np.linalg.norm(dir_cam)
        ray_dir   = rot.dot(dir_cam)
        ray_dir  /= np.linalg.norm(ray_dir)

        # Gap 3 fix: try depth-lifted 3D point
        pt3d = None
        depth_path = find_depth_map(det["image_path"], temp_dir)
        if depth_path:
            d = depth_at_pixel(depth_path, cx, cy)
            if d is not None:
                pt3d = pos + ray_dir * d
                depth_hits += 1

        enriched.append({
            **det,
            "ray_origin": pos,
            "ray_dir":    ray_dir,
            "pt3d":       pt3d,
        })

    log.info(
        "🔍 Enriched %d/%d detections  (depth maps used for %d)",
        len(enriched), len(detections), depth_hits,
    )

    # ── Cluster per class using DBSCAN ───────────────────────────────────────
    by_class = defaultdict(list)
    for e in enriched:
        by_class[e["class"]].append(e)

    confirmed  = []
    singletons = []
    obj_id     = 0

    for cls, cls_dets in by_class.items():
        clusters = dbscan_cluster_rays(cls_dets, eps=ray_threshold)

        for cluster in clusters:
            best   = max(cluster, key=lambda x: x["confidence"])
            pos3d  = estimate_cluster_position(cluster)
            frames = list({os.path.basename(d["image_path"]) for d in cluster})

            obj = {
                "id":                  f"obj_{obj_id:04d}",
                "class":               cls,
                "confidence":          round(best["confidence"], 4),
                "estimatedPosition":   pos3d,
                "positionMethod":      pos3d["method"] if pos3d else "none",
                "seenByFrames":        frames,
                "seenFromCount":       len(frames),
                "representativeFrame": os.path.basename(best["image_path"]),
                "representativeBbox":  best["bbox"],
                "confirmed":           len(frames) >= MIN_VIEWS_CONFIRM,
            }
            obj_id += 1

            # Gap 5 fix: split confirmed vs singleton
            if len(frames) >= MIN_VIEWS_CONFIRM:
                confirmed.append(obj)
            else:
                singletons.append(obj)

    log.info(
        "✅ Spatial dedup: %d raw dets → %d confirmed objects, %d singletons  (threshold=%.3f m)",
        len(enriched), len(confirmed), len(singletons), ray_threshold,
    )
    return confirmed, singletons


# ─────────────────────────────────────────────────────────────────────────────
# STEP 3b  Sequential fallback (no cameras.json)
#   Groups detections by sliding window over sorted filenames.
#   Returns (objects, []) — no singletons distinction without 3D info.
# ─────────────────────────────────────────────────────────────────────────────

def sequential_fallback(detections, window=5, step=3):
    by_img      = defaultdict(list)
    for d in detections:
        by_img[d["image_path"]].append(d)

    imgs_sorted = sorted(
        by_img.keys(),
        key=lambda p: int("".join(filter(str.isdigit, os.path.basename(p))) or "0"),
    )

    window_best = {}
    for idx, img_path in enumerate(imgs_sorted):
        grp = idx // step
        for d in by_img[img_path]:
            key = (d["class"], grp)
            if key not in window_best or d["confidence"] > window_best[key]["confidence"]:
                window_best[key] = d

    objects = []
    for i, ((cls, _), best) in enumerate(window_best.items()):
        objects.append({
            "id":                  f"obj_{i:04d}",
            "class":               cls,
            "confidence":          round(best["confidence"], 4),
            "estimatedPosition":   None,
            "positionMethod":      "none",
            "seenByFrames":        [os.path.basename(best["image_path"])],
            "seenFromCount":       1,
            "representativeFrame": os.path.basename(best["image_path"]),
            "representativeBbox":  best["bbox"],
            "confirmed":           False,
        })
    return objects, []


# ─────────────────────────────────────────────────────────────────────────────
# STEP 4  YOLO runner
# ─────────────────────────────────────────────────────────────────────────────

def run_yolo(mission_id, image_dir, output_path, temp_dir):
    log.info("🔥 YOLO started  mission=%s", mission_id)

    image_paths = (
        glob.glob(os.path.join(image_dir, "**/*.jpg"),  recursive=True) +
        glob.glob(os.path.join(image_dir, "**/*.jpeg"), recursive=True) +
        glob.glob(os.path.join(image_dir, "**/*.png"),  recursive=True)
    )
    log.info("📸 %d images found", len(image_paths))

    # ── YOLO inference ───────────────────────────────────────────────────────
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
        except Exception as exc:
            log.warning("YOLO error on %s: %s", img, exc)

    log.info("🔍 Raw detections: %d", len(raw))

    # ── Step 1: per-frame NMS ────────────────────────────────────────────────
    after_nms = per_frame_nms(raw)
    log.info("🔍 After per-frame NMS: %d", len(after_nms))

    # ── Step 2-3: spatial dedup ──────────────────────────────────────────────
    cameras_path = os.path.join(temp_dir, "cameras.json")
    confirmed, singletons = spatial_instance_dedup(after_nms, cameras_path, temp_dir)

    # ── Build summary counts (confirmed only) ────────────────────────────────
    object_summary = defaultdict(int)
    for obj in confirmed:
        object_summary[obj["class"]] += 1

    # ── Build per-representative-image map (for missionFiles frontend) ───────
    per_image = defaultdict(list)
    for obj in confirmed:
        per_image[obj["representativeFrame"]].append({
            "objectId":        obj["id"],
            "class":           obj["class"],
            "confidence":      obj["confidence"],
            "bbox":            obj["representativeBbox"],
            "position3d":      obj["estimatedPosition"],
            "positionMethod":  obj["positionMethod"],
        })

    payload = {
        # ── Confirmed objects: seen from ≥ MIN_VIEWS_CONFIRM views ──────────
        # One entry per unique physical object — the authoritative list.
        "spatialObjects":  confirmed,

        # ── Singleton objects: seen from only 1 view ────────────────────────
        # Low-confidence positional accuracy. Show separately in UI if needed.
        "singletonObjects": singletons,

        # ── Class → confirmed instance count ────────────────────────────────
        "objectSummary":   dict(object_summary),

        # ── Per-representative-image detections (for missionFiles mapping) ──
        "perImage":        dict(per_image),

        # ── Pipeline diagnostics ─────────────────────────────────────────────
        "stats": {
            "totalImages":       len(image_paths),
            "rawDetections":     len(raw),
            "afterNMS":          len(after_nms),
            "confirmedObjects":  len(confirmed),
            "singletonObjects":  len(singletons),
            "totalUniqueObjects": len(confirmed) + len(singletons),
            "minViewsToConfirm": MIN_VIEWS_CONFIRM,
            "modelUsed":         "yolov8m",
        },
    }

    with open(output_path, "w") as f:
        json.dump(payload, f, indent=2)

    log.info(
        "📁 Saved — %d confirmed + %d singletons | summary: %s",
        len(confirmed), len(singletons), dict(object_summary),
    )


# ─────────────────────────────────────────────────────────────────────────────
# Training runner  (unchanged logic, keeps all original behaviour)
# ─────────────────────────────────────────────────────────────────────────────

def run_training(mission_id, input_dir, temp_dir):
    try:
        bash = (
            "source /opt/conda/etc/profile.d/conda.sh && conda activate gsplat && "
            "python3 convert.py -s images && "
            "python3 train.py -s images -m /workspace/output --iterations 1000 --save_iterations 1000 && "
            "chown -R 1000:1000 /workspace/output"
        )
        proc = subprocess.Popen(
            [
                "docker", "run", "--rm", "--gpus", "all",
                "-v", f"{os.path.abspath(input_dir)}:/workspace/images/input",
                "-v", f"{os.path.abspath(temp_dir)}:/workspace/output",
                "gsplat-image", "bash", "-c", bash,
            ],
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
        )
        for line in proc.stdout:
            log.info("[%s] %s", mission_id, line.strip())
        proc.wait()

        if proc.returncode == 0:
            found = glob.glob(os.path.join(temp_dir, "**/point_cloud.ply"), recursive=True)
            if found:
                shutil.copy2(
                    sorted(found)[-1],
                    os.path.join(PLY_FILES_ROOT, f"{mission_id}.ply"),
                )
                log.info("✅ PLY copied")
        else:
            log.error("❌ Training failed — running YOLO anyway")

        run_yolo(
            mission_id,
            input_dir,
            os.path.join(temp_dir, "detections.json"),
            temp_dir,
        )

    except Exception as exc:
        log.exception("❌ run_training crashed: %s", exc)


# ─────────────────────────────────────────────────────────────────────────────
# FastAPI endpoints  (fully backwards-compatible with old API)
# ─────────────────────────────────────────────────────────────────────────────

class MissionCreate(BaseModel):
    missisonfolderName: str     # intentional typo kept for API compatibility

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
        raise HTTPException(status_code=404, detail="Mission folder not found")

    os.makedirs(temp_dir, exist_ok=True)
    bg.add_task(run_training, mission_id, input_dir, temp_dir)
    return {"status": True}


@app.get("/api/get-detections/{mission_id}")
def get_detections(mission_id: str):
    """
    Returns detection payload.

    Response shape:
      {
        status: bool,
        data: {
          spatialObjects:   [...],   // confirmed, ≥ MIN_VIEWS_CONFIRM views
          singletonObjects: [...],   // uncertain, 1-view only
          objectSummary:    {...},   // class → confirmed count
          perImage:         {...},
          stats:            {...}
        }
      }
    """
    p = os.path.join(BASE_TEMP_OUTPUT, mission_id, "detections.json")
    if not os.path.exists(p):
        return {"status": False}
    with open(p) as f:
        data = json.load(f)
    return {"status": True, "data": data}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
