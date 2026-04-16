//original that was showing the all frames on 3d including detcetion and not detected with null frames in blue clour
// import {
//     useEffect,
//     forwardRef,
//     useImperativeHandle,
//     useRef,
//     useState,
//     useCallback,
// } from "react";
// import * as THREE from "three";
// import { SplatMesh } from "@sparkjsdev/spark";
// import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

// // ─────────────────────────────────────────────────────────────────────────────
// // Helpers
// // ─────────────────────────────────────────────────────────────────────────────

// /**
//  * The GS splat mesh is rendered with rotation.x = PI, rotation.y = PI.
//  * Combined transform: (x, y, z) → (−x, −y, z).
//  * We apply the same transform to every camera position so frustums sit
//  * correctly on top of the reconstructed scene.
//  */
// const SPLAT_MATRIX = new THREE.Matrix4().set(
//     -1, 0, 0, 0,
//      0,-1, 0, 0,
//      0, 0, 1, 0,
//      0, 0, 0, 1
// );

// /** Transform a GS-space Vector3 into Three.js world space. */
// function gsToWorld(v3) {
//     return v3.clone().applyMatrix4(SPLAT_MATRIX);
// }

// /**
//  * Build a Three.js Matrix4 from a cameras.json 3×3 rotation array.
//  * cameras.json stores rows[i] = camera axis i in GS world space
//  * (camera-to-world).  We embed it in a 4×4 and then pre-multiply by
//  * SPLAT_MATRIX so the axes match the rendered splat.
//  */
// function buildWorldRotMatrix(R) {
//     // Row-major 3×3  →  4×4 (Three.js .set() takes row-major args)
//     const camToGs = new THREE.Matrix4().set(
//         R[0][0], R[0][1], R[0][2], 0,
//         R[1][0], R[1][1], R[1][2], 0,
//         R[2][0], R[2][1], R[2][2], 0,
//         0,       0,       0,       1
//     );
//     return SPLAT_MATRIX.clone().multiply(camToGs);
// }

// // Colour palette for frustum wireframes
// const FRUSTUM_LINE_COLOR  = 0x00e5ff;   // cyan – cameras with detections
// const FRUSTUM_BORDER_COLOR = 0xffffff;  // white – image-plane border
// const FRUSTUM_NO_DET_COLOR = 0x4488ff;  // blue  – cameras without detections

// // ─────────────────────────────────────────────────────────────────────────────
// // Component
// // ─────────────────────────────────────────────────────────────────────────────

// const PlyView = forwardRef((
//     { plyurl, onViewChange, height = "80vh", isFullView, rotateEnabled = true },
//     ref
// ) => {
//     // ── Three.js refs ──────────────────────────────────────────────────────────
//     const containerRef   = useRef(null);
//     const sceneRef       = useRef(null);
//     const cameraRef      = useRef(null);
//     const rendererRef    = useRef(null);
//     const controlsRef    = useRef(null);
//     const syncingRef     = useRef(false);
//     const initialViewRef = useRef(null);
//     const frustumObjsRef = useRef([]);   // all Three.js objects added for frustums
//     const planeMeshesRef = useRef([]);   // only the clickable plane meshes

//     // ── State ──────────────────────────────────────────────────────────────────
//     const [cameraData,     setCameraData]     = useState([]);   // cameras.json
//     const [missionFiles,   setMissionFiles]   = useState([]);   // DB missionFiles
//     const [selectedCamera, setSelectedCamera] = useState(null); // clicked frustum
//     const [popupPos,       setPopupPos]       = useState({ x: 0, y: 0 });

//     // Derive missionId from plyurl (last path segment, strip .ply if present)
//     const missionId = plyurl?.split("/").pop()?.replace(/\.ply$/i, "") ?? "";

//     // ── Fetch cameras.json ─────────────────────────────────────────────────────
//     useEffect(() => {
//         if (!missionId) return;
//         fetch(`/v1/webapi/missions/cameras/${missionId}`)
//             .then(r => r.json())
//             .then(data => {
//                 if (data.status) setCameraData(data.cameras);
//             })
//             .catch(err => console.error("cameras.json fetch failed:", err));
//     }, [missionId]);

//     // ── Fetch mission details (per-file detections from MongoDB) ──────────────
//     useEffect(() => {
//         if (!missionId) return;
//         fetch(`/v1/webapi/missions/details/${missionId}`)
//             .then(r => r.json())
//             .then(data => {
//                 if (data.status) setMissionFiles(data.result.missionFiles ?? []);
//             })
//             .catch(err => console.error("mission details fetch failed:", err));
//     }, [missionId]);

//     // ── Resize helper ──────────────────────────────────────────────────────────
//     const resizeRenderer = useCallback(() => {
//         const container = containerRef.current;
//         const cam       = cameraRef.current;
//         const renderer  = rendererRef.current;
//         if (!container || !cam || !renderer) return;
//         const w = container.clientWidth;
//         const h = container.clientHeight;
//         if (w === 0 || h === 0) return;
//         cam.aspect = w / h;
//         cam.updateProjectionMatrix();
//         renderer.setSize(w, h, false);
//     }, []);

//     // ── Pan helper ─────────────────────────────────────────────────────────────
//     const panCamera = useCallback((dx, dy) => {
//         const controls = controlsRef.current;
//         const cam      = cameraRef.current;
//         if (!controls || !cam) return;
//         const offset = new THREE.Vector3();
//         const right  = new THREE.Vector3();
//         const up     = new THREE.Vector3();
//         cam.getWorldDirection(offset);
//         right.crossVectors(offset, cam.up).normalize();
//         up.copy(cam.up);
//         const speed = 0.05;
//         cam.position.addScaledVector(right, dx * speed);
//         cam.position.addScaledVector(up,    dy * speed);
//         controls.target.addScaledVector(right, dx * speed);
//         controls.target.addScaledVector(up,    dy * speed);
//         controls.update();
//     }, []);

//     // ── Imperative API ─────────────────────────────────────────────────────────
//     useImperativeHandle(ref, () => ({
//         zoomIn: () => {
//             const cam = cameraRef.current;
//             const ctrl = controlsRef.current;
//             if (!cam || !ctrl) return;
//             const dir = new THREE.Vector3().subVectors(ctrl.target, cam.position).normalize();
//             cam.position.addScaledVector(dir, 0.3);
//             ctrl.update();
//         },
//         zoomOut: () => {
//             const cam = cameraRef.current;
//             const ctrl = controlsRef.current;
//             if (!cam || !ctrl) return;
//             const dir = new THREE.Vector3().subVectors(ctrl.target, cam.position).normalize();
//             cam.position.addScaledVector(dir, -0.3);
//             ctrl.update();
//         },
//         getView: () => ({
//             position: cameraRef.current?.position.clone(),
//             target:   controlsRef.current?.target.clone(),
//         }),
//         resetView: () => {
//             const iv = initialViewRef.current;
//             if (!iv) return;
//             cameraRef.current?.position.copy(iv.position);
//             controlsRef.current?.target.copy(iv.target);
//             controlsRef.current?.update();
//         },
//         setView: ({ position, target }) => {
//             if (position) cameraRef.current?.position.copy(position);
//             if (target)   controlsRef.current?.target.copy(target);
//             controlsRef.current?.update();
//         },
//         panLeft:  () => panCamera(-1, 0),
//         panRight: () => panCamera(1, 0),
//         getCanvas: () => {
//             rendererRef.current?.render(sceneRef.current, cameraRef.current);
//             return rendererRef.current?.domElement;
//         },
//         forceResize: resizeRenderer,
//         syncingRef,
//     }), [panCamera, resizeRenderer]);

//     // ── Build / rebuild camera frustums ───────────────────────────────────────
//     const buildFrustums = useCallback(() => {
//         const scene = sceneRef.current;
//         if (!scene || !cameraData.length) return;

//         // Remove previous frustum objects
//         frustumObjsRef.current.forEach(obj => scene.remove(obj));
//         frustumObjsRef.current = [];
//         planeMeshesRef.current = [];

//         const textureLoader = new THREE.TextureLoader();

//         cameraData.forEach(cam => {
//             // Find corresponding missionFile entry
//             const mFile = missionFiles.find(f => f.fileName === cam.img_name);
//             const hasDetections = mFile && mFile.detections?.length > 0;

//             // ── World-space position ──────────────────────────────────────────
//             const gsPos    = new THREE.Vector3(...cam.position);
//             const worldPos = gsToWorld(gsPos);

//             // ── World-space rotation axes ─────────────────────────────────────
//             const worldRot = buildWorldRotMatrix(cam.rotation);
//             // Right / Up / Forward from columns of world rotation matrix
//             const right   = new THREE.Vector3().setFromMatrixColumn(worldRot, 0).normalize();
//             const up      = new THREE.Vector3().setFromMatrixColumn(worldRot, 1).normalize();
//             const forward = new THREE.Vector3().setFromMatrixColumn(worldRot, 2).normalize();

//             // ── Frustum geometry parameters ───────────────────────────────────
//             const aspectRatio = cam.width / cam.height;
//             const planeH      = 0.28;                   // image-plane height (world units)
//             const planeW      = planeH * aspectRatio;
//             const depth       = 0.45;                   // apex → plane distance

//             // Image plane centre
//             const planeCenter = worldPos.clone().add(forward.clone().multiplyScalar(depth));

//             // ── Image plane mesh ──────────────────────────────────────────────
//             const planeGeo = new THREE.PlaneGeometry(planeW, planeH);

