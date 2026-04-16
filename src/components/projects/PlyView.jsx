//hello
/*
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
// Constants & Helpers
// ─────────────────────────────────────────────────────────────────────────────

const SPLAT_MATRIX = new THREE.Matrix4().set(
    -1, 0, 0, 0,
     0,-1, 0, 0,
     0, 0, 1, 0,
     0, 0, 0, 1
);

const gsToWorld = (v3) => v3.clone().applyMatrix4(SPLAT_MATRIX);

const buildWorldRotMatrix = (R) => {
    const camToGs = new THREE.Matrix4().set(
        R[0][0], R[0][1], R[0][2], 0,
        R[1][0], R[1][1], R[1][2], 0,
        R[2][0], R[2][1], R[2][2], 0,
        0,       0,       0,       1
    );
    return SPLAT_MATRIX.clone().multiply(camToGs);
};

const FRUSTUM_LINE_COLOR   = 0x00e5ff;

// ─────────────────────────────────────────────────────────────────────────────
// Icons
// ─────────────────────────────────────────────────────────────────────────────

const IconExpand = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" /><line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" />
    </svg>
);

const IconCompress = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="4 14 10 14 10 20" /><polyline points="20 10 14 10 14 4" /><line x1="10" y1="14" x2="3" y2="21" /><line x1="21" y1="3" x2="14" y2="10" />
    </svg>
);

const IconCamera = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>
    </svg>
);

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

const PlyView = forwardRef(({ plyurl, onViewChange, height = "80vh", isFullView, rotateEnabled = true }, ref) => {
    const containerRef   = useRef(null);
    const wrapperRef     = useRef(null); 
    const sceneRef       = useRef(null);
    const cameraRef      = useRef(null);
    const rendererRef    = useRef(null);
    const controlsRef    = useRef(null);
    const syncingRef     = useRef(false);
    const frustumObjsRef = useRef([]);
    const planeMeshesRef = useRef([]);

    const [cameraData,     setCameraData]     = useState([]);
    const [missionFiles,   setMissionFiles]   = useState([]);
    const [selectedCamera, setSelectedCamera] = useState(null);
    const [popupPos,       setPopupPos]       = useState({ x: 0, y: 0, maxX: 0, maxY: 0 });
    const [isFS,           setIsFS]           = useState(false);
    const [showCameras,    setShowCameras]    = useState(false);

    const missionId = plyurl?.split("/").pop()?.replace(/\.ply$/i, "") ?? "";

    // ── Data Fetching ────────────────────────────────────────────────────────

    useEffect(() => {
        if (!missionId) return;
        fetch(`/v1/webapi/missions/cameras/${missionId}`)
            .then(r => r.json())
            .then(data => { if (data.status) setCameraData(data.cameras); });
        
        fetch(`/v1/webapi/missions/details/${missionId}`)
            .then(r => r.json())
            .then(data => { if (data.status) setMissionFiles(data.result.missionFiles ?? []); });
    }, [missionId]);

    // ── Fullscreen & Resize ──────────────────────────────────────────────────

    useEffect(() => {
        const onFSChange = () => setIsFS(!!document.fullscreenElement);
        document.addEventListener("fullscreenchange", onFSChange);
        return () => document.removeEventListener("fullscreenchange", onFSChange);
    }, []);

    const toggleFullscreen = useCallback(() => {
        const el = wrapperRef.current;
        if (!el) return;
        if (!document.fullscreenElement) {
            el.requestFullscreen().catch(err => console.error(err));
        } else {
            document.exitFullscreen();
        }
    }, []);

    const resizeRenderer = useCallback(() => {
        const container = containerRef.current;
        const cam = cameraRef.current;
        const renderer = rendererRef.current;
        if (!container || !cam || !renderer) return;
        
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (w === 0 || h === 0) return;

        cam.aspect = w / h;
        cam.updateProjectionMatrix();
        renderer.setSize(w, h, false);
    }, []);

    useImperativeHandle(ref, () => ({ forceResize: resizeRenderer, syncingRef }), [resizeRenderer]);

    // ── 3D Geometry Building ─────────────────────────────────────────────────

    const buildFrustums = useCallback(() => {
        const scene = sceneRef.current;
        if (!scene) return;

        frustumObjsRef.current.forEach(obj => scene.remove(obj));
        frustumObjsRef.current = [];
        planeMeshesRef.current = [];

        if (!showCameras || !cameraData.length) return;

        const textureLoader = new THREE.TextureLoader();

        cameraData.forEach(cam => {
            const mFile = missionFiles.find(f => f.fileName === cam.img_name);
            if (!mFile || !mFile.detections?.length) return;

            const worldPos = gsToWorld(new THREE.Vector3(...cam.position));
            const worldRot = buildWorldRotMatrix(cam.rotation);
            const forward  = new THREE.Vector3().setFromMatrixColumn(worldRot, 2).normalize();
            const right    = new THREE.Vector3().setFromMatrixColumn(worldRot, 0).normalize();
            const up       = new THREE.Vector3().setFromMatrixColumn(worldRot, 1).normalize();

            const planeH = 0.28;
            const planeW = planeH * (cam.width / cam.height);
            const planeCenter = worldPos.clone().add(forward.multiplyScalar(0.45));

            const texture = textureLoader.load(`/v1/webapi/missions/image/${missionId}/${cam.img_name}`);
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.flipY = false;

            const plane = new THREE.Mesh(
                new THREE.PlaneGeometry(planeW, planeH),
                new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
            );
            plane.position.copy(planeCenter);
            plane.setRotationFromMatrix(worldRot);
            plane.userData = { imgName: cam.img_name, detections: mFile.detections, missionId };

            scene.add(plane);
            frustumObjsRef.current.push(plane);
            planeMeshesRef.current.push(plane);

            const lineMat = new THREE.LineBasicMaterial({ color: FRUSTUM_LINE_COLOR });
            const corners = [
                planeCenter.clone().add(right.clone().multiplyScalar(planeW/2)).add(up.clone().multiplyScalar(planeH/2)),
                planeCenter.clone().add(right.clone().multiplyScalar(-planeW/2)).add(up.clone().multiplyScalar(planeH/2)),
                planeCenter.clone().add(right.clone().multiplyScalar(-planeW/2)).add(up.clone().multiplyScalar(-planeH/2)),
                planeCenter.clone().add(right.clone().multiplyScalar(planeW/2)).add(up.clone().multiplyScalar(-planeH/2))
            ];

            corners.forEach(c => {
                const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([worldPos, c]), lineMat);
                scene.add(l);
                frustumObjsRef.current.push(l);
            });

            const dot = new THREE.Mesh(new THREE.SphereGeometry(0.015), new THREE.MeshBasicMaterial({ color: FRUSTUM_LINE_COLOR }));
            dot.position.copy(worldPos);
            scene.add(dot);
            frustumObjsRef.current.push(dot);
        });
    }, [cameraData, missionFiles, missionId, showCameras]);

    useEffect(() => { buildFrustums(); }, [buildFrustums]);

    // ── Interaction ──────────────────────────────────────────────────────────

    const handleCanvasClick = useCallback((e) => {
        if (!rendererRef.current || !cameraRef.current || !wrapperRef.current) return;
        
        const rect = rendererRef.current.domElement.getBoundingClientRect();
        const wrapperRect = wrapperRef.current.getBoundingClientRect();
        
        const mouse = new THREE.Vector2(
            ((e.clientX - rect.left) / rect.width) * 2 - 1, 
            -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, cameraRef.current);
        const hits = raycaster.intersectObjects(planeMeshesRef.current);
        
        if (hits.length > 0) {
            setSelectedCamera(hits[0].object.userData);
            
            const localX = e.clientX - wrapperRect.left;
            const localY = e.clientY - wrapperRect.top;
            
            setPopupPos({ 
                x: localX, 
                y: localY,
                maxX: wrapperRect.width,
                maxY: wrapperRect.height
            });
        } else {
            setSelectedCamera(null);
        }
    }, []);

    // ── Three.js Lifecycle ───────────────────────────────────────────────────

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0a0a0a);
        sceneRef.current = scene;

        const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
        camera.position.set(0, 5, 10);
        cameraRef.current = camera;

        const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.domElement.style.display = "block"; 
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        container.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controlsRef.current = controls;

        const splat = new SplatMesh({ url: `/v1/webapi/layers/file/${plyurl}` });
        splat.rotation.set(Math.PI, Math.PI, 0);
        scene.add(splat);

        splat.onLoad = () => {
            const box = new THREE.Box3().setFromObject(splat);
            const center = box.getCenter(new THREE.Vector3());
            camera.position.copy(center).add(new THREE.Vector3(0, 0, box.getSize(new THREE.Vector3()).length()));
            controls.target.copy(center);
            controls.update();
            resizeRenderer();
        };

        renderer.domElement.addEventListener("click", handleCanvasClick);

        const ro = new ResizeObserver(() => {
            requestAnimationFrame(resizeRenderer);
        });
        ro.observe(container);

        let animId;
        const animate = () => {
            animId = requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        };
        animate();

        return () => {
            cancelAnimationFrame(animId);
            ro.disconnect(); 
            renderer.domElement.removeEventListener("click", handleCanvasClick);
            controls.dispose();
            renderer.dispose();
            if (container.contains(renderer.domElement)) {
                container.removeChild(renderer.domElement);
            }
        };
    }, [plyurl, handleCanvasClick, resizeRenderer]);

    // ── Styles ───────────────────────────────────────────────────────────────

    const btnStyle = {
        width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center",
        borderRadius: 8, cursor: "pointer", border: "1px solid rgba(255,255,255,0.2)",
        transition: "all 0.2s", zIndex: 10
    };

    return (
        <div 
            ref={wrapperRef} 
            style={{ 
                width: "100%", 
                height: isFullView ? "100vh" : height, 
                position: "relative", 
                overflow: "hidden", 
                background: "#000" 
            }}
        >
            <div 
                ref={containerRef} 
                style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }} 
            />

            {/* Top Right Camera Badge /}
            {showCameras && (
                <div style={{
                    position: "absolute", top: 16, right: 16, background: "rgba(0,0,0,0.8)",
                    color: "white", padding: "6px 14px", borderRadius: 20, fontSize: 13,
                    display: "flex", alignItems: "center", gap: 8, border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(8px)", zIndex: 10
                }}>
                    <IconCamera /> <strong>{missionFiles.length} cameras</strong>
                </div>
            )}

            {/* Controls /}
            <div style={{ position: "absolute", top: 16, left: 16, display: "flex", flexDirection: "column", gap: 10, zIndex: 10 }}>
                <div style={{ display: "flex", flexDirection: "column", background: "white", borderRadius: 8, overflow: "hidden" }}>
                    <button style={{ ...btnStyle, border: "none", color: "#333" }} onClick={() => { cameraRef.current.position.multiplyScalar(0.9); controlsRef.current.update(); }}>+</button>
                    <button style={{ ...btnStyle, border: "none", borderTop: "1px solid #eee", color: "#333" }} onClick={() => { cameraRef.current.position.multiplyScalar(1.1); controlsRef.current.update(); }}>−</button>
                </div>
                <button style={{ ...btnStyle, background: "white", color: "#333" }} onClick={toggleFullscreen}>
                    {isFS ? <IconCompress /> : <IconExpand />}
                </button>
                <button 
                    style={{ ...btnStyle, background: showCameras ? "#f57c00" : "white", color: showCameras ? "white" : "#333", border: "none" }}
                    onClick={() => { setShowCameras(!showCameras); setSelectedCamera(null); }}
                >
                    <IconCamera />
                </button>
            </div>

            {/* Detection Popup - NOW UPDATED TO SHOW ALL DETECTIONS /}
            {selectedCamera && (
                <div style={{
                    position: "absolute",
                    left: Math.min(popupPos.x + 15, popupPos.maxX - 340), 
                    top: Math.min(popupPos.y, popupPos.maxY - 450),
                    width: 320, 
                    background: "#0c121c", 
                    borderRadius: 12, 
                    border: "1px solid #00e5ff66", 
                    color: "white", 
                    overflow: "hidden", 
                    boxShadow: "0 10px 30px rgba(0,0,0,0.5)", 
                    zIndex: 9999,
                    display: "flex",
                    flexDirection: "column"
                }}>
                    <button 
                        onClick={() => setSelectedCamera(null)}
                        style={{ position: "absolute", top: 8, right: 8, background: "rgba(0,0,0,0.5)", color: "white", border: "none", borderRadius: "50%", width: 22, height: 22, cursor: "pointer", zIndex: 10, fontSize: 12 }}
                    >✕</button>

                    <img src={`/v1/webapi/missions/image/${selectedCamera.missionId}/${selectedCamera.imgName}`} style={{ width: "100%", display: "block" }} />
                    
                    <div style={{ padding: "12px 16px 16px" }}>
                        <div style={{ fontSize: 9, color: "#00e5ff", letterSpacing: 1.2, fontWeight: 600 }}>CAMERA FRAME</div>
                        <div style={{ fontSize: 13, fontWeight: "bold", margin: "2px 0 10px" }}>{selectedCamera.imgName}</div>
                        
                        <div style={{ fontSize: 9, color: "#90caf9", marginBottom: 6, display: "flex", justifyContent: "space-between" }}>
                            <span>DETECTIONS ({selectedCamera.detections.length})</span>
                        </div>

                        {/* Scrollable container for ALL detections with reduced font sizes /}
                        <div style={{ maxHeight: "220px", overflowY: "auto", paddingRight: "4px" }}>
                            {selectedCamera.detections.map((d, i) => (
                                <div key={i} style={{ 
                                    display: "flex", 
                                    justifyContent: "space-between", 
                                    alignItems: "center",
                                    background: "rgba(0,229,255,0.06)", 
                                    padding: "4px 10px", 
                                    borderRadius: 6, 
                                    marginBottom: 4,
                                    border: "1px solid rgba(0,229,255,0.1)"
                                }}>
                                    <span style={{ textTransform: "capitalize", fontSize: "11px", color: "#e0f2f1" }}>{d.class}</span>
                                    <span style={{ fontWeight: "bold", color: "#69f0ae", fontSize: "10px" }}>{(d.confidence * 100).toFixed(1)}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
});

PlyView.displayName = "PlyView";
export default PlyView;
*/

