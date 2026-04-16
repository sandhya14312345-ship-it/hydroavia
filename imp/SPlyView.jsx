// import { useEffect, forwardRef, useImperativeHandle, useRef, useState } from "react";
// import * as THREE from "three";
// import { SplatMesh } from "@sparkjsdev/spark";
// import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
// import { IconButton, Tooltip, Whisper } from "rsuite";
// import PauseOutline from "@rsuite/icons/PauseOutline";
// import Location from "@rsuite/icons/Location";
// import Plus from "@rsuite/icons/Plus";
// import Minus from "@rsuite/icons/Minus";
// import { MdCameraAlt } from "react-icons/md";

// const PlyView = forwardRef(({ plyurl, onViewChange, height = "80vh", isFullView, rotateEnabled = true }, ref) => {
//     const containerRef = useRef(null);
//     const sceneRef = useRef(null);
//     const cameraRef = useRef(null);
//     const rendererRef = useRef(null);
//     const controlsRef = useRef(null);
//     const syncingRef = useRef(false);
//     const initialViewRef = useRef(null);
//     const rotateEnabledRef = useRef(rotateEnabled);
//     const [detections, setDetections] = useState([]);
//     const [showDetections, setShowDetections] = useState(true);
//     const detectionBoxesRef = useRef([]);

//     // Extract mission ID from plyurl
//     const missionId = plyurl.split('/').pop()?.replace('.ply', '');

//     // Load YOLO detections
//     useEffect(() => {
//         if (!missionId) return;
        
//         fetch(`/api/ply/${missionId}/detections`)
//             .then(res => res.json())
//             .then(data => {
//                 console.log('YOLO Detections loaded:', data);
//                 setDetections(data);
//             })
//             .catch(err => console.error('Failed to load detections:', err));
//     }, [missionId]);

//     const createDetectionBoxes = () => {
//         // Clear existing boxes
//         detectionBoxesRef.current.forEach(box => {
//             if (box) sceneRef.current.remove(box);
//         });
//         detectionBoxesRef.current = [];

//         if (!showDetections || !detections.length) return;

//         detections.forEach((detection, idx) => {
//             detection.boxes.forEach(([x1, y1, x2, y2], boxIdx) => {
//                 // Create 3D box (project 2D to approximate 3D position)
//                 const boxGeometry = new THREE.BoxGeometry(
//                     (x2 - x1) * 0.01,  // Scale to 3D space
//                     (y2 - y1) * 0.01,
//                     0.5  // Depth approximation
//                 );
//                 const boxMaterial = new THREE.MeshBasicMaterial({
//                     color: 0xff0000,
//                     wireframe: true,
//                     transparent: true,
//                     opacity: 0.7
//                 });
//                 const box = new THREE.Mesh(boxGeometry, boxMaterial);
                
//                 // Position in 3D space (rough projection)
//                 box.position.set(
//                     (x1 + x2) / 2 * 0.01 - 0.5,  // X (centered)
//                     -(y1 + y2) / 2 * 0.01 + 0.5, // Y (flipped)
//                     0  // Z (middle ground)
//                 );
                
//                 box.userData = { class: detection.classes[boxIdx], conf: detection.confidences[boxIdx] };
//                 sceneRef.current.add(box);
//                 detectionBoxesRef.current.push(box);
//             });
//         });
//     };

//     /* ---------- Original resize/pan logic ---------- */
//     const resizeRenderer = () => {
//         const container = containerRef.current;
//         const camera = cameraRef.current;
//         const renderer = rendererRef.current;
//         if (!container || !camera || !renderer) return;

//         const width = container.clientWidth;
//         const height = container.clientHeight;
//         if (width === 0 || height === 0) return;

//         camera.aspect = width / height;
//         camera.updateProjectionMatrix();
//         renderer.setSize(width, height, false);
//     };

//     const panCamera = (dx, dy) => {
//         // ... original pan logic unchanged
//     };