//             let planeMat;
//             if (hasDetections) {
//                 // Load actual thumbnail
//                 const imgUrl = `/v1/webapi/missions/image/${missionId}/${cam.img_name}`;
//                 const texture = textureLoader.load(imgUrl);
//                 texture.colorSpace = THREE.SRGBColorSpace;
//                 planeMat = new THREE.MeshBasicMaterial({
//                     map:          texture,
//                     side:         THREE.DoubleSide,
//                     transparent:  true,
//                     opacity:      0.92,
//                 });
//             } else {
//                 // Dim semi-transparent plane for cameras without detections
//                 planeMat = new THREE.MeshBasicMaterial({
//                     color:       0x223344,
//                     side:        THREE.DoubleSide,
//                     transparent: true,
//                     opacity:     0.35,
//                 });
//             }

//             const plane = new THREE.Mesh(planeGeo, planeMat);
//             plane.position.copy(planeCenter);
//             plane.setRotationFromMatrix(worldRot);

//             // Store metadata for the click popup
//             plane.userData = {
//                 type:       "cameraFrame",
//                 imgName:    cam.img_name,
//                 missionId,
//                 detections: mFile?.detections ?? [],
//                 hasDetections,
//             };

//             scene.add(plane);
//             frustumObjsRef.current.push(plane);
//             if (hasDetections) planeMeshesRef.current.push(plane);

//             // ── Four frustum lines (apex → plane corners) ─────────────────────
//             const hw = planeW / 2;
//             const hh = planeH / 2;

//             const corners = [
//                 planeCenter.clone().add(right.clone().multiplyScalar( hw)).add(up.clone().multiplyScalar( hh)),
//                 planeCenter.clone().add(right.clone().multiplyScalar(-hw)).add(up.clone().multiplyScalar( hh)),
//                 planeCenter.clone().add(right.clone().multiplyScalar(-hw)).add(up.clone().multiplyScalar(-hh)),
//                 planeCenter.clone().add(right.clone().multiplyScalar( hw)).add(up.clone().multiplyScalar(-hh)),
//             ];

//             const lineColor = hasDetections ? FRUSTUM_LINE_COLOR : FRUSTUM_NO_DET_COLOR;
//             const lineMat   = new THREE.LineBasicMaterial({ color: lineColor });

//             corners.forEach(corner => {
//                 const geo  = new THREE.BufferGeometry().setFromPoints([worldPos, corner]);
//                 const line = new THREE.Line(geo, lineMat);
//                 scene.add(line);
//                 frustumObjsRef.current.push(line);
//             });

//             // ── Image-plane border ────────────────────────────────────────────
//             const borderMat = new THREE.LineBasicMaterial({
//                 color: hasDetections ? FRUSTUM_BORDER_COLOR : FRUSTUM_NO_DET_COLOR,
//             });
//             const borderGeo = new THREE.BufferGeometry().setFromPoints([
//                 ...corners, corners[0],
//             ]);
//             const border = new THREE.Line(borderGeo, borderMat);
//             scene.add(border);
//             frustumObjsRef.current.push(border);

//             // ── Small apex dot ────────────────────────────────────────────────
//             const dotGeo  = new THREE.SphereGeometry(0.012, 6, 6);
//             const dotMat  = new THREE.MeshBasicMaterial({ color: lineColor });
//             const dot     = new THREE.Mesh(dotGeo, dotMat);
//             dot.position.copy(worldPos);
//             scene.add(dot);
//             frustumObjsRef.current.push(dot);
//         });
//     }, [cameraData, missionFiles, missionId]);

//     // Re-build frustums whenever data changes
//     useEffect(() => {
//         buildFrustums();
//     }, [buildFrustums]);

//     // ── Click handler – raycasting against plane meshes ───────────────────────
//     const handleCanvasClick = useCallback((event) => {
//         const renderer = rendererRef.current;
//         const cam      = cameraRef.current;
//         const scene    = sceneRef.current;
//         if (!renderer || !cam || !scene) return;

//         const canvas = renderer.domElement;
//         const rect   = canvas.getBoundingClientRect();

//         const mouse = new THREE.Vector2(
//             ((event.clientX - rect.left)  / rect.width)  * 2 - 1,
//             -((event.clientY - rect.top) / rect.height) * 2 + 1
//         );

//         const raycaster = new THREE.Raycaster();
//         raycaster.setFromCamera(mouse, cam);

//         const hits = raycaster.intersectObjects(planeMeshesRef.current);
//         if (hits.length > 0) {
//             const { imgName, detections, missionId: mid } = hits[0].object.userData;
//             setSelectedCamera({ imgName, detections, missionId: mid });
//             setPopupPos({ x: event.clientX, y: event.clientY });
//         } else {
//             setSelectedCamera(null);
//         }
//     }, []);

//     // ── Main Three.js setup ────────────────────────────────────────────────────
//     useEffect(() => {
//         const container = containerRef.current;
//         if (!container) return;

//         // Scene
//         const scene = new THREE.Scene();
//         scene.background = new THREE.Color(0x111111);
//         sceneRef.current = scene;

//         // Camera
//         const threeCamera = new THREE.PerspectiveCamera(60, 1, 0.01, 5000);
//         threeCamera.position.set(0, 0, 3);
//         cameraRef.current = threeCamera;

//         // Renderer
//         const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
//         renderer.setPixelRatio(window.devicePixelRatio);
//         container.appendChild(renderer.domElement);
//         rendererRef.current = renderer;

//         // Controls
//         const controls = new OrbitControls(threeCamera, renderer.domElement);
//         controls.enableDamping = true;
//         controls.enableRotate  = rotateEnabled;
//         controlsRef.current    = controls;

//         controls.addEventListener("change", () => {
//             if (!syncingRef.current && onViewChange) onViewChange();
//         });

//         // Gaussian splat
//         const splat = new SplatMesh({ url: `/v1/webapi/layers/file/${plyurl}` });
//         splat.rotation.x = Math.PI;
//         splat.rotation.y = Math.PI;
//         scene.add(splat);

//         initialViewRef.current = {
//             position: threeCamera.position.clone(),
//             target:   controls.target.clone(),
//         };

//         splat.onLoad = () => {
//             const box    = new THREE.Box3().setFromObject(splat);
//             const center = box.getCenter(new THREE.Vector3());
//             const size   = box.getSize(new THREE.Vector3()).length();

//             threeCamera.position.copy(center);
//             threeCamera.position.z += size * 1.2;
//             controls.target.copy(center);
//             controls.update();

//             resizeRenderer();
//             // Frustums are built separately via the buildFrustums useEffect
//         };

//         // Click listener
//         renderer.domElement.addEventListener("click", handleCanvasClick);

//         // Resize observer
//         const ro = new ResizeObserver(() => requestAnimationFrame(resizeRenderer));
//         ro.observe(container);

//         // Render loop
//         let animId;
//         const animate = () => {
//             animId = requestAnimationFrame(animate);
//             controls.update();
//             renderer.render(scene, threeCamera);
//         };
//         animate();

//         return () => {
//             cancelAnimationFrame(animId);
//             ro.disconnect();
//             renderer.domElement.removeEventListener("click", handleCanvasClick);
//             controls.dispose();
//             renderer.dispose();
//             if (container.contains(renderer.domElement))
//                 container.removeChild(renderer.domElement);
//         };
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, [plyurl]);

//     // rotateEnabled prop sync
//     useEffect(() => {
//         if (controlsRef.current) controlsRef.current.enableRotate = rotateEnabled;
//     }, [rotateEnabled]);

//     // ── Detection popup ────────────────────────────────────────────────────────
//     const renderPopup = () => {
//         if (!selectedCamera) return null;

//         const { imgName, detections, missionId: mid } = selectedCamera;
//         const imgUrl = `/v1/webapi/missions/image/${mid}/${imgName}`;

//         // Deduplicate detections for the summary list (keep highest confidence per class)
//         const bestByClass = {};
//         detections.forEach(d => {
//             if (!bestByClass[d.class] || d.confidence > bestByClass[d.class].confidence)
//                 bestByClass[d.class] = d;
//         });
//         const summaryList = Object.values(bestByClass).sort((a, b) => b.confidence - a.confidence);

//         return (
//             <div
//                 style={{
//                     position:     "fixed",
//                     left:         Math.min(popupPos.x + 12, window.innerWidth  - 340),
//                     top:          Math.min(popupPos.y + 12, window.innerHeight - 420),
//                     width:        320,
//                     zIndex:       9999,
//                     background:   "rgba(12,18,28,0.97)",
//                     border:       "1px solid rgba(0,229,255,0.4)",
//                     borderRadius: 12,
//                     boxShadow:    "0 8px 32px rgba(0,0,0,0.7)",
//                     color:        "#e0f7fa",
//                     fontFamily:   "system-ui, sans-serif",
//                     overflow:     "hidden",
//                 }}
//             >
//                 {/* Image thumbnail */}
//                 <div style={{ position: "relative" }}>
//                     <img
//                         src={imgUrl}
//                         alt={imgName}
//                         style={{ width: "100%", maxHeight: 180, objectFit: "cover", display: "block" }}
//                         onError={e => { e.target.style.display = "none"; }}
//                     />
//                     {/* Close button */}
//                     <button
//                         onClick={() => setSelectedCamera(null)}
//                         style={{
//                             position:     "absolute",
//                             top:          8,
//                             right:        8,
//                             background:   "rgba(0,0,0,0.6)",
//                             border:       "1px solid rgba(255,255,255,0.3)",
//                             borderRadius: "50%",
//                             width:        26,
//                             height:       26,
//                             cursor:       "pointer",
//                             color:        "#fff",
//                             display:      "flex",
//                             alignItems:   "center",
//                             justifyContent: "center",
//                             fontSize:     14,
//                             lineHeight:   1,
//                         }}
//                     >✕</button>
//                 </div>