//unique frmaes only showing with all other frames null\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\
// import {
//     useEffect,
//     forwardRef,
//     useImperativeHandle,
//     useRef,
//     useState,
//     useCallback,
//     useMemo,
// } from "react";
// import * as THREE from "three";
// import { SplatMesh } from "@sparkjsdev/spark";
// import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

// // ─────────────────────────────────────────────────────────────────────────────
// // Constants & Helpers
// // ─────────────────────────────────────────────────────────────────────────────

// const SPLAT_MATRIX = new THREE.Matrix4().set(
//     -1, 0, 0, 0,
//      0,-1, 0, 0,
//      0, 0, 1, 0,
//      0, 0, 0, 1
// );

// const gsToWorld = (v3) => v3.clone().applyMatrix4(SPLAT_MATRIX);

// const buildWorldRotMatrix = (R) => {
//     const camToGs = new THREE.Matrix4().set(
//         R[0][0], R[0][1], R[0][2], 0,
//         R[1][0], R[1][1], R[1][2], 0,
//         R[2][0], R[2][1], R[2][2], 0,
//         0,       0,       0,       1
//     );
//     return SPLAT_MATRIX.clone().multiply(camToGs);
// };

// const FRUSTUM_LINE_COLOR   = 0x00e5ff;
// const FRUSTUM_ACTIVE_COLOR = 0xf57c00;   // orange for cameras WITH detections