//     useImperativeHandle(ref, () => ({
//         // ... original API unchanged
//         zoomIn: () => { /* unchanged */ },
//         zoomOut: () => { /* unchanged */ },
//         getView: () => { /* unchanged */ },
//         resetView: () => { /* unchanged */ },
//         setView: ({ position, target }) => { /* unchanged */ },
//         panLeft: () => panCamera(-1, 0),
//         panRight: () => panCamera(1, 0),
//         getCanvas: () => {
//             rendererRef.current.render(sceneRef.current, cameraRef.current);
//             return rendererRef.current.domElement;
//         },
//         forceResize: resizeRenderer,
//         toggleDetections: () => setShowDetections(!showDetections)
//     }));

//     /* ---------- Main useEffect (Enhanced) ---------- */
//     useEffect(() => {
//         const container = containerRef.current;
//         if (!container) return;

//         const scene = new THREE.Scene();
//         scene.background = new THREE.Color(0x111111);
//         sceneRef.current = scene;

//         const camera = new THREE.PerspectiveCamera(60, 1, 0.01, 5000);
//         camera.position.set(0, 0, 3);
//         cameraRef.current = camera;

//         const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
//         renderer.setPixelRatio(window.devicePixelRatio);
//         container.appendChild(renderer.domElement);
//         rendererRef.current = renderer;

//         const controls = new OrbitControls(camera, renderer.domElement);
//         controls.enableDamping = true;
//         controls.enableRotate = rotateEnabled;
//         controlsRef.current = controls;

//         controls.addEventListener("change", () => {
//             if (!syncingRef.current && onViewChange) onViewChange();
//         });

//         // Load splat
//         const splat = new SplatMesh({
//             url: `/v1/webapi/layers/file/${plyurl}`
//         });
//         splat.rotation.x = Math.PI;
//         splat.rotation.y = Math.PI;
//         scene.add(splat);

//         initialViewRef.current = {
//             position: cameraRef.current.position.clone(),
//             target: controlsRef.current.target.clone()
//         };

//         splat.onLoad = () => {
//             const box = new THREE.Box3().setFromObject(splat);
//             const center = box.getCenter(new THREE.Vector3());
//             const size = box.getSize(new THREE.Vector3()).length();

//             camera.position.copy(center);
//             camera.position.z += size * 1.2;
//             controls.target.copy(center);
//             controls.update();

//             // Create detection boxes after splat loads
//             createDetectionBoxes();
//             resizeRenderer();
//         };

//         const resizeObserver = new ResizeObserver(() => {
//             requestAnimationFrame(resizeRenderer);
//         });
//         resizeObserver.observe(container);

//         const animate = () => {
//             requestAnimationFrame(animate);
//             controls.update();
//             renderer.render(scene, camera);
//         };
//         animate();

//         return () => {
//             resizeObserver.disconnect();
//             controls.dispose();
//             renderer.dispose();
//             container.removeChild(renderer.domElement);
//         };
//     }, [plyurl]);

//     // Update detections visibility
//     useEffect(() => {
//         createDetectionBoxes();
//     }, [showDetections, detections]);

//     useEffect(() => {
//         if (controlsRef.current) {
//             controlsRef.current.enableRotate = rotateEnabled;
//         }
//         rotateEnabledRef.current = rotateEnabled;
//     }, [rotateEnabled]);

//     return (
//         <div style={{ width: "100%", height: isFullView ? '100vh' : height, position: "relative", overflow: "hidden" }}>
//             <div ref={containerRef} style={{ width: "100%", height: "100%" }} />
            
            
//         </div>
//     );
// });

// export default PlyView;
// //good
import {
    useEffect,
    forwardRef,
    useImperativeHandle,
    useRef,
    useState,
    useCallback,
} from "react";
import * as THREE from "three";
import { SplatMesh } from "@sparkjsdev/spark";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The GS splat mesh is rendered with rotation.x = PI, rotation.y = PI.
 * Combined transform: (x, y, z) → (−x, −y, z).
 * We apply the same transform to every camera position so frustums sit
 * correctly on top of the reconstructed scene.
 */