//                 {/* Header */}
//                 <div style={{ padding: "10px 14px 4px" }}>
//                     <div style={{ fontSize: 11, color: "#00e5ff", textTransform: "uppercase", letterSpacing: 1 }}>
//                         Camera Frame
//                     </div>
//                     <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2, color: "#ffffff" }}>
//                         {imgName}
//                     </div>
//                 </div>

//                 {/* Detections list */}
//                 <div style={{ padding: "6px 14px 12px" }}>
//                     <div style={{ fontSize: 11, color: "#90caf9", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.8 }}>
//                         Detections ({detections.length})
//                     </div>
//                     <div style={{ maxHeight: 160, overflowY: "auto" }}>
//                         {summaryList.map((d, i) => (
//                             <div
//                                 key={i}
//                                 style={{
//                                     display:         "flex",
//                                     justifyContent:  "space-between",
//                                     alignItems:      "center",
//                                     padding:         "4px 8px",
//                                     marginBottom:    4,
//                                     background:      "rgba(0,229,255,0.07)",
//                                     borderRadius:    6,
//                                     border:          "1px solid rgba(0,229,255,0.15)",
//                                 }}
//                             >
//                                 <span style={{ fontSize: 12, fontWeight: 500, textTransform: "capitalize" }}>
//                                     {d.class}
//                                 </span>
//                                 <span
//                                     style={{
//                                         fontSize:     11,
//                                         fontWeight:   700,
//                                         color:        d.confidence > 0.7 ? "#69f0ae" : d.confidence > 0.4 ? "#fff176" : "#ff8a65",
//                                         background:   "rgba(0,0,0,0.4)",
//                                         padding:      "2px 7px",
//                                         borderRadius: 10,
//                                     }}
//                                 >
//                                     {(d.confidence * 100).toFixed(1)}%
//                                 </span>
//                             </div>
//                         ))}
//                     </div>
//                 </div>
//             </div>
//         );
//     };

//     // ── Render ─────────────────────────────────────────────────────────────────
//     return (
//         <div
//             style={{
//                 width:     "100%",
//                 height:    isFullView ? "100vh" : height,
//                 position:  "relative",
//                 overflow:  "hidden",
//             }}
//         >
//             {/* Three.js canvas container */}
//             <div ref={containerRef} style={{ width: "100%", height: "100%" }} />

//             {/* Legend overlay */}
//             <div
//                 style={{
//                     position:     "absolute",
//                     bottom:       12,
//                     left:         12,
//                     display:      "flex",
//                     gap:          10,
//                     alignItems:   "center",
//                     background:   "rgba(0,0,0,0.55)",
//                     padding:      "6px 12px",
//                     borderRadius: 8,
//                     pointerEvents: "none",
//                 }}
//             >
                
//             </div>

//             {/* Detection popup (rendered in a portal-like fixed overlay) */}
//             {renderPopup()}
//         </div>
//     );
// });

// PlyView.displayName = "PlyView";
// export default PlyView;

//only saved images will show on 3d correctly without flipping===============================
// import {
//     useEffect,
//     forwardRef,
//     useImperativeHandle,
//     useRef,
//     useState,
//     useCallback,
// } from "react";
// import * as THREE from "three";
// import { SplatMesh } from "@sparkjsdev/spark";
// import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

// // ─────────────────────────────────────────────────────────────────────────────
// // Helpers
// // ─────────────────────────────────────────────────────────────────────────────

// /**
//  * The GS splat mesh is rendered with rotation.x = PI, rotation.y = PI.
//  * Combined transform: (x, y, z) → (−x, −y, z).
//  * We apply the same transform to every camera position so frustums sit
//  * correctly on top of the reconstructed scene.
//  */
// const SPLAT_MATRIX = new THREE.Matrix4().set(
//     -1, 0, 0, 0,
//      0,-1, 0, 0,
//      0, 0, 1, 0,
//      0, 0, 0, 1
// );

// /** Transform a GS-space Vector3 into Three.js world space. */
// function gsToWorld(v3) {
//     return v3.clone().applyMatrix4(SPLAT_MATRIX);
// }

// /**
//  * Build a Three.js Matrix4 from a cameras.json 3x3 rotation array.
//  * cameras.json stores rows[i] = camera axis i in GS world space
//  * (camera-to-world). We embed it in a 4x4 and then pre-multiply by
//  * SPLAT_MATRIX so the axes match the rendered splat.
//  */
// function buildWorldRotMatrix(R) {
//     const camToGs = new THREE.Matrix4().set(
//         R[0][0], R[0][1], R[0][2], 0,
//         R[1][0], R[1][1], R[1][2], 0,
//         R[2][0], R[2][1], R[2][2], 0,
//         0,       0,       0,       1
//     );
//     return SPLAT_MATRIX.clone().multiply(camToGs);
// }

// // Frustum colours (only detection cameras are shown)
// const FRUSTUM_LINE_COLOR   = 0x00e5ff;  // cyan lines from apex to corners
// const FRUSTUM_BORDER_COLOR = 0xffffff;  // white border around image plane

// // ─────────────────────────────────────────────────────────────────────────────
// // Component
// // ─────────────────────────────────────────────────────────────────────────────

// const PlyView = forwardRef((
//     { plyurl, onViewChange, height = "80vh", isFullView, rotateEnabled = true },
//     ref
// ) => {
//     // ── Three.js refs ──────────────────────────────────────────────────────────
//     const containerRef   = useRef(null);
//     const sceneRef       = useRef(null);
//     const cameraRef      = useRef(null);
//     const rendererRef    = useRef(null);
//     const controlsRef    = useRef(null);
//     const syncingRef     = useRef(false);
//     const initialViewRef = useRef(null);
//     const frustumObjsRef = useRef([]);  // every Three.js object added for frustums
//     const planeMeshesRef = useRef([]);  // only the clickable plane meshes

//     // ── State ──────────────────────────────────────────────────────────────────
//     const [cameraData,     setCameraData]     = useState([]);
//     const [missionFiles,   setMissionFiles]   = useState([]);
//     const [selectedCamera, setSelectedCamera] = useState(null);
//     const [popupPos,       setPopupPos]       = useState({ x: 0, y: 0 });

//     // Derive missionId from plyurl (last path segment, strip .ply if present)
//     const missionId = plyurl?.split("/").pop()?.replace(/\.ply$/i, "") ?? "";

//     // ── Fetch cameras.json ─────────────────────────────────────────────────────
//     useEffect(() => {
//         if (!missionId) return;
//         fetch(`/v1/webapi/missions/cameras/${missionId}`)
//             .then(r => r.json())
//             .then(data => {
//                 if (data.status) setCameraData(data.cameras);
//             })
//             .catch(err => console.error("cameras.json fetch failed:", err));
//     }, [missionId]);

//     // ── Fetch mission details (per-file detections from MongoDB) ──────────────
//     useEffect(() => {
//         if (!missionId) return;
//         fetch(`/v1/webapi/missions/details/${missionId}`)
//             .then(r => r.json())
//             .then(data => {
//                 if (data.status) setMissionFiles(data.result.missionFiles ?? []);
//             })
//             .catch(err => console.error("mission details fetch failed:", err));
//     }, [missionId]);

//     // ── Resize helper ──────────────────────────────────────────────────────────
//     const resizeRenderer = useCallback(() => {
//         const container = containerRef.current;
//         const cam       = cameraRef.current;
//         const renderer  = rendererRef.current;
//         if (!container || !cam || !renderer) return;
//         const w = container.clientWidth;
//         const h = container.clientHeight;
//         if (w === 0 || h === 0) return;
//         cam.aspect = w / h;
//         cam.updateProjectionMatrix();
//         renderer.setSize(w, h, false);
//     }, []);

//     // ── Pan helper ─────────────────────────────────────────────────────────────
//     const panCamera = useCallback((dx, dy) => {
//         const controls = controlsRef.current;
//         const cam      = cameraRef.current;
//         if (!controls || !cam) return;
//         const offset = new THREE.Vector3();
//         const right  = new THREE.Vector3();
//         const up     = new THREE.Vector3();
//         cam.getWorldDirection(offset);
//         right.crossVectors(offset, cam.up).normalize();
//         up.copy(cam.up);
//         const speed = 0.05;
//         cam.position.addScaledVector(right, dx * speed);
//         cam.position.addScaledVector(up,    dy * speed);
//         controls.target.addScaledVector(right, dx * speed);
//         controls.target.addScaledVector(up,    dy * speed);
//         controls.update();
//     }, []);

//     // ── Imperative API ─────────────────────────────────────────────────────────
//     useImperativeHandle(ref, () => ({
//         zoomIn: () => {
//             const cam  = cameraRef.current;
//             const ctrl = controlsRef.current;
//             if (!cam || !ctrl) return;
//             const dir = new THREE.Vector3().subVectors(ctrl.target, cam.position).normalize();
//             cam.position.addScaledVector(dir, 0.3);
//             ctrl.update();
//         },
//         zoomOut: () => {
//             const cam  = cameraRef.current;
//             const ctrl = controlsRef.current;
//             if (!cam || !ctrl) return;
//             const dir = new THREE.Vector3().subVectors(ctrl.target, cam.position).normalize();
//             cam.position.addScaledVector(dir, -0.3);
//             ctrl.update();
//         },
//         getView: () => ({
//             position: cameraRef.current?.position.clone(),
//             target:   controlsRef.current?.target.clone(),
//         }),
//         resetView: () => {
//             const iv = initialViewRef.current;
//             if (!iv) return;
//             cameraRef.current?.position.copy(iv.position);
//             controlsRef.current?.target.copy(iv.target);
//             controlsRef.current?.update();
//         },
//         setView: ({ position, target }) => {
//             if (position) cameraRef.current?.position.copy(position);
//             if (target)   controlsRef.current?.target.copy(target);
//             controlsRef.current?.update();
//         },
//         panLeft:  () => panCamera(-1, 0),
//         panRight: () => panCamera(1, 0),
//         getCanvas: () => {
//             rendererRef.current?.render(sceneRef.current, cameraRef.current);
//             return rendererRef.current?.domElement;
//         },
//         forceResize: resizeRenderer,
//         syncingRef,
//     }), [panCamera, resizeRenderer]);