// /**
//  * Deduplicate detections within a single camera's list.
//  * Keeps only the highest-confidence detection per class.
//  * This is purely a display helper — data is already clean from backend.
//  */
// function deduplicateByClass(detections = []) {
//     const best = new Map();
//     for (const d of detections) {
//         const existing = best.get(d.class);
//         if (!existing || d.confidence > existing.confidence) {
//             best.set(d.class, d);
//         }
//     }
//     return Array.from(best.values()).sort((a, b) => b.confidence - a.confidence);
// }

// /**
//  * Compute cross-mission unique objects from all missionFiles.
//  * Returns { class → { confidence, sourceFile } }
//  */
// function computeSceneUniqueObjects(missionFiles) {
//     const best = new Map();
//     for (const file of missionFiles) {
//         for (const d of (file.detections || [])) {
//             const existing = best.get(d.class);
//             if (!existing || d.confidence > existing.confidence) {
//                 best.set(d.class, { confidence: d.confidence, sourceFile: file.fileName });
//             }
//         }
//     }
//     return Array.from(best.entries())
//         .map(([cls, info]) => ({ class: cls, ...info }))
//         .sort((a, b) => b.confidence - a.confidence);
// }

// // Confidence → colour
// function confidenceColor(conf) {
//     if (conf >= 0.8) return "#69f0ae";   // green
//     if (conf >= 0.5) return "#ffca28";   // amber
//     return "#ef5350";                     // red
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Icons
// // ─────────────────────────────────────────────────────────────────────────────

// const IconExpand = () => (
//     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//         <polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" /><line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" />
//     </svg>
// );

// const IconCompress = () => (
//     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//         <polyline points="4 14 10 14 10 20" /><polyline points="20 10 14 10 14 4" /><line x1="10" y1="14" x2="3" y2="21" /><line x1="21" y1="3" x2="14" y2="10" />
//     </svg>
// );

// const IconCamera = () => (
//     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//         <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>
//     </svg>
// );

// const IconList = () => (
//     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//         <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
//         <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
//     </svg>
// );

// // ─────────────────────────────────────────────────────────────────────────────
// // Sub-components
// // ─────────────────────────────────────────────────────────────────────────────

// /**
//  * Per-camera detection popup.
//  * Shows deduplicated detections (one row per class) for the clicked frame.
//  */
// function CameraPopup({ selectedCamera, popupPos, missionFiles, onClose }) {
//     // Deduplicate by class — safety net for any stragglers
//     const uniqueDets = useMemo(
//         () => deduplicateByClass(selectedCamera.detections),
//         [selectedCamera.detections]
//     );

//     // How many total cameras detected each class in this camera's detections
//     const classSeenCount = useMemo(() => {
//         const counts = {};
//         for (const d of uniqueDets) {
//             counts[d.class] = missionFiles.filter(
//                 f => (f.detections || []).some(x => x.class === d.class)
//             ).length;
//         }
//         return counts;
//     }, [uniqueDets, missionFiles]);

//     const left = Math.min(popupPos.x + 15, popupPos.maxX - 340);
//     const top  = Math.min(popupPos.y,       popupPos.maxY - 460);

//     return (
//         <div style={{
//             position: "absolute", left, top,
//             width: 320,
//             background: "#0c121c",
//             borderRadius: 12,
//             border: "1px solid #00e5ff44",
//             color: "white",
//             overflow: "hidden",
//             boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
//             zIndex: 9999,
//         }}>
//             <button
//                 onClick={onClose}
//                 style={{
//                     position: "absolute", top: 8, right: 8,
//                     background: "rgba(0,0,0,0.6)", color: "white",
//                     border: "none", borderRadius: "50%",
//                     width: 22, height: 22, cursor: "pointer", zIndex: 10, fontSize: 12,
//                 }}
//             >✕</button>

//             <img
//                 src={`/v1/webapi/missions/image/${selectedCamera.missionId}/${selectedCamera.imgName}`}
//                 style={{ width: "100%", display: "block" }}
//                 alt={selectedCamera.imgName}
//             />

//             <div style={{ padding: "12px 16px 16px" }}>
//                 {/* Header */}
//                 <div style={{ fontSize: 9, color: "#00e5ff", letterSpacing: 1.2, fontWeight: 600 }}>
//                     CAMERA FRAME
//                 </div>
//                 <div style={{ fontSize: 13, fontWeight: "bold", margin: "2px 0 10px" }}>
//                     {selectedCamera.imgName}
//                 </div>

//                 {/* Detection count badge */}
//                 <div style={{
//                     fontSize: 9, color: "#90caf9", marginBottom: 8,
//                     display: "flex", justifyContent: "space-between", alignItems: "center"
//                 }}>
//                     <span>
//                         UNIQUE OBJECTS ({uniqueDets.length})
//                     </span>
//                     <span style={{
//                         background: "rgba(0,229,255,0.12)",
//                         color: "#00e5ff", fontSize: 9, padding: "2px 7px",
//                         borderRadius: 20, border: "1px solid rgba(0,229,255,0.25)"
//                     }}>
//                         REPRESENTATIVE FRAME
//                     </span>
//                 </div>

//                 {uniqueDets.length === 0 ? (
//                     <div style={{ color: "#546e7a", fontSize: 11, textAlign: "center", padding: "12px 0" }}>
//                         No detections for this frame
//                     </div>
//                 ) : (
//                     <div style={{ maxHeight: 220, overflowY: "auto", paddingRight: 4 }}>
//                         {uniqueDets.map((d, i) => (
//                             <div key={i} style={{
//                                 display: "flex", justifyContent: "space-between", alignItems: "center",
//                                 background: "rgba(0,229,255,0.06)",
//                                 padding: "6px 10px", borderRadius: 6, marginBottom: 4,
//                                 border: "1px solid rgba(0,229,255,0.1)"
//                             }}>
//                                 <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
//                                     <span style={{
//                                         textTransform: "capitalize", fontSize: 11,
//                                         color: "#e0f2f1", fontWeight: 600
//                                     }}>
//                                         {d.class}
//                                     </span>
//                                     <span style={{ fontSize: 9, color: "#546e7a" }}>
//                                         seen in {classSeenCount[d.class] || 1} frame{classSeenCount[d.class] !== 1 ? "s" : ""}
//                                     </span>
//                                 </div>
//                                 <span style={{
//                                     fontWeight: "bold",
//                                     color: confidenceColor(d.confidence),
//                                     fontSize: 11
//                                 }}>
//                                     {(d.confidence * 100).toFixed(1)}%
//                                 </span>
//                             </div>
//                         ))}
//                     </div>
//                 )}
//             </div>
//         </div>
//     );
// }

// /**
//  * Scene-wide unique objects summary panel (bottom-left or toggleable).
//  * Shows every unique physical object detected across the entire scene.
//  * Uses `uniqueDetections` from MongoDB if available, otherwise computes live.
//  */
// function UniqueObjectsPanel({ missionFiles, uniqueDetections, onClose }) {
//     // Prefer server-computed unique list; fall back to client computation
//     const objects = useMemo(() => {
//         if (uniqueDetections && uniqueDetections.length > 0) {
//             return [...uniqueDetections].sort((a, b) => b.confidence - a.confidence);
//         }
//         return computeSceneUniqueObjects(missionFiles);
//     }, [uniqueDetections, missionFiles]);

//     // Per-class camera count (how many frames detected each class)
//     const cameraCounts = useMemo(() => {
//         const counts = {};
//         for (const obj of objects) {
//             counts[obj.class] = missionFiles.filter(
//                 f => (f.detections || []).some(d => d.class === obj.class)
//             ).length;
//         }
//         return counts;
//     }, [objects, missionFiles]);