const SPLAT_MATRIX = new THREE.Matrix4().set(
    -1, 0, 0, 0,
     0,-1, 0, 0,
     0, 0, 1, 0,
     0, 0, 0, 1
);

/** Transform a GS-space Vector3 into Three.js world space. */
function gsToWorld(v3) {
    return v3.clone().applyMatrix4(SPLAT_MATRIX);
}

/**
 * Build a Three.js Matrix4 from a cameras.json 3×3 rotation array.
 * cameras.json stores rows[i] = camera axis i in GS world space
 * (camera-to-world).  We embed it in a 4×4 and then pre-multiply by
 * SPLAT_MATRIX so the axes match the rendered splat.
 */
function buildWorldRotMatrix(R) {
    // Row-major 3×3  →  4×4 (Three.js .set() takes row-major args)
    const camToGs = new THREE.Matrix4().set(
        R[0][0], R[0][1], R[0][2], 0,
        R[1][0], R[1][1], R[1][2], 0,
        R[2][0], R[2][1], R[2][2], 0,
        0,       0,       0,       1
    );
    return SPLAT_MATRIX.clone().multiply(camToGs);
}

// Colour palette for frustum wireframes
const FRUSTUM_LINE_COLOR  = 0x00e5ff;   // cyan – cameras with detections
const FRUSTUM_BORDER_COLOR = 0xffffff;  // white – image-plane border
const FRUSTUM_NO_DET_COLOR = 0x4488ff;  // blue  – cameras without detections

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