//     // ── Build / rebuild camera frustums ───────────────────────────────────────
//     const buildFrustums = useCallback(() => {
//         const scene = sceneRef.current;
//         if (!scene || !cameraData.length) return;

//         // Remove previous frustum objects
//         frustumObjsRef.current.forEach(obj => scene.remove(obj));
//         frustumObjsRef.current = [];
//         planeMeshesRef.current = [];

//         const textureLoader = new THREE.TextureLoader();

//         cameraData.forEach(cam => {
//             // Match camera entry to a DB mission file
//             const mFile = missionFiles.find(f => f.fileName === cam.img_name);
//             const hasDetections = mFile && mFile.detections?.length > 0;

//             // ── Only render frames that have detections saved in DB ───────────
//             if (!hasDetections) return;

//             // ── World-space position ──────────────────────────────────────────
//             const gsPos    = new THREE.Vector3(...cam.position);
//             const worldPos = gsToWorld(gsPos);

//             // ── World-space rotation axes ─────────────────────────────────────
//             const worldRot = buildWorldRotMatrix(cam.rotation);
//             const right    = new THREE.Vector3().setFromMatrixColumn(worldRot, 0).normalize();
//             const up       = new THREE.Vector3().setFromMatrixColumn(worldRot, 1).normalize();
//             const forward  = new THREE.Vector3().setFromMatrixColumn(worldRot, 2).normalize();

//             // ── Frustum geometry parameters ───────────────────────────────────
//             const aspectRatio = cam.width / cam.height;
//             const planeH      = 0.28;   // image-plane height in world units
//             const planeW      = planeH * aspectRatio;
//             const depth       = 0.45;   // distance apex → image plane

//             const planeCenter = worldPos.clone().add(forward.clone().multiplyScalar(depth));

//             // ── Textured image plane ──────────────────────────────────────────
//             const planeGeo = new THREE.PlaneGeometry(planeW, planeH);

//             const imgUrl  = `/v1/webapi/missions/image/${missionId}/${cam.img_name}`;
//             const texture = textureLoader.load(imgUrl);
//             texture.colorSpace = THREE.SRGBColorSpace;

//             // FIX: flipY=false corrects the upside-down image.
//             // Three.js PlaneGeometry UV origin is bottom-left; without this the
//             // texture is mirrored vertically relative to the camera orientation.
//             texture.flipY = false;

//             const planeMat = new THREE.MeshBasicMaterial({
//                 map:         texture,
//                 side:        THREE.DoubleSide,
//                 transparent: true,
//                 opacity:     0.92,
//             });

//             const plane = new THREE.Mesh(planeGeo, planeMat);
//             plane.position.copy(planeCenter);
//             plane.setRotationFromMatrix(worldRot);

//             // Metadata used by the click popup
//             plane.userData = {
//                 type:          "cameraFrame",
//                 imgName:       cam.img_name,
//                 missionId,
//                 detections:    mFile.detections,
//                 hasDetections: true,
//             };

//             scene.add(plane);
//             frustumObjsRef.current.push(plane);
//             planeMeshesRef.current.push(plane); // every shown plane is clickable

//             // ── Four frustum lines: apex → plane corners ──────────────────────
//             const hw = planeW / 2;
//             const hh = planeH / 2;

//             const corners = [
//                 planeCenter.clone().add(right.clone().multiplyScalar( hw)).add(up.clone().multiplyScalar( hh)),
//                 planeCenter.clone().add(right.clone().multiplyScalar(-hw)).add(up.clone().multiplyScalar( hh)),
//                 planeCenter.clone().add(right.clone().multiplyScalar(-hw)).add(up.clone().multiplyScalar(-hh)),
//                 planeCenter.clone().add(right.clone().multiplyScalar( hw)).add(up.clone().multiplyScalar(-hh)),
//             ];

//             const lineMat = new THREE.LineBasicMaterial({ color: FRUSTUM_LINE_COLOR });
//             corners.forEach(corner => {
//                 const geo  = new THREE.BufferGeometry().setFromPoints([worldPos, corner]);
//                 const line = new THREE.Line(geo, lineMat);
//                 scene.add(line);
//                 frustumObjsRef.current.push(line);
//             });

//             // ── Image-plane border ────────────────────────────────────────────
//             const borderMat = new THREE.LineBasicMaterial({ color: FRUSTUM_BORDER_COLOR });
//             const borderGeo = new THREE.BufferGeometry().setFromPoints([
//                 ...corners, corners[0],
//             ]);
//             const border = new THREE.Line(borderGeo, borderMat);
//             scene.add(border);
//             frustumObjsRef.current.push(border);

//             // ── Small apex dot ────────────────────────────────────────────────
//             const dotGeo = new THREE.SphereGeometry(0.012, 6, 6);
//             const dotMat = new THREE.MeshBasicMaterial({ color: FRUSTUM_LINE_COLOR });
//             const dot    = new THREE.Mesh(dotGeo, dotMat);
//             dot.position.copy(worldPos);
//             scene.add(dot);
//             frustumObjsRef.current.push(dot);
//         });
//     }, [cameraData, missionFiles, missionId]);

//     // Re-build frustums whenever data changes
//     useEffect(() => {
//         buildFrustums();
//     }, [buildFrustums]);

//     // ── Click handler – raycasting against plane meshes ───────────────────────
//     const handleCanvasClick = useCallback((event) => {
//         const renderer = rendererRef.current;
//         const cam      = cameraRef.current;
//         const scene    = sceneRef.current;
//         if (!renderer || !cam || !scene) return;

//         const canvas = renderer.domElement;
//         const rect   = canvas.getBoundingClientRect();

//         const mouse = new THREE.Vector2(
//             ((event.clientX - rect.left)  / rect.width)  * 2 - 1,
//             -((event.clientY - rect.top) / rect.height) * 2 + 1
//         );

//         const raycaster = new THREE.Raycaster();
//         raycaster.setFromCamera(mouse, cam);

//         const hits = raycaster.intersectObjects(planeMeshesRef.current);
//         if (hits.length > 0) {
//             const { imgName, detections, missionId: mid } = hits[0].object.userData;
//             setSelectedCamera({ imgName, detections, missionId: mid });
//             setPopupPos({ x: event.clientX, y: event.clientY });
//         } else {
//             setSelectedCamera(null);
//         }
//     }, []);

//     // ── Main Three.js setup ────────────────────────────────────────────────────
//     useEffect(() => {
//         const container = containerRef.current;
//         if (!container) return;

//         const scene = new THREE.Scene();
//         scene.background = new THREE.Color(0x111111);
//         sceneRef.current = scene;

//         const threeCamera = new THREE.PerspectiveCamera(60, 1, 0.01, 5000);
//         threeCamera.position.set(0, 0, 3);
//         cameraRef.current = threeCamera;

//         const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
//         renderer.setPixelRatio(window.devicePixelRatio);
//         container.appendChild(renderer.domElement);
//         rendererRef.current = renderer;

//         const controls = new OrbitControls(threeCamera, renderer.domElement);
//         controls.enableDamping = true;
//         controls.enableRotate  = rotateEnabled;
//         controlsRef.current    = controls;

//         controls.addEventListener("change", () => {
//             if (!syncingRef.current && onViewChange) onViewChange();
//         });

//         // Gaussian splat
//         const splat = new SplatMesh({ url: `/v1/webapi/layers/file/${plyurl}` });
//         splat.rotation.x = Math.PI;
//         splat.rotation.y = Math.PI;
//         scene.add(splat);

//         initialViewRef.current = {
//             position: threeCamera.position.clone(),
//             target:   controls.target.clone(),
//         };

//         splat.onLoad = () => {
//             const box    = new THREE.Box3().setFromObject(splat);
//             const center = box.getCenter(new THREE.Vector3());
//             const size   = box.getSize(new THREE.Vector3()).length();

//             threeCamera.position.copy(center);
//             threeCamera.position.z += size * 1.2;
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
//             renderer.render(scene, threeCamera);
//         };
//         animate();

//         return () => {
//             cancelAnimationFrame(animId);
//             ro.disconnect();
//             renderer.domElement.removeEventListener("click", handleCanvasClick);
//             controls.dispose();
//             renderer.dispose();
//             if (container.contains(renderer.domElement))
//                 container.removeChild(renderer.domElement);
//         };
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, [plyurl]);

//     // rotateEnabled prop sync
//     useEffect(() => {
//         if (controlsRef.current) controlsRef.current.enableRotate = rotateEnabled;
//     }, [rotateEnabled]);

//     // ── Detection popup ────────────────────────────────────────────────────────
//     const renderPopup = () => {
//         if (!selectedCamera) return null;

//         const { imgName, detections, missionId: mid } = selectedCamera;
//         const imgUrl = `/v1/webapi/missions/image/${mid}/${imgName}`;

//         // Deduplicate: keep highest confidence per class
//         const bestByClass = {};
//         detections.forEach(d => {
//             if (!bestByClass[d.class] || d.confidence > bestByClass[d.class].confidence)
//                 bestByClass[d.class] = d;
//         });
//         const summaryList = Object.values(bestByClass).sort((a, b) => b.confidence - a.confidence);