//     return (
//         <div style={{
//             position: "absolute", bottom: 16, left: 16,
//             width: 270,
//             background: "rgba(10, 18, 28, 0.95)",
//             borderRadius: 12,
//             border: "1px solid rgba(0,229,255,0.25)",
//             color: "white",
//             overflow: "hidden",
//             boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
//             zIndex: 20,
//             backdropFilter: "blur(12px)",
//         }}>
//             {/* Panel header */}
//             <div style={{
//                 padding: "10px 14px 8px",
//                 borderBottom: "1px solid rgba(0,229,255,0.1)",
//                 display: "flex", justifyContent: "space-between", alignItems: "center"
//             }}>
//                 <div>
//                     <div style={{ fontSize: 9, color: "#00e5ff", letterSpacing: 1.2, fontWeight: 600 }}>
//                         SCENE OBJECTS
//                     </div>
//                     <div style={{ fontSize: 12, fontWeight: "bold", marginTop: 1 }}>
//                         {objects.length} unique object{objects.length !== 1 ? "s" : ""} detected
//                     </div>
//                 </div>
//                 <button
//                     onClick={onClose}
//                     style={{
//                         background: "rgba(0,0,0,0.4)", color: "#90caf9",
//                         border: "none", borderRadius: "50%",
//                         width: 20, height: 20, cursor: "pointer", fontSize: 10
//                     }}
//                 >✕</button>
//             </div>

//             {/* Object list */}
//             <div style={{ padding: "8px 12px 12px", maxHeight: 260, overflowY: "auto" }}>
//                 {objects.length === 0 ? (
//                     <div style={{ color: "#546e7a", fontSize: 11, textAlign: "center", padding: "16px 0" }}>
//                         No detections yet
//                     </div>
//                 ) : (
//                     objects.map((obj, i) => (
//                         <div key={i} style={{
//                             display: "flex", alignItems: "center", justifyContent: "space-between",
//                             padding: "6px 8px", borderRadius: 7, marginBottom: 4,
//                             background: "rgba(255,255,255,0.04)",
//                             border: "1px solid rgba(255,255,255,0.06)",
//                         }}>
//                             {/* Left: rank + class name */}
//                             <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
//                                 <div style={{
//                                     width: 18, height: 18, borderRadius: 4,
//                                     background: "rgba(0,229,255,0.15)",
//                                     color: "#00e5ff", fontSize: 8, fontWeight: 700,
//                                     display: "flex", alignItems: "center", justifyContent: "center",
//                                     flexShrink: 0
//                                 }}>
//                                     {i + 1}
//                                 </div>
//                                 <div>
//                                     <div style={{
//                                         textTransform: "capitalize",
//                                         fontSize: 11, fontWeight: 600, color: "#e0f2f1"
//                                     }}>
//                                         {obj.class}
//                                     </div>
//                                     <div style={{ fontSize: 9, color: "#546e7a" }}>
//                                         {cameraCounts[obj.class] || 1} camera{cameraCounts[obj.class] !== 1 ? "s" : ""}
//                                         {obj.sourceFile
//                                             ? ` · best: ${obj.sourceFile.replace(/\..+$/, "")}`
//                                             : ""
//                                         }
//                                     </div>
//                                 </div>
//                             </div>

//                             {/* Right: confidence pill */}
//                             <div style={{
//                                 background: `${confidenceColor(obj.confidence)}22`,
//                                 color: confidenceColor(obj.confidence),
//                                 border: `1px solid ${confidenceColor(obj.confidence)}44`,
//                                 borderRadius: 20, padding: "2px 8px",
//                                 fontSize: 10, fontWeight: 700, flexShrink: 0
//                             }}>
//                                 {(obj.confidence * 100).toFixed(0)}%
//                             </div>
//                         </div>
//                     ))
//                 )}
//             </div>

//             {/* Footer note */}
//             <div style={{
//                 padding: "6px 12px 8px",
//                 borderTop: "1px solid rgba(0,229,255,0.08)",
//                 fontSize: 9, color: "#37474f"
//             }}>
//                 Each object shown once · click orange frustums to inspect frames
//             </div>
//         </div>
//     );
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Main Component
// // ─────────────────────────────────────────────────────────────────────────────

// const PlyView = forwardRef(({ plyurl, onViewChange, height = "80vh", isFullView, rotateEnabled = true }, ref) => {
//     const containerRef   = useRef(null);
//     const wrapperRef     = useRef(null);
//     const sceneRef       = useRef(null);
//     const cameraRef      = useRef(null);
//     const rendererRef    = useRef(null);
//     const controlsRef    = useRef(null);
//     const syncingRef     = useRef(false);
//     const frustumObjsRef = useRef([]);
//     const planeMeshesRef = useRef([]);

//     const [cameraData,        setCameraData]        = useState([]);
//     const [missionFiles,      setMissionFiles]      = useState([]);
//     const [uniqueDetections,  setUniqueDetections]  = useState([]);  // ← NEW: server-computed unique list
//     const [selectedCamera,    setSelectedCamera]    = useState(null);
//     const [popupPos,          setPopupPos]          = useState({ x: 0, y: 0, maxX: 0, maxY: 0 });
//     const [isFS,              setIsFS]              = useState(false);
//     const [showCameras,       setShowCameras]       = useState(false);
//     const [showUniquePanel,   setShowUniquePanel]   = useState(false);  // ← NEW

//     const missionId = plyurl?.split("/").pop()?.replace(/\.ply$/i, "") ?? "";

//     // ── Data Fetching ────────────────────────────────────────────────────────

//     useEffect(() => {
//         if (!missionId) return;

//         fetch(`/v1/webapi/missions/cameras/${missionId}`)
//             .then(r => r.json())
//             .then(data => { if (data.status) setCameraData(data.cameras); });

//         fetch(`/v1/webapi/missions/details/${missionId}`)
//             .then(r => r.json())
//             .then(data => {
//                 if (data.status) {
//                     setMissionFiles(data.result.missionFiles ?? []);
//                     // Use server-computed unique detections if available
//                     setUniqueDetections(data.result.uniqueDetections ?? []);
//                 }
//             });
//     }, [missionId]);

//     // ── Cameras with detections (for orange frustums) ────────────────────────
//     // A camera is a "representative frame" if its missionFile has ≥1 detection
//     // after backend dedup. Only these get the orange highlight + clickable.
//     const representativeFileNames = useMemo(() => {
//         const names = new Set();
//         for (const f of missionFiles) {
//             if ((f.detections || []).length > 0) {
//                 names.add(f.fileName);
//             }
//         }
//         return names;
//     }, [missionFiles]);

//     // ── Fullscreen & Resize ──────────────────────────────────────────────────

//     useEffect(() => {
//         const onFSChange = () => setIsFS(!!document.fullscreenElement);
//         document.addEventListener("fullscreenchange", onFSChange);
//         return () => document.removeEventListener("fullscreenchange", onFSChange);
//     }, []);

//     const toggleFullscreen = useCallback(() => {
//         const el = wrapperRef.current;
//         if (!el) return;
//         if (!document.fullscreenElement) {
//             el.requestFullscreen().catch(console.error);
//         } else {
//             document.exitFullscreen();
//         }
//     }, []);

//     const resizeRenderer = useCallback(() => {
//         const container = containerRef.current;
//         const cam = cameraRef.current;
//         const renderer = rendererRef.current;
//         if (!container || !cam || !renderer) return;
//         const w = container.clientWidth;
//         const h = container.clientHeight;
//         if (w === 0 || h === 0) return;
//         cam.aspect = w / h;
//         cam.updateProjectionMatrix();
//         renderer.setSize(w, h, false);
//     }, []);

//     useImperativeHandle(ref, () => ({ forceResize: resizeRenderer, syncingRef }), [resizeRenderer]);

//     // ── 3D Geometry Building ─────────────────────────────────────────────────

//     const buildFrustums = useCallback(() => {
//         const scene = sceneRef.current;
//         if (!scene) return;

//         frustumObjsRef.current.forEach(obj => scene.remove(obj));
//         frustumObjsRef.current = [];
//         planeMeshesRef.current = [];

//         if (!showCameras || !cameraData.length) return;

//         const textureLoader = new THREE.TextureLoader();

//         cameraData.forEach(cam => {
//             const mFile = missionFiles.find(f => f.fileName === cam.img_name);
//             if (!mFile) return;   // skip cameras with no mission file

//             const isRepresentative = representativeFileNames.has(cam.img_name);
//             // Show ALL camera frustums (wires), but only representative ones are
//             // clickable and orange-tinted
//             const lineColor = isRepresentative ? FRUSTUM_ACTIVE_COLOR : FRUSTUM_LINE_COLOR;