const PlyView = forwardRef((
    { plyurl, onViewChange, height = "80vh", isFullView, rotateEnabled = true },
    ref
) => {
    // ── Three.js refs ──────────────────────────────────────────────────────────
    const containerRef   = useRef(null);
    const sceneRef       = useRef(null);
    const cameraRef      = useRef(null);
    const rendererRef    = useRef(null);
    const controlsRef    = useRef(null);
    const syncingRef     = useRef(false);
    const initialViewRef = useRef(null);
    const frustumObjsRef = useRef([]);   // all Three.js objects added for frustums
    const planeMeshesRef = useRef([]);   // only the clickable plane meshes

    // ── State ──────────────────────────────────────────────────────────────────
    const [cameraData,     setCameraData]     = useState([]);   // cameras.json
    const [missionFiles,   setMissionFiles]   = useState([]);   // DB missionFiles
    const [selectedCamera, setSelectedCamera] = useState(null); // clicked frustum
    const [popupPos,       setPopupPos]       = useState({ x: 0, y: 0 });

    // Derive missionId from plyurl (last path segment, strip .ply if present)
    const missionId = plyurl?.split("/").pop()?.replace(/\.ply$/i, "") ?? "";

    // ── Fetch cameras.json ─────────────────────────────────────────────────────
    useEffect(() => {
        if (!missionId) return;
        fetch(`/v1/webapi/missions/cameras/${missionId}`)
            .then(r => r.json())
            .then(data => {
                if (data.status) setCameraData(data.cameras);
            })
            .catch(err => console.error("cameras.json fetch failed:", err));
    }, [missionId]);

    // ── Fetch mission details (per-file detections from MongoDB) ──────────────
    useEffect(() => {
        if (!missionId) return;
        fetch(`/v1/webapi/missions/details/${missionId}`)
            .then(r => r.json())
            .then(data => {
                if (data.status) setMissionFiles(data.result.missionFiles ?? []);
            })
            .catch(err => console.error("mission details fetch failed:", err));
    }, [missionId]);

    // ── Resize helper ──────────────────────────────────────────────────────────
    const resizeRenderer = useCallback(() => {
        const container = containerRef.current;
        const cam       = cameraRef.current;
        const renderer  = rendererRef.current;
        if (!container || !cam || !renderer) return;
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (w === 0 || h === 0) return;
        cam.aspect = w / h;
        cam.updateProjectionMatrix();
        renderer.setSize(w, h, false);
    }, []);

    // ── Pan helper ─────────────────────────────────────────────────────────────
    const panCamera = useCallback((dx, dy) => {
        const controls = controlsRef.current;
        const cam      = cameraRef.current;
        if (!controls || !cam) return;
        const offset = new THREE.Vector3();
        const right  = new THREE.Vector3();
        const up     = new THREE.Vector3();
        cam.getWorldDirection(offset);
        right.crossVectors(offset, cam.up).normalize();
        up.copy(cam.up);
        const speed = 0.05;
        cam.position.addScaledVector(right, dx * speed);
        cam.position.addScaledVector(up,    dy * speed);
        controls.target.addScaledVector(right, dx * speed);
        controls.target.addScaledVector(up,    dy * speed);
        controls.update();
    }, []);

    // ── Imperative API ─────────────────────────────────────────────────────────
    useImperativeHandle(ref, () => ({
        zoomIn: () => {
            const cam = cameraRef.current;
            const ctrl = controlsRef.current;
            if (!cam || !ctrl) return;
            const dir = new THREE.Vector3().subVectors(ctrl.target, cam.position).normalize();
            cam.position.addScaledVector(dir, 0.3);
            ctrl.update();
        },
        zoomOut: () => {
            const cam = cameraRef.current;
            const ctrl = controlsRef.current;
            if (!cam || !ctrl) return;
            const dir = new THREE.Vector3().subVectors(ctrl.target, cam.position).normalize();
            cam.position.addScaledVector(dir, -0.3);
            ctrl.update();
        },
        getView: () => ({
            position: cameraRef.current?.position.clone(),
            target:   controlsRef.current?.target.clone(),
        }),
        resetView: () => {
            const iv = initialViewRef.current;
            if (!iv) return;
            cameraRef.current?.position.copy(iv.position);
            controlsRef.current?.target.copy(iv.target);
            controlsRef.current?.update();
        },
        setView: ({ position, target }) => {
            if (position) cameraRef.current?.position.copy(position);
            if (target)   controlsRef.current?.target.copy(target);
            controlsRef.current?.update();
        },
        panLeft:  () => panCamera(-1, 0),
        panRight: () => panCamera(1, 0),
        getCanvas: () => {
            rendererRef.current?.render(sceneRef.current, cameraRef.current);
            return rendererRef.current?.domElement;
        },
        forceResize: resizeRenderer,
        syncingRef,
    }), [panCamera, resizeRenderer]);

    // ── Build / rebuild camera frustums ───────────────────────────────────────
    const buildFrustums = useCallback(() => {
        const scene = sceneRef.current;
        if (!scene || !cameraData.length) return;

        // Remove previous frustum objects
        frustumObjsRef.current.forEach(obj => scene.remove(obj));
        frustumObjsRef.current = [];
        planeMeshesRef.current = [];

        const textureLoader = new THREE.TextureLoader();

        cameraData.forEach(cam => {
            // Find corresponding missionFile entry
            const mFile = missionFiles.find(f => f.fileName === cam.img_name);
            const hasDetections = mFile && mFile.detections?.length > 0;

            // ── World-space position ──────────────────────────────────────────
            const gsPos    = new THREE.Vector3(...cam.position);
            const worldPos = gsToWorld(gsPos);

            // ── World-space rotation axes ─────────────────────────────────────
            const worldRot = buildWorldRotMatrix(cam.rotation);
            // Right / Up / Forward from columns of world rotation matrix
            const right   = new THREE.Vector3().setFromMatrixColumn(worldRot, 0).normalize();
            const up      = new THREE.Vector3().setFromMatrixColumn(worldRot, 1).normalize();
            const forward = new THREE.Vector3().setFromMatrixColumn(worldRot, 2).normalize();

            // ── Frustum geometry parameters ───────────────────────────────────
            const aspectRatio = cam.width / cam.height;
            const planeH      = 0.28;                   // image-plane height (world units)
            const planeW      = planeH * aspectRatio;
            const depth       = 0.45;                   // apex → plane distance

            // Image plane centre
            const planeCenter = worldPos.clone().add(forward.clone().multiplyScalar(depth));

            // ── Image plane mesh ──────────────────────────────────────────────
            const planeGeo = new THREE.PlaneGeometry(planeW, planeH);

            let planeMat;
            if (hasDetections) {
                // Load actual thumbnail
                const imgUrl = `/v1/webapi/missions/image/${missionId}/${cam.img_name}`;
                const texture = textureLoader.load(imgUrl);
                texture.colorSpace = THREE.SRGBColorSpace;
                planeMat = new THREE.MeshBasicMaterial({
                    map:          texture,
                    side:         THREE.DoubleSide,
                    transparent:  true,
                    opacity:      0.92,
                });
            } else {
                // Dim semi-transparent plane for cameras without detections
                planeMat = new THREE.MeshBasicMaterial({
                    color:       0x223344,
                    side:        THREE.DoubleSide,
                    transparent: true,
                    opacity:     0.35,
                });
            }

            const plane = new THREE.Mesh(planeGeo, planeMat);
            plane.position.copy(planeCenter);
            plane.setRotationFromMatrix(worldRot);

            // Store metadata for the click popup
            plane.userData = {
                type:       "cameraFrame",
                imgName:    cam.img_name,
                missionId,
                detections: mFile?.detections ?? [],
                hasDetections,
            };

            scene.add(plane);
            frustumObjsRef.current.push(plane);
            if (hasDetections) planeMeshesRef.current.push(plane);

            // ── Four frustum lines (apex → plane corners) ─────────────────────
            const hw = planeW / 2;
            const hh = planeH / 2;

            const corners = [
                planeCenter.clone().add(right.clone().multiplyScalar( hw)).add(up.clone().multiplyScalar( hh)),
                planeCenter.clone().add(right.clone().multiplyScalar(-hw)).add(up.clone().multiplyScalar( hh)),
                planeCenter.clone().add(right.clone().multiplyScalar(-hw)).add(up.clone().multiplyScalar(-hh)),
                planeCenter.clone().add(right.clone().multiplyScalar( hw)).add(up.clone().multiplyScalar(-hh)),
            ];

            const lineColor = hasDetections ? FRUSTUM_LINE_COLOR : FRUSTUM_NO_DET_COLOR;
            const lineMat   = new THREE.LineBasicMaterial({ color: lineColor });

            corners.forEach(corner => {
                const geo  = new THREE.BufferGeometry().setFromPoints([worldPos, corner]);
                const line = new THREE.Line(geo, lineMat);
                scene.add(line);
                frustumObjsRef.current.push(line);
            });

            // ── Image-plane border ────────────────────────────────────────────
            const borderMat = new THREE.LineBasicMaterial({
                color: hasDetections ? FRUSTUM_BORDER_COLOR : FRUSTUM_NO_DET_COLOR,
            });
            const borderGeo = new THREE.BufferGeometry().setFromPoints([
                ...corners, corners[0],
            ]);
            const border = new THREE.Line(borderGeo, borderMat);
            scene.add(border);
            frustumObjsRef.current.push(border);

            // ── Small apex dot ────────────────────────────────────────────────
            const dotGeo  = new THREE.SphereGeometry(0.012, 6, 6);
            const dotMat  = new THREE.MeshBasicMaterial({ color: lineColor });
            const dot     = new THREE.Mesh(dotGeo, dotMat);
            dot.position.copy(worldPos);
            scene.add(dot);
            frustumObjsRef.current.push(dot);
        });
    }, [cameraData, missionFiles, missionId]);

    // Re-build frustums whenever data changes
    useEffect(() => {
        buildFrustums();
    }, [buildFrustums]);

    // ── Click handler – raycasting against plane meshes ───────────────────────
    const handleCanvasClick = useCallback((event) => {
        const renderer = rendererRef.current;
        const cam      = cameraRef.current;
        const scene    = sceneRef.current;
        if (!renderer || !cam || !scene) return;

        const canvas = renderer.domElement;
        const rect   = canvas.getBoundingClientRect();

        const mouse = new THREE.Vector2(
            ((event.clientX - rect.left)  / rect.width)  * 2 - 1,
            -((event.clientY - rect.top) / rect.height) * 2 + 1
        );

        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, cam);

        const hits = raycaster.intersectObjects(planeMeshesRef.current);
        if (hits.length > 0) {
            const { imgName, detections, missionId: mid } = hits[0].object.userData;
            setSelectedCamera({ imgName, detections, missionId: mid });
            setPopupPos({ x: event.clientX, y: event.clientY });
        } else {
            setSelectedCamera(null);
        }
    }, []);

    // ── Main Three.js setup ────────────────────────────────────────────────────
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        // Scene
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x111111);
        sceneRef.current = scene;

        // Camera
        const threeCamera = new THREE.PerspectiveCamera(60, 1, 0.01, 5000);
        threeCamera.position.set(0, 0, 3);
        cameraRef.current = threeCamera;

        // Renderer
        const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
        renderer.setPixelRatio(window.devicePixelRatio);
        container.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        // Controls
        const controls = new OrbitControls(threeCamera, renderer.domElement);
        controls.enableDamping = true;
        controls.enableRotate  = rotateEnabled;
        controlsRef.current    = controls;

        controls.addEventListener("change", () => {
            if (!syncingRef.current && onViewChange) onViewChange();
        });

        // Gaussian splat
        const splat = new SplatMesh({ url: `/v1/webapi/layers/file/${plyurl}` });
        splat.rotation.x = Math.PI;
        splat.rotation.y = Math.PI;
        scene.add(splat);

        initialViewRef.current = {
            position: threeCamera.position.clone(),
            target:   controls.target.clone(),
        };

        splat.onLoad = () => {
            const box    = new THREE.Box3().setFromObject(splat);
            const center = box.getCenter(new THREE.Vector3());
            const size   = box.getSize(new THREE.Vector3()).length();

            threeCamera.position.copy(center);
            threeCamera.position.z += size * 1.2;
            controls.target.copy(center);
            controls.update();

            resizeRenderer();
            // Frustums are built separately via the buildFrustums useEffect
        };

        // Click listener
        renderer.domElement.addEventListener("click", handleCanvasClick);

        // Resize observer
        const ro = new ResizeObserver(() => requestAnimationFrame(resizeRenderer));
        ro.observe(container);

        // Render loop
        let animId;
        const animate = () => {
            animId = requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, threeCamera);
        };
        animate();

        return () => {
            cancelAnimationFrame(animId);
            ro.disconnect();
            renderer.domElement.removeEventListener("click", handleCanvasClick);
            controls.dispose();
            renderer.dispose();
            if (container.contains(renderer.domElement))
                container.removeChild(renderer.domElement);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [plyurl]);

    // rotateEnabled prop sync
    useEffect(() => {
        if (controlsRef.current) controlsRef.current.enableRotate = rotateEnabled;
    }, [rotateEnabled]);

    // ── Detection popup ────────────────────────────────────────────────────────
    const renderPopup = () => {
        if (!selectedCamera) return null;

        const { imgName, detections, missionId: mid } = selectedCamera;
        const imgUrl = `/v1/webapi/missions/image/${mid}/${imgName}`;

        // Deduplicate detections for the summary list (keep highest confidence per class)
        const bestByClass = {};
        detections.forEach(d => {
            if (!bestByClass[d.class] || d.confidence > bestByClass[d.class].confidence)
                bestByClass[d.class] = d;
        });
        const summaryList = Object.values(bestByClass).sort((a, b) => b.confidence - a.confidence);

        return (
            <div
                style={{
                    position:     "fixed",
                    left:         Math.min(popupPos.x + 12, window.innerWidth  - 340),
                    top:          Math.min(popupPos.y + 12, window.innerHeight - 420),
                    width:        320,
                    zIndex:       9999,
                    background:   "rgba(12,18,28,0.97)",
                    border:       "1px solid rgba(0,229,255,0.4)",
                    borderRadius: 12,
                    boxShadow:    "0 8px 32px rgba(0,0,0,0.7)",
                    color:        "#e0f7fa",
                    fontFamily:   "system-ui, sans-serif",
                    overflow:     "hidden",
                }}
            >
                {/* Image thumbnail */}
                <div style={{ position: "relative" }}>
                    <img
                        src={imgUrl}
                        alt={imgName}
                        style={{ width: "100%", maxHeight: 180, objectFit: "cover", display: "block" }}
                        onError={e => { e.target.style.display = "none"; }}
                    />
                    {/* Close button */}
                    <button
                        onClick={() => setSelectedCamera(null)}
                        style={{
                            position:     "absolute",
                            top:          8,
                            right:        8,
                            background:   "rgba(0,0,0,0.6)",
                            border:       "1px solid rgba(255,255,255,0.3)",
                            borderRadius: "50%",
                            width:        26,
                            height:       26,
                            cursor:       "pointer",
                            color:        "#fff",
                            display:      "flex",
                            alignItems:   "center",
                            justifyContent: "center",
                            fontSize:     14,
                            lineHeight:   1,
                        }}
                    >✕</button>
                </div>

                {/* Header */}
                <div style={{ padding: "10px 14px 4px" }}>
                    <div style={{ fontSize: 11, color: "#00e5ff", textTransform: "uppercase", letterSpacing: 1 }}>
                        Camera Frame
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2, color: "#ffffff" }}>
                        {imgName}
                    </div>
                </div>

                {/* Detections list */}
                <div style={{ padding: "6px 14px 12px" }}>
                    <div style={{ fontSize: 11, color: "#90caf9", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.8 }}>
                        Detections ({detections.length})
                    </div>
                    <div style={{ maxHeight: 160, overflowY: "auto" }}>
                        {summaryList.map((d, i) => (
                            <div
                                key={i}
                                style={{
                                    display:         "flex",
                                    justifyContent:  "space-between",
                                    alignItems:      "center",
                                    padding:         "4px 8px",
                                    marginBottom:    4,
                                    background:      "rgba(0,229,255,0.07)",
                                    borderRadius:    6,
                                    border:          "1px solid rgba(0,229,255,0.15)",
                                }}
                            >
                                <span style={{ fontSize: 12, fontWeight: 500, textTransform: "capitalize" }}>
                                    {d.class}
                                </span>
                                <span
                                    style={{
                                        fontSize:     11,
                                        fontWeight:   700,
                                        color:        d.confidence > 0.7 ? "#69f0ae" : d.confidence > 0.4 ? "#fff176" : "#ff8a65",
                                        background:   "rgba(0,0,0,0.4)",
                                        padding:      "2px 7px",
                                        borderRadius: 10,
                                    }}
                                >
                                    {(d.confidence * 100).toFixed(1)}%
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    // ── Render ─────────────────────────────────────────────────────────────────
    return (
        <div
            style={{
                width:     "100%",
                height:    isFullView ? "100vh" : height,
                position:  "relative",
                overflow:  "hidden",
            }}
        >
            {/* Three.js canvas container */}
            <div ref={containerRef} style={{ width: "100%", height: "100%" }} />

            {/* Legend overlay */}
            <div
                style={{
                    position:     "absolute",
                    bottom:       12,
                    left:         12,
                    display:      "flex",
                    gap:          10,
                    alignItems:   "center",
                    background:   "rgba(0,0,0,0.55)",
                    padding:      "6px 12px",
                    borderRadius: 8,
                    pointerEvents: "none",
                }}
            >
                
            </div>

            {/* Detection popup (rendered in a portal-like fixed overlay) */}
            {renderPopup()}
        </div>
    );
});

PlyView.displayName = "PlyView";
export default PlyView;