//         return (
//             <div
//                 style={{
//                     position:     "fixed",
//                     left:         Math.min(popupPos.x + 12, window.innerWidth  - 340),
//                     top:          Math.min(popupPos.y + 12, window.innerHeight - 460),
//                     width:        320,
//                     zIndex:       9999,
//                     background:   "rgba(12,18,28,0.97)",
//                     border:       "1px solid rgba(0,229,255,0.4)",
//                     borderRadius: 12,
//                     boxShadow:    "0 8px 32px rgba(0,0,0,0.7)",
//                     color:        "#e0f7fa",
//                     fontFamily:   "system-ui, sans-serif",
//                     overflow:     "hidden",
//                 }}
//             >
//                 {/* Thumbnail */}
//                 <div style={{ position: "relative" }}>
//                     <img
//                         src={imgUrl}
//                         alt={imgName}
//                         style={{
//                             width:     "100%",
//                             maxHeight: 180,
//                             objectFit: "cover",
//                             display:   "block",
//                         }}
//                         onError={e => { e.target.style.display = "none"; }}
//                     />
//                     {/* Close */}
//                     <button
//                         onClick={() => setSelectedCamera(null)}
//                         style={{
//                             position:       "absolute",
//                             top:            8,
//                             right:          8,
//                             background:     "rgba(0,0,0,0.6)",
//                             border:         "1px solid rgba(255,255,255,0.3)",
//                             borderRadius:   "50%",
//                             width:          26,
//                             height:         26,
//                             cursor:         "pointer",
//                             color:          "#fff",
//                             display:        "flex",
//                             alignItems:     "center",
//                             justifyContent: "center",
//                             fontSize:       14,
//                             lineHeight:     1,
//                         }}
//                     >✕</button>
//                 </div>

//                 {/* Header */}
//                 <div style={{ padding: "10px 14px 4px" }}>
//                     <div style={{ fontSize: 11, color: "#00e5ff", textTransform: "uppercase", letterSpacing: 1 }}>
//                         Camera Frame
//                     </div>
//                     <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2, color: "#ffffff" }}>
//                         {imgName}
//                     </div>
//                 </div>

//                 {/* Detections list */}
//                 <div style={{ padding: "6px 14px 12px" }}>
//                     <div style={{
//                         fontSize:        11,
//                         color:           "#90caf9",
//                         marginBottom:    6,
//                         textTransform:   "uppercase",
//                         letterSpacing:   0.8,
//                     }}>
//                         Detections ({detections.length})
//                     </div>
//                     <div style={{ maxHeight: 200, overflowY: "auto" }}>
//                         {summaryList.map((d, i) => (
//                             <div
//                                 key={i}
//                                 style={{
//                                     display:        "flex",
//                                     justifyContent: "space-between",
//                                     alignItems:     "center",
//                                     padding:        "4px 8px",
//                                     marginBottom:   4,
//                                     background:     "rgba(0,229,255,0.07)",
//                                     borderRadius:   6,
//                                     border:         "1px solid rgba(0,229,255,0.15)",
//                                 }}
//                             >
//                                 <span style={{ fontSize: 12, fontWeight: 500, textTransform: "capitalize" }}>
//                                     {d.class}
//                                 </span>
//                                 <span
//                                     style={{
//                                         fontSize:     11,
//                                         fontWeight:   700,
//                                         color:
//                                             d.confidence > 0.7 ? "#69f0ae" :
//                                             d.confidence > 0.4 ? "#fff176" : "#ff8a65",
//                                         background:   "rgba(0,0,0,0.4)",
//                                         padding:      "2px 7px",
//                                         borderRadius: 10,
//                                     }}
//                                 >
//                                     {(d.confidence * 100).toFixed(1)}%
//                                 </span>
//                             </div>
//                         ))}
//                     </div>
//                 </div>
//             </div>
//         );
//     };

//     // ── Render ─────────────────────────────────────────────────────────────────
//     return (
//         <div
//             style={{
//                 width:    "100%",
//                 height:   isFullView ? "100vh" : height,
//                 position: "relative",
//                 overflow: "hidden",
//             }}
//         >
//             {/* Three.js canvas */}
//             <div ref={containerRef} style={{ width: "100%", height: "100%" }} />

//             {/* Legend */}
//             <div
//                 style={{
//                     position:      "absolute",
//                     bottom:        12,
//                     left:          12,
//                     display:       "flex",
//                     gap:           10,
//                     alignItems:    "center",
//                     background:    "rgba(0,0,0,0.55)",
//                     padding:       "6px 12px",
//                     borderRadius:  8,
//                     pointerEvents: "none",
//                 }}
//             >
//                 <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#e0f7fa" }}>
//                     <span style={{
//                         width:   12,
//                         height:  12,
//                         background: "#00e5ff",
//                         borderRadius: 2,
//                         display: "inline-block",
//                     }} />
//                     Camera w/ detections
//                 </span>
//                 <span style={{ fontSize: 11, color: "#90caf9" }}>
//                     Click a frame to inspect
//                 </span>
//             </div>

//             {/* Popup */}
//             {renderPopup()}
//         </div>
//     );
// });

// PlyView.displayName = "PlyView";
// export default PlyView;

//////good
// import {
//     useEffect,
//     forwardRef,
//     useImperativeHandle,
//     useRef,
//     useState,
//     useCallback,
// } from "react";
// import * as THREE from "three";
// import { SplatMesh } from "@sparkjsdev/spark";
// import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

// // ─────────────────────────────────────────────────────────────────────────────
// // Helpers
// // ─────────────────────────────────────────────────────────────────────────────

// const SPLAT_MATRIX = new THREE.Matrix4().set(
//     -1, 0, 0, 0,
//      0,-1, 0, 0,
//      0, 0, 1, 0,
//      0, 0, 0, 1
// );

// function gsToWorld(v3) {
//     return v3.clone().applyMatrix4(SPLAT_MATRIX);
// }

// function buildWorldRotMatrix(R) {
//     const camToGs = new THREE.Matrix4().set(
//         R[0][0], R[0][1], R[0][2], 0,
//         R[1][0], R[1][1], R[1][2], 0,
//         R[2][0], R[2][1], R[2][2], 0,
//         0,       0,       0,       1
//     );
//     return SPLAT_MATRIX.clone().multiply(camToGs);
// }

// const FRUSTUM_LINE_COLOR   = 0x00e5ff;
// const FRUSTUM_BORDER_COLOR = 0xffffff;

// // ─────────────────────────────────────────────────────────────────────────────
// // Fullscreen icon SVGs
// // ─────────────────────────────────────────────────────────────────────────────
// const IconExpand = () => (
//     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//         <polyline points="15 3 21 3 21 9" />
//         <polyline points="9 21 3 21 3 15" />
//         <line x1="21" y1="3" x2="14" y2="10" />
//         <line x1="3" y1="21" x2="10" y2="14" />
//     </svg>
// );

// const IconCompress = () => (
//     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//         <polyline points="4 14 10 14 10 20" />
//         <polyline points="20 10 14 10 14 4" />
//         <line x1="10" y1="14" x2="3" y2="21" />
//         <line x1="21" y1="3" x2="14" y2="10" />
//     </svg>
// );

// // ─────────────────────────────────────────────────────────────────────────────
// // Component
// // ─────────────────────────────────────────────────────────────────────────────

// const PlyView = forwardRef((
//     { plyurl, onViewChange, height = "80vh", isFullView, rotateEnabled = true },
//     ref
// ) => {
//     // ── Three.js refs ──────────────────────────────────────────────────────────
//     const containerRef   = useRef(null);
//     const wrapperRef     = useRef(null);   // outermost div – used for fullscreen
//     const sceneRef       = useRef(null);
//     const cameraRef      = useRef(null);
//     const rendererRef    = useRef(null);
//     const controlsRef    = useRef(null);
//     const syncingRef     = useRef(false);
//     const initialViewRef = useRef(null);
//     const frustumObjsRef = useRef([]);
//     const planeMeshesRef = useRef([]);

//     // ── State ──────────────────────────────────────────────────────────────────
//     const [cameraData,     setCameraData]     = useState([]);
//     const [missionFiles,   setMissionFiles]   = useState([]);
//     const [selectedCamera, setSelectedCamera] = useState(null);
//     const [popupPos,       setPopupPos]       = useState({ x: 0, y: 0 });
//     const [isFS,           setIsFS]           = useState(false); // fullscreen state

//     const missionId = plyurl?.split("/").pop()?.replace(/\.ply$/i, "") ?? "";

//     // ── Fetch cameras.json ─────────────────────────────────────────────────────
//     useEffect(() => {
//         if (!missionId) return;
//         fetch(`/v1/webapi/missions/cameras/${missionId}`)
//             .then(r => r.json())
//             .then(data => { if (data.status) setCameraData(data.cameras); })
//             .catch(err => console.error("cameras.json fetch failed:", err));
//     }, [missionId]);

//     // ── Fetch mission details ──────────────────────────────────────────────────
//     useEffect(() => {
//         if (!missionId) return;
//         fetch(`/v1/webapi/missions/details/${missionId}`)
//             .then(r => r.json())
//             .then(data => { if (data.status) setMissionFiles(data.result.missionFiles ?? []); })
//             .catch(err => console.error("mission details fetch failed:", err));
//     }, [missionId]);

//     // ── Track fullscreen change (e.g. user presses Esc) ───────────────────────
//     useEffect(() => {
//         const onFSChange = () => setIsFS(!!document.fullscreenElement);
//         document.addEventListener("fullscreenchange", onFSChange);
//         return () => document.removeEventListener("fullscreenchange", onFSChange);
//     }, []);