//             const worldPos = gsToWorld(new THREE.Vector3(...cam.position));
//             const worldRot = buildWorldRotMatrix(cam.rotation);
//             const forward  = new THREE.Vector3().setFromMatrixColumn(worldRot, 2).normalize();
//             const right    = new THREE.Vector3().setFromMatrixColumn(worldRot, 0).normalize();
//             const up       = new THREE.Vector3().setFromMatrixColumn(worldRot, 1).normalize();

//             const planeH = 0.28;
//             const planeW = planeH * (cam.width / cam.height);
//             const planeCenter = worldPos.clone().add(forward.multiplyScalar(0.45));

//             // Only load texture for representative cameras (saves GPU memory)
//             if (isRepresentative) {
//                 const texture = textureLoader.load(
//                     `/v1/webapi/missions/image/${missionId}/${cam.img_name}`
//                 );
//                 texture.colorSpace = THREE.SRGBColorSpace;
//                 texture.flipY = false;

//                 const plane = new THREE.Mesh(
//                     new THREE.PlaneGeometry(planeW, planeH),
//                     new THREE.MeshBasicMaterial({
//                         map: texture, side: THREE.DoubleSide,
//                         transparent: true, opacity: 0.9
//                     })
//                 );
//                 plane.position.copy(planeCenter);
//                 plane.setRotationFromMatrix(worldRot);
//                 plane.userData = {
//                     imgName: cam.img_name,
//                     // Deduplicated detections for this specific frame
//                     detections: deduplicateByClass(mFile.detections || []),
//                     missionId,
//                 };

//                 scene.add(plane);
//                 frustumObjsRef.current.push(plane);
//                 planeMeshesRef.current.push(plane);  // ← only representative planes are raycasted
//             } else {
//                 // Ghost plane for non-representative cameras (no texture, not raycasted)
//                 const ghostPlane = new THREE.Mesh(
//                     new THREE.PlaneGeometry(planeW, planeH),
//                     new THREE.MeshBasicMaterial({
//                         color: 0x00e5ff, side: THREE.DoubleSide,
//                         transparent: true, opacity: 0.05
//                     })
//                 );
//                 ghostPlane.position.copy(planeCenter);
//                 ghostPlane.setRotationFromMatrix(worldRot);
//                 scene.add(ghostPlane);
//                 frustumObjsRef.current.push(ghostPlane);
//             }

//             // Frustum wireframe lines
//             const lineMat = new THREE.LineBasicMaterial({ color: lineColor });
//             const corners = [
//                 planeCenter.clone().add(right.clone().multiplyScalar( planeW/2)).add(up.clone().multiplyScalar( planeH/2)),
//                 planeCenter.clone().add(right.clone().multiplyScalar(-planeW/2)).add(up.clone().multiplyScalar( planeH/2)),
//                 planeCenter.clone().add(right.clone().multiplyScalar(-planeW/2)).add(up.clone().multiplyScalar(-planeH/2)),
//                 planeCenter.clone().add(right.clone().multiplyScalar( planeW/2)).add(up.clone().multiplyScalar(-planeH/2)),
//             ];

//             corners.forEach(c => {
//                 const l = new THREE.Line(
//                     new THREE.BufferGeometry().setFromPoints([worldPos, c]),
//                     lineMat
//                 );
//                 scene.add(l);
//                 frustumObjsRef.current.push(l);
//             });

//             const dotColor = isRepresentative ? FRUSTUM_ACTIVE_COLOR : FRUSTUM_LINE_COLOR;
//             const dot = new THREE.Mesh(
//                 new THREE.SphereGeometry(isRepresentative ? 0.022 : 0.012),
//                 new THREE.MeshBasicMaterial({ color: dotColor })
//             );
//             dot.position.copy(worldPos);
//             scene.add(dot);
//             frustumObjsRef.current.push(dot);
//         });
//     }, [cameraData, missionFiles, missionId, showCameras, representativeFileNames]);

//     useEffect(() => { buildFrustums(); }, [buildFrustums]);

//     // ── Interaction ──────────────────────────────────────────────────────────

//     const handleCanvasClick = useCallback((e) => {
//         if (!rendererRef.current || !cameraRef.current || !wrapperRef.current) return;

//         const rect        = rendererRef.current.domElement.getBoundingClientRect();
//         const wrapperRect = wrapperRef.current.getBoundingClientRect();

//         const mouse = new THREE.Vector2(
//             ((e.clientX - rect.left) / rect.width)  *  2 - 1,
//             -((e.clientY - rect.top)  / rect.height) *  2 + 1
//         );

//         const raycaster = new THREE.Raycaster();
//         raycaster.setFromCamera(mouse, cameraRef.current);
//         // Only intersect with planeMeshesRef (representative cameras only)
//         const hits = raycaster.intersectObjects(planeMeshesRef.current);

//         if (hits.length > 0) {
//             setSelectedCamera(hits[0].object.userData);
//             setPopupPos({
//                 x: e.clientX - wrapperRect.left,
//                 y: e.clientY - wrapperRect.top,
//                 maxX: wrapperRect.width,
//                 maxY: wrapperRect.height,
//             });
//         } else {
//             setSelectedCamera(null);
//         }
//     }, []);

//     // ── Three.js Lifecycle ───────────────────────────────────────────────────

//     useEffect(() => {
//         const container = containerRef.current;
//         if (!container) return;

//         const scene = new THREE.Scene();
//         scene.background = new THREE.Color(0x0a0a0a);
//         sceneRef.current = scene;

//         const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
//         camera.position.set(0, 5, 10);
//         cameraRef.current = camera;

//         const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
//         renderer.setPixelRatio(window.devicePixelRatio);
//         renderer.domElement.style.display = "block";
//         renderer.domElement.style.width   = "100%";
//         renderer.domElement.style.height  = "100%";
//         container.appendChild(renderer.domElement);
//         rendererRef.current = renderer;

//         const controls = new OrbitControls(camera, renderer.domElement);
//         controls.enableDamping = true;
//         controlsRef.current = controls;

//         const splat = new SplatMesh({ url: `/v1/webapi/layers/file/${plyurl}` });
//         splat.rotation.set(Math.PI, Math.PI, 0);
//         scene.add(splat);

//         splat.onLoad = () => {
//             const box    = new THREE.Box3().setFromObject(splat);
//             const center = box.getCenter(new THREE.Vector3());
//             camera.position.copy(center).add(
//                 new THREE.Vector3(0, 0, box.getSize(new THREE.Vector3()).length())
//             );
//             controls.target.copy(center);
//             controls.update();
//             resizeRenderer();
//         };

//         renderer.domElement.addEventListener("click", handleCanvasClick);

//         const ro = new ResizeObserver(() => requestAnimationFrame(resizeRenderer));
//         ro.observe(container);

//         let animId;
//         const animate = () => {
//             animId = requestAnimationFrame(animate);
//             controls.update();
//             renderer.render(scene, camera);
//         };
//         animate();

//         return () => {
//             cancelAnimationFrame(animId);
//             ro.disconnect();
//             renderer.domElement.removeEventListener("click", handleCanvasClick);
//             controls.dispose();
//             renderer.dispose();
//             if (container.contains(renderer.domElement)) {
//                 container.removeChild(renderer.domElement);
//             }
//         };
//     }, [plyurl, handleCanvasClick, resizeRenderer]);

//     // ── Styles ───────────────────────────────────────────────────────────────

//     const btnStyle = {
//         width: 36, height: 36, display: "flex", alignItems: "center",
//         justifyContent: "center", borderRadius: 8, cursor: "pointer",
//         border: "1px solid rgba(255,255,255,0.2)", transition: "all 0.2s", zIndex: 10,
//     };

//     // Count of representative (clickable) cameras for badge
//     const representativeCount = representativeFileNames.size;

//     // ── Render ───────────────────────────────────────────────────────────────