//     // ── Fullscreen toggle ──────────────────────────────────────────────────────
//     const toggleFullscreen = useCallback(() => {
//         const el = wrapperRef.current;
//         if (!el) return;
//         if (!document.fullscreenElement) {
//             el.requestFullscreen().catch(err =>
//                 console.error("Fullscreen request failed:", err)
//             );
//         } else {
//             document.exitFullscreen();
//         }
//     }, []);

//     // ── Resize helper ──────────────────────────────────────────────────────────
//     const resizeRenderer = useCallback(() => {
//         const container = containerRef.current;
//         const cam       = cameraRef.current;
//         const renderer  = rendererRef.current;
//         if (!container || !cam || !renderer) return;
//         const w = container.clientWidth;
//         const h = container.clientHeight;
//         if (w === 0 || h === 0) return;
//         cam.aspect = w / h;
//         cam.updateProjectionMatrix();
//         renderer.setSize(w, h, false);
//     }, []);

//     // ── Pan helper ─────────────────────────────────────────────────────────────
//     const panCamera = useCallback((dx, dy) => {
//         const controls = controlsRef.current;
//         const cam      = cameraRef.current;
//         if (!controls || !cam) return;
//         const right = new THREE.Vector3();
//         const up    = new THREE.Vector3();
//         const fwd   = new THREE.Vector3();
//         cam.getWorldDirection(fwd);
//         right.crossVectors(fwd, cam.up).normalize();
//         up.copy(cam.up);
//         const speed = 0.05;
//         cam.position.addScaledVector(right, dx * speed);
//         cam.position.addScaledVector(up,    dy * speed);
//         controls.target.addScaledVector(right, dx * speed);
//         controls.target.addScaledVector(up,    dy * speed);
//         controls.update();
//     }, []);

//     // ── Imperative API ─────────────────────────────────────────────────────────
//     useImperativeHandle(ref, () => ({
//         zoomIn: () => {
//             const cam  = cameraRef.current;
//             const ctrl = controlsRef.current;
//             if (!cam || !ctrl) return;
//             const dir = new THREE.Vector3().subVectors(ctrl.target, cam.position).normalize();
//             cam.position.addScaledVector(dir, 0.3);
//             ctrl.update();
//         },
//         zoomOut: () => {
//             const cam  = cameraRef.current;
//             const ctrl = controlsRef.current;
//             if (!cam || !ctrl) return;
//             const dir = new THREE.Vector3().subVectors(ctrl.target, cam.position).normalize();
//             cam.position.addScaledVector(dir, -0.3);
//             ctrl.update();
//         },
//         getView: () => ({
//             position: cameraRef.current?.position.clone(),
//             target:   controlsRef.current?.target.clone(),
//         }),
//         resetView: () => {
//             const iv = initialViewRef.current;
//             if (!iv) return;
//             cameraRef.current?.position.copy(iv.position);
//             controlsRef.current?.target.copy(iv.target);
//             controlsRef.current?.update();
//         },
//         setView: ({ position, target }) => {
//             if (position) cameraRef.current?.position.copy(position);
//             if (target)   controlsRef.current?.target.copy(target);
//             controlsRef.current?.update();
//         },
//         panLeft:  () => panCamera(-1, 0),
//         panRight: () => panCamera(1, 0),
//         getCanvas: () => {
//             rendererRef.current?.render(sceneRef.current, cameraRef.current);
//             return rendererRef.current?.domElement;
//         },
//         forceResize: resizeRenderer,
//         syncingRef,
//     }), [panCamera, resizeRenderer]);

//     // ── Build frustums ─────────────────────────────────────────────────────────
//     const buildFrustums = useCallback(() => {
//         const scene = sceneRef.current;
//         if (!scene || !cameraData.length) return;

//         frustumObjsRef.current.forEach(obj => scene.remove(obj));
//         frustumObjsRef.current = [];
//         planeMeshesRef.current = [];

//         const textureLoader = new THREE.TextureLoader();

//         cameraData.forEach(cam => {
//             const mFile         = missionFiles.find(f => f.fileName === cam.img_name);
//             const hasDetections = mFile && mFile.detections?.length > 0;

//             // Only render cameras that have detections in DB
//             if (!hasDetections) return;

//             const gsPos    = new THREE.Vector3(...cam.position);
//             const worldPos = gsToWorld(gsPos);

//             const worldRot = buildWorldRotMatrix(cam.rotation);
//             const right    = new THREE.Vector3().setFromMatrixColumn(worldRot, 0).normalize();
//             const up       = new THREE.Vector3().setFromMatrixColumn(worldRot, 1).normalize();
//             const forward  = new THREE.Vector3().setFromMatrixColumn(worldRot, 2).normalize();

//             const aspectRatio = cam.width / cam.height;
//             const planeH      = 0.28;
//             const planeW      = planeH * aspectRatio;
//             const depth       = 0.45;

//             const planeCenter = worldPos.clone().add(forward.clone().multiplyScalar(depth));

//             // Textured image plane
//             const planeGeo = new THREE.PlaneGeometry(planeW, planeH);
//             const imgUrl   = `/v1/webapi/missions/image/${missionId}/${cam.img_name}`;
//             const texture  = textureLoader.load(imgUrl);
//             texture.colorSpace = THREE.SRGBColorSpace;
//             texture.flipY      = false; // fixes upside-down image

//             const planeMat = new THREE.MeshBasicMaterial({
//                 map:         texture,
//                 side:        THREE.DoubleSide,
//                 transparent: true,
//                 opacity:     0.92,
//             });

//             const plane = new THREE.Mesh(planeGeo, planeMat);
//             plane.position.copy(planeCenter);
//             plane.setRotationFromMatrix(worldRot);
//             plane.userData = {
//                 type:          "cameraFrame",
//                 imgName:       cam.img_name,
//                 missionId,
//                 detections:    mFile.detections,
//                 hasDetections: true,
//             };

//             scene.add(plane);
//             frustumObjsRef.current.push(plane);
//             planeMeshesRef.current.push(plane);

//             // Frustum lines: apex → corners
//             const hw = planeW / 2;
//             const hh = planeH / 2;
//             const corners = [
//                 planeCenter.clone().add(right.clone().multiplyScalar( hw)).add(up.clone().multiplyScalar( hh)),
//                 planeCenter.clone().add(right.clone().multiplyScalar(-hw)).add(up.clone().multiplyScalar( hh)),
//                 planeCenter.clone().add(right.clone().multiplyScalar(-hw)).add(up.clone().multiplyScalar(-hh)),
//                 planeCenter.clone().add(right.clone().multiplyScalar( hw)).add(up.clone().multiplyScalar(-hh)),
//             ];

//             const lineMat = new THREE.LineBasicMaterial({ color: FRUSTUM_LINE_COLOR });
//             corners.forEach(corner => {
//                 const geo  = new THREE.BufferGeometry().setFromPoints([worldPos, corner]);
//                 scene.add(new THREE.Line(geo, lineMat));
//                 frustumObjsRef.current.push(scene.children[scene.children.length - 1]);
//             });

//             // Border
//             const borderMat = new THREE.LineBasicMaterial({ color: FRUSTUM_BORDER_COLOR });
//             const borderGeo = new THREE.BufferGeometry().setFromPoints([...corners, corners[0]]);
//             const border    = new THREE.Line(borderGeo, borderMat);
//             scene.add(border);
//             frustumObjsRef.current.push(border);

//             // Apex dot
//             const dot = new THREE.Mesh(
//                 new THREE.SphereGeometry(0.012, 6, 6),
//                 new THREE.MeshBasicMaterial({ color: FRUSTUM_LINE_COLOR })
//             );
//             dot.position.copy(worldPos);
//             scene.add(dot);
//             frustumObjsRef.current.push(dot);
//         });
//     }, [cameraData, missionFiles, missionId]);

//     useEffect(() => { buildFrustums(); }, [buildFrustums]);

//     // ── Click / raycasting ─────────────────────────────────────────────────────
//     const handleCanvasClick = useCallback((event) => {
//         const renderer = rendererRef.current;
//         const cam      = cameraRef.current;
//         if (!renderer || !cam) return;

//         const rect  = renderer.domElement.getBoundingClientRect();
//         const mouse = new THREE.Vector2(
//             ((event.clientX - rect.left)  / rect.width)  * 2 - 1,
//             -((event.clientY - rect.top) / rect.height) * 2 + 1
//         );

//         const raycaster = new THREE.Raycaster();
//         raycaster.setFromCamera(mouse, cam);

//         const hits = raycaster.intersectObjects(planeMeshesRef.current);
//         if (hits.length > 0) {
//             const { imgName, detections, missionId: mid } = hits[0].object.userData;
//             setSelectedCamera({ imgName, detections, missionId: mid });
//             setPopupPos({ x: event.clientX, y: event.clientY });
//         } else {
//             setSelectedCamera(null);
//         }
//     }, []);

//     // ── Main Three.js setup ────────────────────────────────────────────────────
//     useEffect(() => {
//         const container = containerRef.current;
//         if (!container) return;

//         const scene = new THREE.Scene();
//         scene.background = new THREE.Color(0x111111);
//         sceneRef.current = scene;

//         const threeCamera = new THREE.PerspectiveCamera(60, 1, 0.01, 5000);
//         threeCamera.position.set(0, 0, 3);
//         cameraRef.current = threeCamera;

//         const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
//         renderer.setPixelRatio(window.devicePixelRatio);
//         container.appendChild(renderer.domElement);
//         rendererRef.current = renderer;

//         const controls = new OrbitControls(threeCamera, renderer.domElement);
//         controls.enableDamping = true;
//         controls.enableRotate  = rotateEnabled;
//         controlsRef.current    = controls;

//         controls.addEventListener("change", () => {
//             if (!syncingRef.current && onViewChange) onViewChange();
//         });

//         const splat = new SplatMesh({ url: `/v1/webapi/layers/file/${plyurl}` });
//         splat.rotation.x = Math.PI;
//         splat.rotation.y = Math.PI;
//         scene.add(splat);

//         initialViewRef.current = {
//             position: threeCamera.position.clone(),
//             target:   controls.target.clone(),
//         };

//         splat.onLoad = () => {
//             const box    = new THREE.Box3().setFromObject(splat);
//             const center = box.getCenter(new THREE.Vector3());
//             const size   = box.getSize(new THREE.Vector3()).length();
//             threeCamera.position.copy(center);
//             threeCamera.position.z += size * 1.2;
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
//             renderer.render(scene, threeCamera);
//         };
//         animate();

//         return () => {
//             cancelAnimationFrame(animId);
//             ro.disconnect();
//             renderer.domElement.removeEventListener("click", handleCanvasClick);
//             controls.dispose();
//             renderer.dispose();
//             if (container.contains(renderer.domElement))
//                 container.removeChild(renderer.domElement);
//         };
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, [plyurl]);

//     useEffect(() => {
//         if (controlsRef.current) controlsRef.current.enableRotate = rotateEnabled;
//     }, [rotateEnabled]);

//     // ── Popup ──────────────────────────────────────────────────────────────────
//     const renderPopup = () => {
//         if (!selectedCamera) return null;

//         const { imgName, detections, missionId: mid } = selectedCamera;
//         const imgUrl = `/v1/webapi/missions/image/${mid}/${imgName}`;

//         const bestByClass = {};
//         detections.forEach(d => {
//             if (!bestByClass[d.class] || d.confidence > bestByClass[d.class].confidence)
//                 bestByClass[d.class] = d;
//         });
//         const summaryList = Object.values(bestByClass).sort((a, b) => b.confidence - a.confidence);

//         return (
//             <div style={{
//                 position:     "fixed",
//                 left:         Math.min(popupPos.x + 12, window.innerWidth  - 340),
//                 top:          Math.min(popupPos.y + 12, window.innerHeight - 460),
//                 width:        320,
//                 zIndex:       9999,
//                 background:   "rgba(12,18,28,0.97)",
//                 border:       "1px solid rgba(0,229,255,0.4)",
//                 borderRadius: 12,
//                 boxShadow:    "0 8px 32px rgba(0,0,0,0.7)",
//                 color:        "#e0f7fa",
//                 fontFamily:   "system-ui, sans-serif",
//                 overflow:     "hidden",
//             }}>
//                 {/* Thumbnail */}
//                 <div style={{ position: "relative" }}>
//                     <img
//                         src={imgUrl}
//                         alt={imgName}
//                         style={{ width: "100%", maxHeight: 180, objectFit: "cover", display: "block" }}
//                         onError={e => { e.target.style.display = "none"; }}
//                     />
//                     <button
//                         onClick={() => setSelectedCamera(null)}
//                         style={{
//                             position: "absolute", top: 8, right: 8,
//                             background: "rgba(0,0,0,0.6)",
//                             border: "1px solid rgba(255,255,255,0.3)",
//                             borderRadius: "50%", width: 26, height: 26,
//                             cursor: "pointer", color: "#fff",
//                             display: "flex", alignItems: "center", justifyContent: "center",
//                             fontSize: 14, lineHeight: 1,
//                         }}
//                     >✕</button>
//                 </div>

//                 {/* Header */}
//                 <div style={{ padding: "10px 14px 4px" }}>
//                     <div style={{ fontSize: 11, color: "#00e5ff", textTransform: "uppercase", letterSpacing: 1 }}>
//                         Camera Frame
//                     </div>
//                     <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2, color: "#ffffff" }}>
//                         {imgName}
//                     </div>
//                 </div>

//                 {/* Detections */}
//                 <div style={{ padding: "6px 14px 12px" }}>
//                     <div style={{ fontSize: 11, color: "#90caf9", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.8 }}>
//                         Detections ({detections.length})
//                     </div>
//                     <div style={{ maxHeight: 200, overflowY: "auto" }}>
//                         {summaryList.map((d, i) => (
//                             <div key={i} style={{
//                                 display: "flex", justifyContent: "space-between", alignItems: "center",
//                                 padding: "4px 8px", marginBottom: 4,
//                                 background: "rgba(0,229,255,0.07)",
//                                 borderRadius: 6, border: "1px solid rgba(0,229,255,0.15)",
//                             }}>
//                                 <span style={{ fontSize: 12, fontWeight: 500, textTransform: "capitalize" }}>
//                                     {d.class}
//                                 </span>
//                                 <span style={{
//                                     fontSize: 11, fontWeight: 700,
//                                     color: d.confidence > 0.7 ? "#69f0ae" : d.confidence > 0.4 ? "#fff176" : "#ff8a65",
//                                     background: "rgba(0,0,0,0.4)", padding: "2px 7px", borderRadius: 10,
//                                 }}>
//                                     {(d.confidence * 100).toFixed(1)}%
//                                 </span>
//                             </div>
//                         ))}
//                     </div>
//                 </div>
//             </div>
//         );
//     };

//     // ── Button style helper ────────────────────────────────────────────────────
//     const btnStyle = {
//         width:          32,
//         height:         32,
//         background:     "rgba(255,255,255,0.92)",
//         border:         "1px solid #dee2e6",
//         borderRadius:   6,
//         cursor:         "pointer",
//         display:        "flex",
//         alignItems:     "center",
//         justifyContent: "center",
//         color:          "#333",
//         boxShadow:      "0 1px 4px rgba(0,0,0,0.15)",
//         fontSize:       18,
//         fontWeight:     "bold",
//         lineHeight:     1,
//         padding:        0,
//     };

//     // ── Render ─────────────────────────────────────────────────────────────────
//     return (
//         <div
//             ref={wrapperRef}
//             style={{
//                 width:    "100%",
//                 height:   isFullView ? "100vh" : height,
//                 position: "relative",
//                 overflow: "hidden",
//                 background: "#111",
//             }}
//         >
//             {/* Three.js canvas */}
//             <div ref={containerRef} style={{ width: "100%", height: "100%" }} />

//             {/* ── Zoom controls (top-left) ───────────────────────────────────── */}
//             <div style={{
//                 position: "absolute", top: 12, left: 12,
//                 display: "flex", flexDirection: "column", gap: 6,
//                 zIndex: 10,
//             }}>
//                 <button
//                     style={btnStyle}
//                     title="Zoom in"
//                     onClick={() => {
//                         const cam  = cameraRef.current;
//                         const ctrl = controlsRef.current;
//                         if (!cam || !ctrl) return;
//                         const dir = new THREE.Vector3().subVectors(ctrl.target, cam.position).normalize();
//                         cam.position.addScaledVector(dir, 0.3);
//                         ctrl.update();
//                     }}
//                 >+</button>
//                 <button
//                     style={btnStyle}
//                     title="Zoom out"
//                     onClick={() => {
//                         const cam  = cameraRef.current;
//                         const ctrl = controlsRef.current;
//                         if (!cam || !ctrl) return;
//                         const dir = new THREE.Vector3().subVectors(ctrl.target, cam.position).normalize();
//                         cam.position.addScaledVector(dir, -0.3);
//                         ctrl.update();
//                     }}
//                 >−</button>

//                 {/* Fullscreen toggle button */}
//                 <button
//                     style={btnStyle}
//                     title={isFS ? "Exit fullscreen" : "Enter fullscreen"}
//                     onClick={toggleFullscreen}
//                 >
//                     {isFS ? <IconCompress /> : <IconExpand />}
//                 </button>
//             </div>

//             {/* Popup */}
//             {renderPopup()}
//         </div>
//     );
// });

// PlyView.displayName = "PlyView";
// export default PlyView;

//============================================good fixed
// import {
//     useEffect,
//     forwardRef,
//     useImperativeHandle,
//     useRef,
//     useState,
//     useCallback,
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
// const FRUSTUM_BORDER_COLOR = 0xffffff;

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

//     const [cameraData,     setCameraData]     = useState([]);
//     const [missionFiles,   setMissionFiles]   = useState([]);
//     const [selectedCamera, setSelectedCamera] = useState(null);
//     // Added wrapper bounds to state so the popup knows its limits
//     const [popupPos,       setPopupPos]       = useState({ x: 0, y: 0, maxX: 0, maxY: 0 });
//     const [isFS,           setIsFS]           = useState(false);
//     const [showCameras,    setShowCameras]    = useState(false);

//     const missionId = plyurl?.split("/").pop()?.replace(/\.ply$/i, "") ?? "";

//     // ── Data Fetching ────────────────────────────────────────────────────────

//     useEffect(() => {
//         if (!missionId) return;
//         fetch(`/v1/webapi/missions/cameras/${missionId}`)
//             .then(r => r.json())
//             .then(data => { if (data.status) setCameraData(data.cameras); });
        
//         fetch(`/v1/webapi/missions/details/${missionId}`)
//             .then(r => r.json())
//             .then(data => { if (data.status) setMissionFiles(data.result.missionFiles ?? []); });
//     }, [missionId]);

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
//             el.requestFullscreen().catch(err => console.error(err));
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
//             if (!mFile || !mFile.detections?.length) return;