//     return (
//         <div
//             ref={wrapperRef}
//             style={{
//                 width: "100%", height: isFullView ? "100vh" : height,
//                 position: "relative", overflow: "hidden", background: "#000",
//             }}
//         >
//             <div
//                 ref={containerRef}
//                 style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }}
//             />

//             {/* ── Camera badge (top-right) ── */}
//             {showCameras && (
//                 <div style={{
//                     position: "absolute", top: 16, right: 16,
//                     background: "rgba(0,0,0,0.8)", color: "white",
//                     padding: "6px 14px", borderRadius: 20, fontSize: 13,
//                     display: "flex", alignItems: "center", gap: 8,
//                     border: "1px solid rgba(255,255,255,0.1)",
//                     backdropFilter: "blur(8px)", zIndex: 10,
//                 }}>
//                     <IconCamera />
//                     <strong>{missionFiles.length} cameras</strong>
//                     {representativeCount > 0 && (
//                         <span style={{
//                             background: "#f57c0022", color: "#f57c00",
//                             border: "1px solid #f57c0044",
//                             borderRadius: 20, padding: "1px 8px", fontSize: 11
//                         }}>
//                             {representativeCount} with detections
//                         </span>
//                     )}
//                 </div>
//             )}

//             {/* ── Control buttons (top-left) ── */}
//             <div style={{
//                 position: "absolute", top: 16, left: 16,
//                 display: "flex", flexDirection: "column", gap: 10, zIndex: 10,
//             }}>
//                 {/* Zoom */}
//                 <div style={{
//                     display: "flex", flexDirection: "column",
//                     background: "white", borderRadius: 8, overflow: "hidden",
//                 }}>
//                     <button
//                         style={{ ...btnStyle, border: "none", color: "#333" }}
//                         onClick={() => { cameraRef.current.position.multiplyScalar(0.9); controlsRef.current.update(); }}
//                     >+</button>
//                     <button
//                         style={{ ...btnStyle, border: "none", borderTop: "1px solid #eee", color: "#333" }}
//                         onClick={() => { cameraRef.current.position.multiplyScalar(1.1); controlsRef.current.update(); }}
//                     >−</button>
//                 </div>

//                 {/* Fullscreen */}
//                 <button
//                     style={{ ...btnStyle, background: "white", color: "#333" }}
//                     onClick={toggleFullscreen}
//                 >
//                     {isFS ? <IconCompress /> : <IconExpand />}
//                 </button>

//                 {/* Toggle camera frustums */}
//                 <button
//                     style={{
//                         ...btnStyle,
//                         background: showCameras ? "#f57c00" : "white",
//                         color: showCameras ? "white" : "#333", border: "none",
//                     }}
//                     onClick={() => { setShowCameras(!showCameras); setSelectedCamera(null); }}
//                 >
//                     <IconCamera />
//                 </button>

//                 {/* Toggle unique objects panel */}
//                 <button
//                     style={{
//                         ...btnStyle,
//                         background: showUniquePanel ? "#00e5ff" : "white",
//                         color: showUniquePanel ? "#0a0a0a" : "#333", border: "none",
//                     }}
//                     onClick={() => setShowUniquePanel(!showUniquePanel)}
//                     title="Show unique objects in scene"
//                 >
//                     <IconList />
//                 </button>
//             </div>

//             {/* ── Per-camera detection popup ── */}
//             {selectedCamera && (
//                 <CameraPopup
//                     selectedCamera={selectedCamera}
//                     popupPos={popupPos}
//                     missionFiles={missionFiles}
//                     onClose={() => setSelectedCamera(null)}
//                 />
//             )}

//             {/* ── Unique objects summary panel ── */}
//             {showUniquePanel && (
//                 <UniqueObjectsPanel
//                     missionFiles={missionFiles}
//                     uniqueDetections={uniqueDetections}
//                     onClose={() => setShowUniquePanel(false)}
//                 />
//             )}
//         </div>
//     );
// });

// PlyView.displayName = "PlyView";
// export default PlyView;



//unique view
import {
    useEffect, forwardRef, useImperativeHandle,
    useRef, useState, useCallback, useMemo,
} from "react";
import * as THREE from "three";
import { SplatMesh } from "@sparkjsdev/spark";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

const SPLAT_MATRIX = new THREE.Matrix4().set(-1,0,0,0, 0,-1,0,0, 0,0,1,0, 0,0,0,1);
const gsToWorld = (v3) => v3.clone().applyMatrix4(SPLAT_MATRIX);
const buildWorldRotMatrix = (R) => SPLAT_MATRIX.clone().multiply(
    new THREE.Matrix4().set(R[0][0],R[0][1],R[0][2],0, R[1][0],R[1][1],R[1][2],0, R[2][0],R[2][1],R[2][2],0, 0,0,0,1)
);
const ORANGE = 0xf57c00;

function deduplicateByClass(detections = []) {
    const best = new Map();
    for (const d of detections) {
        const ex = best.get(d.class);
        if (!ex || d.confidence > ex.confidence) best.set(d.class, d);
    }
    return Array.from(best.values()).sort((a, b) => b.confidence - a.confidence);
}

function computeSceneUniqueObjects(missionFiles) {
    const best = new Map();
    for (const file of missionFiles)
        for (const d of (file.detections || [])) {
            const ex = best.get(d.class);
            if (!ex || d.confidence > ex.confidence)
                best.set(d.class, { confidence: d.confidence, sourceFile: file.fileName });
        }
    return Array.from(best.entries())
        .map(([cls, info]) => ({ class: cls, ...info }))
        .sort((a, b) => b.confidence - a.confidence);
}

function confColor(c) {
    return c >= 0.8 ? "#69f0ae" : c >= 0.5 ? "#ffca28" : "#ef5350";
}

// ── Icons ────────────────────────────────────────────────────────────────────
const IconExpand = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>;
const IconCompress = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="10" y1="14" x2="3" y2="21"/><line x1="21" y1="3" x2="14" y2="10"/></svg>;
const IconCamera = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>;
const IconList = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>;

// ── CameraPopup ───────────────────────────────────────────────────────────────
function CameraPopup({ selectedCamera, popupPos, missionFiles, onClose }) {
    const uniqueDets = useMemo(() => deduplicateByClass(selectedCamera.detections), [selectedCamera.detections]);
    const classSeenCount = useMemo(() => {
        const counts = {};
        for (const d of uniqueDets)
            counts[d.class] = missionFiles.filter(f => (f.detections||[]).some(x => x.class === d.class)).length;
        return counts;
    }, [uniqueDets, missionFiles]);

    const left = Math.min(popupPos.x + 15, popupPos.maxX - 340);
    const top  = Math.min(popupPos.y,       popupPos.maxY - 460);

    return (
        <div style={{ position:"absolute", left, top, width:320, background:"#0c121c", borderRadius:12,
            border:"1px solid #f57c0055", color:"white", overflow:"hidden",
            boxShadow:"0 10px 30px rgba(0,0,0,0.6)", zIndex:9999 }}>
            <button onClick={onClose} style={{ position:"absolute", top:8, right:8, background:"rgba(0,0,0,0.6)",
                color:"white", border:"none", borderRadius:"50%", width:22, height:22, cursor:"pointer", fontSize:12, zIndex:10 }}>✕</button>
            <img src={`/v1/webapi/missions/image/${selectedCamera.missionId}/${selectedCamera.imgName}`}
                style={{ width:"100%", display:"block" }} alt={selectedCamera.imgName} />
            <div style={{ padding:"12px 16px 16px" }}>
                <div style={{ fontSize:9, color:"#f57c00", letterSpacing:1.2, fontWeight:600 }}>CAMERA FRAME</div>
                <div style={{ fontSize:13, fontWeight:"bold", margin:"2px 0 10px" }}>{selectedCamera.imgName}</div>
                <div style={{ fontSize:9, color:"#90caf9", marginBottom:8, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <span>UNIQUE OBJECTS ({uniqueDets.length})</span>
                    <span style={{ background:"rgba(245,124,0,0.12)", color:"#f57c00", fontSize:9, padding:"2px 7px",
                        borderRadius:20, border:"1px solid rgba(245,124,0,0.3)" }}>REPRESENTATIVE FRAME</span>
                </div>
                {uniqueDets.length === 0
                    ? <div style={{ color:"#546e7a", fontSize:11, textAlign:"center", padding:"12px 0" }}>No detections</div>
                    : <div style={{ maxHeight:220, overflowY:"auto", paddingRight:4 }}>
                        {uniqueDets.map((d, i) => (
                            <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
                                background:"rgba(245,124,0,0.06)", padding:"6px 10px", borderRadius:6, marginBottom:4,
                                border:"1px solid rgba(245,124,0,0.12)" }}>
                                <div>
                                    <div style={{ textTransform:"capitalize", fontSize:11, color:"#e0f2f1", fontWeight:600 }}>{d.class}</div>
                                    <div style={{ fontSize:9, color:"#546e7a" }}>seen in {classSeenCount[d.class]||1} frame{classSeenCount[d.class]!==1?"s":""}</div>
                                </div>
                                <span style={{ fontWeight:"bold", color:confColor(d.confidence), fontSize:11 }}>
                                    {(d.confidence*100).toFixed(1)}%
                                </span>
                            </div>
                        ))}
                    </div>
                }
            </div>
        </div>
    );
}