//             const worldPos = gsToWorld(new THREE.Vector3(...cam.position));
//             const worldRot = buildWorldRotMatrix(cam.rotation);
//             const forward  = new THREE.Vector3().setFromMatrixColumn(worldRot, 2).normalize();
//             const right    = new THREE.Vector3().setFromMatrixColumn(worldRot, 0).normalize();
//             const up       = new THREE.Vector3().setFromMatrixColumn(worldRot, 1).normalize();

//             const planeH = 0.28;
//             const planeW = planeH * (cam.width / cam.height);
//             const planeCenter = worldPos.clone().add(forward.multiplyScalar(0.45));

//             const texture = textureLoader.load(`/v1/webapi/missions/image/${missionId}/${cam.img_name}`);
//             texture.colorSpace = THREE.SRGBColorSpace;
//             texture.flipY = false;

//             const plane = new THREE.Mesh(
//                 new THREE.PlaneGeometry(planeW, planeH),
//                 new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
//             );
//             plane.position.copy(planeCenter);
//             plane.setRotationFromMatrix(worldRot);
//             plane.userData = { imgName: cam.img_name, detections: mFile.detections, missionId };

//             scene.add(plane);
//             frustumObjsRef.current.push(plane);
//             planeMeshesRef.current.push(plane);

//             const lineMat = new THREE.LineBasicMaterial({ color: FRUSTUM_LINE_COLOR });
//             const corners = [
//                 planeCenter.clone().add(right.clone().multiplyScalar(planeW/2)).add(up.clone().multiplyScalar(planeH/2)),
//                 planeCenter.clone().add(right.clone().multiplyScalar(-planeW/2)).add(up.clone().multiplyScalar(planeH/2)),
//                 planeCenter.clone().add(right.clone().multiplyScalar(-planeW/2)).add(up.clone().multiplyScalar(-planeH/2)),
//                 planeCenter.clone().add(right.clone().multiplyScalar(planeW/2)).add(up.clone().multiplyScalar(-planeH/2))
//             ];

//             corners.forEach(c => {
//                 const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([worldPos, c]), lineMat);
//                 scene.add(l);
//                 frustumObjsRef.current.push(l);
//             });

//             const dot = new THREE.Mesh(new THREE.SphereGeometry(0.015), new THREE.MeshBasicMaterial({ color: FRUSTUM_LINE_COLOR }));
//             dot.position.copy(worldPos);
//             scene.add(dot);
//             frustumObjsRef.current.push(dot);
//         });
//     }, [cameraData, missionFiles, missionId, showCameras]);

//     useEffect(() => { buildFrustums(); }, [buildFrustums]);

//     // ── Interaction ──────────────────────────────────────────────────────────

//     const handleCanvasClick = useCallback((e) => {
//         if (!rendererRef.current || !cameraRef.current || !wrapperRef.current) return;
        
//         // 1. Get the boundaries of the 3D Canvas
//         const rect = rendererRef.current.domElement.getBoundingClientRect();
        
//         // 2. Get the boundaries of our main Wrapper (used for local positioning)
//         const wrapperRect = wrapperRef.current.getBoundingClientRect();
        
//         // 3. Calculate Normalized Device Coordinates for Raycasting
//         const mouse = new THREE.Vector2(
//             ((e.clientX - rect.left) / rect.width) * 2 - 1, 
//             -((e.clientY - rect.top) / rect.height) * 2 + 1
//         );
        
//         const raycaster = new THREE.Raycaster();
//         raycaster.setFromCamera(mouse, cameraRef.current);
//         const hits = raycaster.intersectObjects(planeMeshesRef.current);
        
//         if (hits.length > 0) {
//             setSelectedCamera(hits[0].object.userData);
            
//             // 4. Calculate mouse position strictly relative to the wrapper
//             const localX = e.clientX - wrapperRect.left;
//             const localY = e.clientY - wrapperRect.top;
            
//             setPopupPos({ 
//                 x: localX, 
//                 y: localY,
//                 maxX: wrapperRect.width,
//                 maxY: wrapperRect.height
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
//         renderer.domElement.style.width = "100%";
//         renderer.domElement.style.height = "100%";
//         container.appendChild(renderer.domElement);
//         rendererRef.current = renderer;

//         const controls = new OrbitControls(camera, renderer.domElement);
//         controls.enableDamping = true;
//         controlsRef.current = controls;

//         const splat = new SplatMesh({ url: `/v1/webapi/layers/file/${plyurl}` });
//         splat.rotation.set(Math.PI, Math.PI, 0);
//         scene.add(splat);

//         splat.onLoad = () => {
//             const box = new THREE.Box3().setFromObject(splat);
//             const center = box.getCenter(new THREE.Vector3());
//             camera.position.copy(center).add(new THREE.Vector3(0, 0, box.getSize(new THREE.Vector3()).length()));
//             controls.target.copy(center);
//             controls.update();
//             resizeRenderer();
//         };

//         renderer.domElement.addEventListener("click", handleCanvasClick);

//         const ro = new ResizeObserver(() => {
//             requestAnimationFrame(resizeRenderer);
//         });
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
//         width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center",
//         borderRadius: 8, cursor: "pointer", border: "1px solid rgba(255,255,255,0.2)",
//         transition: "all 0.2s", zIndex: 10
//     };

//     return (
//         <div 
//             ref={wrapperRef} 
//             style={{ 
//                 width: "100%", 
//                 height: isFullView ? "100vh" : height, 
//                 position: "relative", 
//                 overflow: "hidden", 
//                 background: "#000" 
//             }}
//         >
//             <div 
//                 ref={containerRef} 
//                 style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }} 
//             />

//             {/* Top Right Badge */}
//             {showCameras && (
//                 <div style={{
//                     position: "absolute", top: 16, right: 16, background: "rgba(0,0,0,0.8)",
//                     color: "white", padding: "6px 14px", borderRadius: 20, fontSize: 13,
//                     display: "flex", alignItems: "center", gap: 8, border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(8px)", zIndex: 10
//                 }}>
//                     <IconCamera /> <strong>{missionFiles.length} cameras</strong>
//                 </div>
//             )}

//             {/* Left Control Panel */}
//             <div style={{ position: "absolute", top: 16, left: 16, display: "flex", flexDirection: "column", gap: 10, zIndex: 10 }}>
//                 <div style={{ display: "flex", flexDirection: "column", background: "white", borderRadius: 8, overflow: "hidden" }}>
//                     <button style={{ ...btnStyle, border: "none", color: "#333" }} onClick={() => { cameraRef.current.position.multiplyScalar(0.9); controlsRef.current.update(); }}>+</button>
//                     <button style={{ ...btnStyle, border: "none", borderTop: "1px solid #eee", color: "#333" }} onClick={() => { cameraRef.current.position.multiplyScalar(1.1); controlsRef.current.update(); }}>−</button>
//                 </div>
                
//                 <button style={{ ...btnStyle, background: "white", color: "#333" }} onClick={toggleFullscreen}>
//                     {isFS ? <IconCompress /> : <IconExpand />}
//                 </button>

//                 <button 
//                     style={{ ...btnStyle, background: showCameras ? "#f57c00" : "white", color: showCameras ? "white" : "#333", border: "none" }}
//                     onClick={() => { setShowCameras(!showCameras); setSelectedCamera(null); }}
//                 >
//                     <IconCamera />
//                 </button>
//             </div>

//             {/* Detection Popup */}
//             {selectedCamera && (
//                 <div style={{
//                     position: "absolute",
//                     // Constrain the popup purely within the local dimensions of the wrapper
//                     left: Math.min(popupPos.x + 15, popupPos.maxX - 340), 
//                     top: Math.min(popupPos.y, popupPos.maxY - 450),
//                     width: 320, background: "#0c121c", borderRadius: 12, border: "1px solid #00e5ff66", color: "white", overflow: "hidden", boxShadow: "0 10px 30px rgba(0,0,0,0.5)", zIndex: 9999
//                 }}>
//                     <img src={`/v1/webapi/missions/image/${selectedCamera.missionId}/${selectedCamera.imgName}`} style={{ width: "100%", display: "block" }} />
//                     <div style={{ padding: 16 }}>
//                         <div style={{ fontSize: 11, color: "#00e5ff", letterSpacing: 1 }}>CAMERA FRAME</div>
//                         <div style={{ fontSize: 15, fontWeight: "bold", margin: "4px 0" }}>{selectedCamera.imgName}</div>
//                         <div style={{ fontSize: 11, color: "#90caf9", marginTop: 12, marginBottom: 8 }}>DETECTIONS ({selectedCamera.detections.length})</div>
//                         {selectedCamera.detections.slice(0, 4).map((d, i) => (
//                             <div key={i} style={{ display: "flex", justifyContent: "space-between", background: "rgba(0,229,255,0.1)", padding: "6px 10px", borderRadius: 6, marginBottom: 4 }}>
//                                 <span style={{ textTransform: "capitalize" }}>{d.class}</span>
//                                 <span style={{ fontWeight: "bold", color: "#69f0ae" }}>{(d.confidence * 100).toFixed(1)}%</span>
//                             </div>
//                         ))}
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// });

// PlyView.displayName = "PlyView";
// export default PlyView;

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

            {/* Top Right Camera Badge */}
            {showCameras && (
                <div style={{
                    position: "absolute", top: 16, right: 16, background: "rgba(0,0,0,0.8)",
                    color: "white", padding: "6px 14px", borderRadius: 20, fontSize: 13,
                    display: "flex", alignItems: "center", gap: 8, border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(8px)", zIndex: 10
                }}>
                    <IconCamera /> <strong>{missionFiles.length} cameras</strong>
                </div>
            )}

            {/* Controls */}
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

            {/* Detection Popup - NOW UPDATED TO SHOW ALL DETECTIONS */}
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

                        {/* Scrollable container for ALL detections with reduced font sizes */}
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