// ── UniqueObjectsPanel ────────────────────────────────────────────────────────
function UniqueObjectsPanel({ missionFiles, uniqueDetections, onClose }) {
    const objects = useMemo(() => {
        if (uniqueDetections?.length > 0) return [...uniqueDetections].sort((a,b) => b.confidence - a.confidence);
        return computeSceneUniqueObjects(missionFiles);
    }, [uniqueDetections, missionFiles]);

    const cameraCounts = useMemo(() => {
        const c = {};
        for (const obj of objects)
            c[obj.class] = missionFiles.filter(f => (f.detections||[]).some(d => d.class===obj.class)).length;
        return c;
    }, [objects, missionFiles]);

    return (
        <div style={{ position:"absolute", bottom:16, left:16, width:270,
            background:"rgba(10,18,28,0.95)", borderRadius:12,
            border:"1px solid rgba(245,124,0,0.3)", color:"white", overflow:"hidden",
            boxShadow:"0 8px 24px rgba(0,0,0,0.5)", zIndex:20, backdropFilter:"blur(12px)" }}>
            <div style={{ padding:"10px 14px 8px", borderBottom:"1px solid rgba(245,124,0,0.15)",
                display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                    <div style={{ fontSize:9, color:"#f57c00", letterSpacing:1.2, fontWeight:600 }}>SCENE OBJECTS</div>
                    <div style={{ fontSize:12, fontWeight:"bold", marginTop:1 }}>
                        {objects.length} unique object{objects.length!==1?"s":""} detected
                    </div>
                </div>
                <button onClick={onClose} style={{ background:"rgba(0,0,0,0.4)", color:"#90caf9",
                    border:"none", borderRadius:"50%", width:20, height:20, cursor:"pointer", fontSize:10 }}>✕</button>
            </div>
            <div style={{ padding:"8px 12px 12px", maxHeight:260, overflowY:"auto" }}>
                {objects.length === 0
                    ? <div style={{ color:"#546e7a", fontSize:11, textAlign:"center", padding:"16px 0" }}>No detections yet</div>
                    : objects.map((obj, i) => (
                        <div key={i} style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
                            padding:"6px 8px", borderRadius:7, marginBottom:4,
                            background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.06)" }}>
                            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                                <div style={{ width:18, height:18, borderRadius:4, background:"rgba(245,124,0,0.18)",
                                    color:"#f57c00", fontSize:8, fontWeight:700,
                                    display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>{i+1}</div>
                                <div>
                                    <div style={{ textTransform:"capitalize", fontSize:11, fontWeight:600, color:"#e0f2f1" }}>{obj.class}</div>
                                    <div style={{ fontSize:9, color:"#546e7a" }}>
                                        {cameraCounts[obj.class]||1} camera{cameraCounts[obj.class]!==1?"s":""}
                                        {obj.sourceFile ? ` · best: ${obj.sourceFile.replace(/\..+$/,"")}` : ""}
                                    </div>
                                </div>
                            </div>
                            <div style={{ background:`${confColor(obj.confidence)}22`, color:confColor(obj.confidence),
                                border:`1px solid ${confColor(obj.confidence)}44`,
                                borderRadius:20, padding:"2px 8px", fontSize:10, fontWeight:700, flexShrink:0 }}>
                                {(obj.confidence*100).toFixed(0)}%
                            </div>
                        </div>
                    ))
                }
            </div>
            <div style={{ padding:"6px 12px 8px", borderTop:"1px solid rgba(245,124,0,0.1)", fontSize:9, color:"#37474f" }}>
                Each object shown once · click orange frustums to inspect frames
            </div>
        </div>
    );
}

// ── Main PlyView ──────────────────────────────────────────────────────────────
const PlyView = forwardRef(({ plyurl, onViewChange, height="80vh", isFullView }, ref) => {
    const containerRef   = useRef(null);
    const wrapperRef     = useRef(null);
    const sceneRef       = useRef(null);
    const cameraRef      = useRef(null);
    const rendererRef    = useRef(null);
    const controlsRef    = useRef(null);
    const syncingRef     = useRef(false);
    const frustumObjsRef = useRef([]);
    const planeMeshesRef = useRef([]);

    const [cameraData,       setCameraData]       = useState([]);
    const [missionFiles,     setMissionFiles]     = useState([]);
    const [uniqueDetections, setUniqueDetections] = useState([]);
    const [selectedCamera,   setSelectedCamera]   = useState(null);
    const [popupPos,         setPopupPos]         = useState({ x:0, y:0, maxX:0, maxY:0 });
    const [isFS,             setIsFS]             = useState(false);
    const [showCameras,      setShowCameras]      = useState(false);
    const [showUniquePanel,  setShowUniquePanel]  = useState(false);

    const missionId = plyurl?.split("/").pop()?.replace(/\.ply$/i,"") ?? "";

    useEffect(() => {
        if (!missionId) return;
        fetch(`/v1/webapi/missions/cameras/${missionId}`).then(r=>r.json())
            .then(d => { if(d.status) setCameraData(d.cameras); });
        fetch(`/v1/webapi/missions/details/${missionId}`).then(r=>r.json())
            .then(d => {
                if(d.status) {
                    setMissionFiles(d.result.missionFiles ?? []);
                    setUniqueDetections(d.result.uniqueDetections ?? []);
                }
            });
    }, [missionId]);

    // Only files that have detections after dedup → orange frustums
    const representativeFileNames = useMemo(() => {
        const s = new Set();
        for (const f of missionFiles) if ((f.detections||[]).length > 0) s.add(f.fileName);
        return s;
    }, [missionFiles]);

    useEffect(() => {
        const fn = () => setIsFS(!!document.fullscreenElement);
        document.addEventListener("fullscreenchange", fn);
        return () => document.removeEventListener("fullscreenchange", fn);
    }, []);

    const toggleFullscreen = useCallback(() => {
        const el = wrapperRef.current;
        if (!el) return;
        if (!document.fullscreenElement) el.requestFullscreen().catch(console.error);
        else document.exitFullscreen();
    }, []);

    const resizeRenderer = useCallback(() => {
        const c=containerRef.current, cam=cameraRef.current, r=rendererRef.current;
        if (!c||!cam||!r) return;
        const w=c.clientWidth, h=c.clientHeight;
        if (!w||!h) return;
        cam.aspect=w/h; cam.updateProjectionMatrix(); r.setSize(w,h,false);
    }, []);

    useImperativeHandle(ref, () => ({ forceResize: resizeRenderer, syncingRef }), [resizeRenderer]);

    // ── Build ONLY orange frustums ────────────────────────────────────────────
    const buildFrustums = useCallback(() => {
        const scene = sceneRef.current;
        if (!scene) return;
        frustumObjsRef.current.forEach(o => scene.remove(o));
        frustumObjsRef.current = [];
        planeMeshesRef.current = [];
        if (!showCameras || !cameraData.length) return;

        const tl      = new THREE.TextureLoader();
        const lineMat = new THREE.LineBasicMaterial({ color: ORANGE });
        const dotMat  = new THREE.MeshBasicMaterial({ color: ORANGE });

        cameraData.forEach(cam => {
            // ── ONLY render cameras that are representative (have detections) ──
            if (!representativeFileNames.has(cam.img_name)) return;

            const mFile = missionFiles.find(f => f.fileName === cam.img_name);
            if (!mFile) return;

            const worldPos   = gsToWorld(new THREE.Vector3(...cam.position));
            const worldRot   = buildWorldRotMatrix(cam.rotation);
            const forward    = new THREE.Vector3().setFromMatrixColumn(worldRot, 2).normalize();
            const right      = new THREE.Vector3().setFromMatrixColumn(worldRot, 0).normalize();
            const up         = new THREE.Vector3().setFromMatrixColumn(worldRot, 1).normalize();
            const planeH     = 0.28;
            const planeW     = planeH * (cam.width / cam.height);
            const planeCenter = worldPos.clone().add(forward.multiplyScalar(0.45));

            const tex = tl.load(`/v1/webapi/missions/image/${missionId}/${cam.img_name}`);
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.flipY = false;

            const plane = new THREE.Mesh(
                new THREE.PlaneGeometry(planeW, planeH),
                new THREE.MeshBasicMaterial({ map:tex, side:THREE.DoubleSide, transparent:true, opacity:0.9 })
            );
            plane.position.copy(planeCenter);
            plane.setRotationFromMatrix(worldRot);
            plane.userData = { imgName:cam.img_name, detections:deduplicateByClass(mFile.detections||[]), missionId };
            scene.add(plane);
            frustumObjsRef.current.push(plane);
            planeMeshesRef.current.push(plane);

            [
                planeCenter.clone().add(right.clone().multiplyScalar( planeW/2)).add(up.clone().multiplyScalar( planeH/2)),
                planeCenter.clone().add(right.clone().multiplyScalar(-planeW/2)).add(up.clone().multiplyScalar( planeH/2)),
                planeCenter.clone().add(right.clone().multiplyScalar(-planeW/2)).add(up.clone().multiplyScalar(-planeH/2)),
                planeCenter.clone().add(right.clone().multiplyScalar( planeW/2)).add(up.clone().multiplyScalar(-planeH/2)),
            ].forEach(c => {
                const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([worldPos, c]), lineMat);
                scene.add(l); frustumObjsRef.current.push(l);
            });

            const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022), dotMat);
            dot.position.copy(worldPos);
            scene.add(dot); frustumObjsRef.current.push(dot);
        });
    }, [cameraData, missionFiles, missionId, showCameras, representativeFileNames]);

    useEffect(() => { buildFrustums(); }, [buildFrustums]);

    const handleCanvasClick = useCallback((e) => {
        if (!rendererRef.current||!cameraRef.current||!wrapperRef.current) return;
        const rect=rendererRef.current.domElement.getBoundingClientRect();
        const wr=wrapperRef.current.getBoundingClientRect();
        const mouse=new THREE.Vector2(
            ((e.clientX-rect.left)/rect.width)*2-1,
            -((e.clientY-rect.top)/rect.height)*2+1
        );
        const ray=new THREE.Raycaster();
        ray.setFromCamera(mouse, cameraRef.current);
        const hits=ray.intersectObjects(planeMeshesRef.current);
        if (hits.length > 0) {
            setSelectedCamera(hits[0].object.userData);
            setPopupPos({ x:e.clientX-wr.left, y:e.clientY-wr.top, maxX:wr.width, maxY:wr.height });
        } else {
            setSelectedCamera(null);
        }
    }, []);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0a0a0a);
        sceneRef.current = scene;
        const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
        camera.position.set(0,5,10);
        cameraRef.current = camera;
        const renderer = new THREE.WebGLRenderer({ antialias:true, preserveDrawingBuffer:true });
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.domElement.style.cssText="display:block;width:100%;height:100%";
        container.appendChild(renderer.domElement);
        rendererRef.current = renderer;
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controlsRef.current = controls;
        const splat = new SplatMesh({ url:`/v1/webapi/layers/file/${plyurl}` });
        splat.rotation.set(Math.PI,Math.PI,0);
        scene.add(splat);
        splat.onLoad = () => {
            const box=new THREE.Box3().setFromObject(splat);
            const center=box.getCenter(new THREE.Vector3());
            camera.position.copy(center).add(new THREE.Vector3(0,0,box.getSize(new THREE.Vector3()).length()));
            controls.target.copy(center); controls.update(); resizeRenderer();
        };
        renderer.domElement.addEventListener("click", handleCanvasClick);
        const ro = new ResizeObserver(() => requestAnimationFrame(resizeRenderer));
        ro.observe(container);
        let id;
        const animate = () => { id=requestAnimationFrame(animate); controls.update(); renderer.render(scene,camera); };
        animate();
        return () => {
            cancelAnimationFrame(id); ro.disconnect();
            renderer.domElement.removeEventListener("click", handleCanvasClick);
            controls.dispose(); renderer.dispose();
            if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
        };
    }, [plyurl, handleCanvasClick, resizeRenderer]);

    const btn = { width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center",
        borderRadius:8, cursor:"pointer", border:"1px solid rgba(255,255,255,0.2)", transition:"all 0.2s" };

    return (
        <div ref={wrapperRef} style={{ width:"100%", height:isFullView?"100vh":height, position:"relative", overflow:"hidden", background:"#000" }}>
            <div ref={containerRef} style={{ position:"absolute", inset:0 }} />

            {showCameras && (
                <div style={{ position:"absolute", top:16, right:16, background:"rgba(0,0,0,0.8)", color:"white",
                    padding:"6px 14px", borderRadius:20, fontSize:13,
                    display:"flex", alignItems:"center", gap:8,
                    border:"1px solid rgba(255,255,255,0.1)", backdropFilter:"blur(8px)", zIndex:10 }}>
                    <IconCamera />
                    <strong>{representativeFileNames.size} detection frames</strong>
                </div>
            )}

            <div style={{ position:"absolute", top:16, left:16, display:"flex", flexDirection:"column", gap:10, zIndex:10 }}>
                <div style={{ display:"flex", flexDirection:"column", background:"white", borderRadius:8, overflow:"hidden" }}>
                    <button style={{ ...btn, border:"none", color:"#333" }}
                        onClick={() => { cameraRef.current.position.multiplyScalar(0.9); controlsRef.current.update(); }}>+</button>
                    <button style={{ ...btn, border:"none", borderTop:"1px solid #eee", color:"#333" }}
                        onClick={() => { cameraRef.current.position.multiplyScalar(1.1); controlsRef.current.update(); }}>−</button>
                </div>
                <button style={{ ...btn, background:"white", color:"#333" }} onClick={toggleFullscreen}>
                    {isFS ? <IconCompress/> : <IconExpand/>}
                </button>
                <button style={{ ...btn, background:showCameras?"#f57c00":"white", color:showCameras?"white":"#333", border:"none" }}
                    onClick={() => { setShowCameras(v=>!v); setSelectedCamera(null); }}><IconCamera/></button>
                <button style={{ ...btn, background:showUniquePanel?"#f57c00":"white", color:showUniquePanel?"white":"#333", border:"none" }}
                    onClick={() => setShowUniquePanel(v=>!v)} title="Unique objects"><IconList/></button>
            </div>

            {selectedCamera && (
                <CameraPopup selectedCamera={selectedCamera} popupPos={popupPos}
                    missionFiles={missionFiles} onClose={() => setSelectedCamera(null)} />
            )}
            {showUniquePanel && (
                <UniqueObjectsPanel missionFiles={missionFiles}
                    uniqueDetections={uniqueDetections} onClose={() => setShowUniquePanel(false)} />
            )}
        </div>
    );
});

PlyView.displayName = "PlyView";
export default PlyView;
