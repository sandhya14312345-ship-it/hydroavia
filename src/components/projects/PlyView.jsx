// import {
//     useEffect, forwardRef, useImperativeHandle,
//     useRef, useState, useCallback, useMemo,
// } from "react";
// import * as THREE from "three";
// import { SplatMesh } from "@sparkjsdev/spark";
// import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

// // ─────────────────────────────────────────────────────────────────────────────
// // Constants
// // ─────────────────────────────────────────────────────────────────────────────
// const SPLAT_MAT = new THREE.Matrix4().set(-1,0,0,0, 0,-1,0,0, 0,0,1,0, 0,0,0,1);

// /**
//  * Convert a COLMAP-space position into Three.js world space.
//  * This MUST be applied any time we move the camera to a COLMAP coordinate,
//  * because the SplatMesh is rendered with splat.rotation.set(Math.PI, Math.PI, 0)
//  * which matches SPLAT_MAT (flip X and Y).
//  */
// const gsToWorld = v => v.clone().applyMatrix4(SPLAT_MAT);

// const buildWorldRot = R => SPLAT_MAT.clone().multiply(
//     new THREE.Matrix4().set(
//         R[0][0],R[0][1],R[0][2],0,
//         R[1][0],R[1][1],R[1][2],0,
//         R[2][0],R[2][1],R[2][2],0,
//         0,0,0,1
//     )
// );
// const ORANGE = 0xf57c00;

// // ─────────────────────────────────────────────────────────────────────────────
// // Camera fly-to animation — THIRD-PERSON PERSPECTIVE
// //
// // BUG FIX: The previous version used a hardcoded world-space offset (0, 0.5, 1.5)
// // which lands in the wrong place when the scene is rotated.
// //
// // FIX: We preserve the current camera's azimuth/elevation angle relative to the
// // scene, pull back a fixed distance from the target, and add a slight upward tilt.
// // This gives a consistent third-person orbit view regardless of scene orientation.
// // ─────────────────────────────────────────────────────────────────────────────
// function flyTo(camera, controls, targetWorldPos, duration = 1100) {
//     const startPos    = camera.position.clone();
//     const startTarget = controls.target.clone();
//     const endTarget   = targetWorldPos.clone();

//     // Compute pull-back direction: keep current camera azimuth but normalise distance.
//     // This means the camera orbits to look at the new object from the same "side"
//     // it was already looking from — natural third-person feel.
//     const currentOffset = camera.position.clone().sub(controls.target);
//     const pullDist      = Math.max(currentOffset.length() * 0.6, 1.8); // min 1.8 units back

//     // Normalise the current offset direction, then scale to pull-back distance.
//     // Add a fixed world-up component so we always view from slightly above.
//     const pullDir = currentOffset.clone().normalize();
//     const worldUp = new THREE.Vector3(0, 1, 0);
//     const endPos  = endTarget.clone()
//         .addScaledVector(pullDir,  pullDist)
//         .addScaledVector(worldUp,  0.4);   // slight elevation above object

//     const startTime = performance.now();

//     function tick() {
//         const t = Math.min((performance.now() - startTime) / duration, 1);
//         // ease-in-out cubic
//         const e = t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;

//         camera.position.lerpVectors(startPos,    endPos,    e);
//         controls.target.lerpVectors(startTarget, endTarget, e);
//         controls.update();

//         if (t < 1) requestAnimationFrame(tick);
//     }
//     tick();
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Helpers
// // ─────────────────────────────────────────────────────────────────────────────
// function deduplicateByClass(dets = []) {
//     const best = new Map();
//     for (const d of dets) {
//         const ex = best.get(d.class);
//         if (!ex || d.confidence > ex.confidence) best.set(d.class, d);
//     }
//     return Array.from(best.values()).sort((a, b) => b.confidence - a.confidence);
// }

// function confColor(c) {
//     return c >= 0.8 ? "#16a34a" : c >= 0.5 ? "#d97706" : "#dc2626";
// }

// const CAT_COLORS = {
//     person:"#3b82f6", dog:"#3b82f6", cat:"#3b82f6", horse:"#3b82f6", bird:"#3b82f6",
//     chair:"#f97316", "dining table":"#f97316", couch:"#f97316", bed:"#f97316",
//     tv:"#8b5cf6", keyboard:"#8b5cf6", mouse:"#8b5cf6", remote:"#8b5cf6",
//     car:"#10b981", motorcycle:"#10b981", airplane:"#10b981",
//     book:"#22c55e", kite:"#c026d3", banana:"#f59e0b",
// };
// const CAT_DEFAULT = "#f57c00";
// function catDot(cls) { return CAT_COLORS[cls?.toLowerCase()] ?? CAT_DEFAULT; }

// // ─────────────────────────────────────────────────────────────────────────────
// // Icons
// // ─────────────────────────────────────────────────────────────────────────────
// const IcoExpand   = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>;
// const IcoCompress = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="10" y1="14" x2="3" y2="21"/><line x1="21" y1="3" x2="14" y2="10"/></svg>;
// const IcoCam      = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>;
// const IcoNote     = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>;

// // ─────────────────────────────────────────────────────────────────────────────
// // CameraPopup
// // ─────────────────────────────────────────────────────────────────────────────
// function CameraPopup({ sel, pos, missionFiles, onClose }) {
//     const dets = useMemo(() => deduplicateByClass(sel.detections), [sel.detections]);
//     const seenCounts = useMemo(() => {
//         const c = {};
//         for (const d of dets)
//             c[d.class] = missionFiles.filter(f => (f.detections||[]).some(x => x.class===d.class)).length;
//         return c;
//     }, [dets, missionFiles]);

//     return (
//         <div style={{
//             position:"absolute",
//             left: Math.min(pos.x+15, pos.maxX-340),
//             top:  Math.min(pos.y,    pos.maxY-460),
//             width:320, background:"#0c121c", borderRadius:12,
//             border:"1px solid #f57c0055", color:"white",
//             overflow:"hidden", boxShadow:"0 10px 30px rgba(0,0,0,0.6)", zIndex:9999,
//         }}>
//             <button onClick={onClose} style={{
//                 position:"absolute", top:8, right:8,
//                 background:"rgba(0,0,0,0.6)", color:"white",
//                 border:"none", borderRadius:"50%",
//                 width:22, height:22, cursor:"pointer", fontSize:12, zIndex:10,
//             }}>✕</button>
//             <img src={`/v1/webapi/missions/image/${sel.missionId}/${sel.imgName}`}
//                 style={{ width:"100%", display:"block" }} alt={sel.imgName}/>
//             <div style={{ padding:"12px 16px 16px" }}>
//                 <div style={{ fontSize:9, color:"#f57c00", letterSpacing:1.2, fontWeight:600 }}>
//                     CAMERA FRAME</div>
//                 <div style={{ fontSize:13, fontWeight:"bold", margin:"2px 0 10px" }}>
//                     {sel.imgName}</div>
//                 <div style={{ fontSize:9, color:"#90caf9", marginBottom:8,
//                     display:"flex", justifyContent:"space-between", alignItems:"center" }}>
//                     <span>UNIQUE OBJECTS ({dets.length})</span>
//                     <span style={{
//                         background:"rgba(245,124,0,0.12)", color:"#f57c00",
//                         fontSize:9, padding:"2px 7px", borderRadius:20,
//                         border:"1px solid rgba(245,124,0,0.3)",
//                     }}>REPRESENTATIVE FRAME</span>
//                 </div>
//                 <div style={{ maxHeight:200, overflowY:"auto" }}>
//                     {dets.map((d, i) => (
//                         <div key={i} style={{
//                             display:"flex", justifyContent:"space-between", alignItems:"center",
//                             background:"rgba(245,124,0,0.06)", padding:"6px 10px",
//                             borderRadius:6, marginBottom:4,
//                             border:"1px solid rgba(245,124,0,0.12)",
//                         }}>
//                             <div>
//                                 <div style={{ textTransform:"capitalize", fontSize:11,
//                                     color:"#e0f2f1", fontWeight:600 }}>{d.class}</div>
//                                 <div style={{ fontSize:9, color:"#546e7a" }}>
//                                     {seenCounts[d.class]||1} frame{seenCounts[d.class]!==1?"s":""}
//                                 </div>
//                             </div>
//                             <span style={{ fontWeight:"bold", color:confColor(d.confidence), fontSize:11 }}>
//                                 {(d.confidence*100).toFixed(1)}%
//                             </span>
//                         </div>
//                     ))}
//                 </div>
//             </div>
//         </div>
//     );
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Field Note popup
// // ─────────────────────────────────────────────────────────────────────────────
// function FieldNotePopup({ obj, pos, missionId, onClose, onFlyTo }) {
//     const f = n => typeof n === "number" ? n.toFixed(2) : "—";
//     const p = obj.estimatedPosition;
//     const c = catDot(obj.class);

//     return (
//         <div style={{
//             position:"absolute",
//             left: Math.min(pos.x+15, pos.maxX-300),
//             top:  Math.min(pos.y,    pos.maxY-360),
//             width:280, background:"#0f172a",
//             borderRadius:12, border:`1px solid ${c}44`,
//             color:"white", overflow:"hidden",
//             boxShadow:`0 8px 24px rgba(0,0,0,0.6), 0 0 0 1px ${c}22`,
//             zIndex:9999,
//         }}>
//             {/* Header bar */}
//             <div style={{
//                 background:`${c}18`, borderBottom:`1px solid ${c}33`,
//                 padding:"10px 14px", display:"flex",
//                 justifyContent:"space-between", alignItems:"center",
//             }}>
//                 <div style={{ display:"flex", alignItems:"center", gap:8 }}>
//                     <div style={{ width:10, height:10, borderRadius:"50%", background:c }}/>
//                     <span style={{ fontSize:9, fontWeight:700, color:c, letterSpacing:1.1 }}>
//                         FIELD NOTE · {obj.id?.toUpperCase()}
//                     </span>
//                 </div>
//                 <button onClick={onClose} style={{
//                     background:"none", border:"none", color:"#64748b",
//                     cursor:"pointer", fontSize:14, lineHeight:1,
//                 }}>✕</button>
//             </div>

//             {/* Representative image */}
//             <img
//                 src={`/v1/webapi/missions/image/${missionId}/${obj.representativeFrame}`}
//                 style={{ width:"100%", display:"block", maxHeight:130, objectFit:"cover" }}
//                 alt={obj.representativeFrame}
//             />

//             <div style={{ padding:"12px 14px" }}>
//                 {/* Class + confidence */}
//                 <div style={{ display:"flex", justifyContent:"space-between",
//                     alignItems:"center", marginBottom:8 }}>
//                     <span style={{
//                         textTransform:"capitalize", fontSize:15,
//                         fontWeight:700, color:"#f1f5f9",
//                     }}>{obj.class}</span>
//                     <span style={{
//                         background:`${confColor(obj.confidence)}18`,
//                         color:confColor(obj.confidence),
//                         border:`1px solid ${confColor(obj.confidence)}44`,
//                         borderRadius:20, padding:"2px 10px",
//                         fontSize:11, fontWeight:700,
//                     }}>{(obj.confidence*100).toFixed(1)}%</span>
//                 </div>

//                 {/* 3D position */}
//                 {p && (
//                     <div style={{
//                         background:"rgba(255,255,255,0.04)",
//                         borderRadius:8, padding:"8px 10px", marginBottom:8,
//                     }}>
//                         <div style={{ fontSize:9, color:"#475569",
//                             fontWeight:700, letterSpacing:1, marginBottom:4 }}>
//                             3D POSITION (COLMAP WORLD SPACE)
//                         </div>
//                         <div style={{
//                             display:"grid", gridTemplateColumns:"1fr 1fr 1fr",
//                             gap:4, fontFamily:"monospace",
//                         }}>
//                             {[["X", p.x], ["Y", p.y], ["Z", p.z]].map(([axis, val]) => (
//                                 <div key={axis} style={{
//                                     background:"rgba(0,0,0,0.3)", borderRadius:6,
//                                     padding:"4px 6px", textAlign:"center",
//                                 }}>
//                                     <div style={{ fontSize:8, color:"#64748b" }}>{axis}</div>
//                                     <div style={{ fontSize:11, color:"#cbd5e1",
//                                         fontWeight:600 }}>{f(val)}</div>
//                                 </div>
//                             ))}
//                         </div>
//                     </div>
//                 )}

//                 {/* Meta */}
//                 <div style={{ display:"flex", justifyContent:"space-between",
//                     fontSize:10, color:"#475569", marginBottom:10 }}>
//                     <span>📷 {obj.representativeFrame}</span>
//                     <span>👁 {obj.seenFromCount} frame{obj.seenFromCount!==1?"s":""}</span>
//                 </div>

//                 {/* Fly-to button */}
//                 {p && (
//                     <button onClick={() => onFlyTo(p)} style={{
//                         width:"100%", background:`${c}22`,
//                         color:c, border:`1px solid ${c}55`,
//                         borderRadius:8, padding:"8px 0",
//                         fontSize:12, fontWeight:700, cursor:"pointer",
//                         display:"flex", alignItems:"center",
//                         justifyContent:"center", gap:6,
//                         transition:"background 0.15s",
//                     }}>
//                         <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
//                             stroke="currentColor" strokeWidth="2">
//                             <circle cx="11" cy="11" r="8"/>
//                             <line x1="21" y1="21" x2="16.65" y2="16.65"/>
//                             <line x1="11" y1="8" x2="11" y2="14"/>
//                             <line x1="8" y1="11" x2="14" y2="11"/>
//                         </svg>
//                         View in 3D Scene
//                     </button>
//                 )}
//             </div>
//         </div>
//     );
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Field Notes sidebar panel
// // ─────────────────────────────────────────────────────────────────────────────
// function FieldNotesSidebar({ spatialObjects, missionId, activeNoteId, onSelect, onClose }) {
//     return (
//         <div style={{
//             position:"absolute", top:16, right:16,
//             width:260, maxHeight:"calc(100% - 32px)",
//             background:"rgba(10,18,28,0.96)",
//             borderRadius:14, border:"1px solid rgba(255,255,255,0.08)",
//             color:"white", overflow:"hidden", zIndex:20,
//             backdropFilter:"blur(16px)",
//             display:"flex", flexDirection:"column",
//             boxShadow:"0 8px 32px rgba(0,0,0,0.5)",
//         }}>
//             {/* Header */}
//             <div style={{
//                 padding:"12px 14px", borderBottom:"1px solid rgba(255,255,255,0.06)",
//                 display:"flex", justifyContent:"space-between", alignItems:"center",
//                 flexShrink:0,
//             }}>
//                 <div>
//                     <div style={{ fontSize:9, color:"#f57c00", letterSpacing:1.2, fontWeight:700 }}>
//                         FIELD NOTES</div>
//                     <div style={{ fontSize:12, fontWeight:700, marginTop:1 }}>
//                         {spatialObjects.length} detected object{spatialObjects.length!==1?"s":""}
//                     </div>
//                 </div>
//                 <button onClick={onClose} style={{
//                     background:"rgba(255,255,255,0.06)", border:"none",
//                     color:"#64748b", borderRadius:"50%",
//                     width:22, height:22, cursor:"pointer", fontSize:11,
//                 }}>✕</button>
//             </div>

//             {/* List */}
//             <div style={{ overflowY:"auto", flex:1, padding:"6px 8px" }}>
//                 {spatialObjects.length === 0 ? (
//                     <div style={{ color:"#475569", fontSize:11,
//                         textAlign:"center", padding:"24px 0" }}>
//                         No detections yet
//                     </div>
//                 ) : (
//                     spatialObjects
//                         .sort((a,b) => b.confidence - a.confidence)
//                         .map(obj => {
//                             const c    = catDot(obj.class);
//                             const p    = obj.estimatedPosition;
//                             const active = obj.id === activeNoteId;
//                             return (
//                                 <div key={obj.id}
//                                     onClick={() => onSelect(obj)}
//                                     style={{
//                                         display:"flex", alignItems:"center", gap:10,
//                                         padding:"8px 8px", borderRadius:9, marginBottom:3,
//                                         cursor:"pointer",
//                                         background: active
//                                             ? `${c}18`
//                                             : "rgba(255,255,255,0.03)",
//                                         border: active
//                                             ? `1px solid ${c}44`
//                                             : "1px solid transparent",
//                                         transition:"all 0.15s",
//                                     }}
//                                 >
//                                     {/* Pin icon */}
//                                     <div style={{
//                                         width:28, height:28, borderRadius:8,
//                                         background:`${c}22`, border:`1px solid ${c}44`,
//                                         display:"flex", alignItems:"center",
//                                         justifyContent:"center", flexShrink:0,
//                                     }}>
//                                         <svg width="14" height="14" viewBox="0 0 24 24"
//                                             fill={c} stroke={c} strokeWidth="1">
//                                             <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
//                                             <circle cx="12" cy="9" r="2.5" fill="white"/>
//                                         </svg>
//                                     </div>

//                                     <div style={{ flex:1, minWidth:0 }}>
//                                         <div style={{
//                                             display:"flex", justifyContent:"space-between",
//                                             alignItems:"center",
//                                         }}>
//                                             <span style={{
//                                                 textTransform:"capitalize",
//                                                 fontSize:12, fontWeight:600, color:"#f1f5f9",
//                                                 overflow:"hidden", textOverflow:"ellipsis",
//                                                 whiteSpace:"nowrap",
//                                             }}>{obj.class}</span>
//                                             <span style={{
//                                                 fontSize:10, fontWeight:700,
//                                                 color:confColor(obj.confidence), flexShrink:0,
//                                             }}>
//                                                 {(obj.confidence*100).toFixed(0)}%
//                                             </span>
//                                         </div>
//                                         {p ? (
//                                             <div style={{ fontSize:9, color:"#475569",
//                                                 fontFamily:"monospace", marginTop:1 }}>
//                                                 {p.x.toFixed(1)}, {p.y.toFixed(1)}, {p.z.toFixed(1)}
//                                             </div>
//                                         ) : (
//                                             <div style={{ fontSize:9, color:"#334155" }}>
//                                                 {obj.representativeFrame}
//                                             </div>
//                                         )}
//                                     </div>
//                                 </div>
//                             );
//                         })
//                 )}
//             </div>

//             <div style={{
//                 padding:"6px 12px 10px",
//                 borderTop:"1px solid rgba(255,255,255,0.05)",
//                 fontSize:9, color:"#334155",
//             }}>
//                 Click a note to inspect · "View in 3D Scene" to navigate
//             </div>
//         </div>
//     );
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Main PlyView
// // ─────────────────────────────────────────────────────────────────────────────
// const PlyView = forwardRef(({ plyurl, onViewChange, height="80vh", isFullView }, ref) => {
//     const containerRef    = useRef(null);
//     const wrapperRef      = useRef(null);
//     const sceneRef        = useRef(null);
//     const cameraRef       = useRef(null);
//     const rendererRef     = useRef(null);
//     const controlsRef     = useRef(null);
//     const syncingRef      = useRef(false);
//     const frustumObjsRef  = useRef([]);
//     const planeMeshesRef  = useRef([]);
//     const fieldPinMeshRef = useRef([]);

//     const [cameraData,     setCameraData]     = useState([]);
//     const [missionFiles,   setMissionFiles]   = useState([]);
//     const [spatialObjects, setSpatialObjects] = useState([]);
//     const [selCam,         setSelCam]         = useState(null);
//     const [selNote,        setSelNote]        = useState(null);
//     const [popupPos,       setPopupPos]       = useState({ x:0, y:0, maxX:0, maxY:0 });
//     const [notePopupPos,   setNotePopupPos]   = useState({ x:0, y:0, maxX:0, maxY:0 });
//     const [isFS,           setIsFS]           = useState(false);
//     const [showCameras,    setShowCameras]    = useState(false);
//     const [showNotes,      setShowNotes]      = useState(false);
//     const [activeNoteId,   setActiveNoteId]   = useState(null);

//     const missionId = plyurl?.split("/").pop()?.replace(/\.ply$/i,"") ?? "";

//     // ── Fetch ────────────────────────────────────────────────────────────────
//     useEffect(() => {
//         if (!missionId) return;
//         fetch(`/v1/webapi/missions/cameras/${missionId}`)
//             .then(r=>r.json()).then(d=>{ if(d.status) setCameraData(d.cameras); });
//         fetch(`/v1/webapi/missions/details/${missionId}`)
//             .then(r=>r.json()).then(d=>{
//                 if(d.status) {
//                     setMissionFiles(d.result.missionFiles ?? []);
//                     setSpatialObjects(d.result.spatialObjects ?? []);
//                 }
//             });
//     }, [missionId]);

//     const repFileNames = useMemo(() => {
//         const s = new Set();
//         for (const f of missionFiles) if ((f.detections||[]).length>0) s.add(f.fileName);
//         return s;
//     }, [missionFiles]);

//     // ── Fullscreen ───────────────────────────────────────────────────────────
//     useEffect(() => {
//         const fn = () => setIsFS(!!document.fullscreenElement);
//         document.addEventListener("fullscreenchange", fn);
//         return () => document.removeEventListener("fullscreenchange", fn);
//     }, []);

//     const toggleFS = useCallback(() => {
//         const el = wrapperRef.current;
//         if (!el) return;
//         if (!document.fullscreenElement) el.requestFullscreen().catch(console.error);
//         else document.exitFullscreen();
//     }, []);

//     const resizeRenderer = useCallback(() => {
//         const c=containerRef.current, cam=cameraRef.current, r=rendererRef.current;
//         if (!c||!cam||!r) return;
//         const w=c.clientWidth, h=c.clientHeight;
//         if (!w||!h) return;
//         cam.aspect=w/h; cam.updateProjectionMatrix(); r.setSize(w,h,false);
//     }, []);

//     // ─────────────────────────────────────────────────────────────────────────
//     // FLY TO — converts COLMAP coords → world space BEFORE animating.
//     //
//     // ROOT CAUSE OF ORIGINAL BUG:
//     //   Field note pins are placed at gsToWorld(COLMAP_pos) in the scene.
//     //   The old handleFlyTo passed raw COLMAP coords directly to flyTo(),
//     //   so the camera flew to an entirely different (un-transformed) location.
//     //
//     // FIX: Always call gsToWorld() here so both the pin and the camera target
//     //   live in the same coordinate space.
//     // ─────────────────────────────────────────────────────────────────────────
//     const handleFlyTo = useCallback((colmapPos) => {
//         if (!cameraRef.current || !controlsRef.current) return;
//         // Convert COLMAP space → Three.js world space (same transform used for pins)
//         const worldPos = gsToWorld(new THREE.Vector3(colmapPos.x, colmapPos.y, colmapPos.z));
//         flyTo(cameraRef.current, controlsRef.current, worldPos);
//     }, []);

//     // ─────────────────────────────────────────────────────────────────────────
//     // Expose public API to parent (MissionDashboard)
//     //
//     // BUG FIX: The original code only exposed `forceResize` and `syncingRef`.
//     // MissionDashboard called `plyRef.current.flyToObject(...)` which silently
//     // did nothing because the method didn't exist.
//     //
//     // FIX: Expose `flyToObject` so the dashboard can trigger fly-to externally.
//     // ─────────────────────────────────────────────────────────────────────────
//     useImperativeHandle(ref, () => ({
//         forceResize:  resizeRenderer,
//         syncingRef,
//         /** Called from MissionDashboard when a FieldNoteCard is clicked */
//         flyToObject: (colmapPos) => {
//             if (!colmapPos || !cameraRef.current || !controlsRef.current) return;
//             const worldPos = gsToWorld(new THREE.Vector3(colmapPos.x, colmapPos.y, colmapPos.z));
//             flyTo(cameraRef.current, controlsRef.current, worldPos);
//         },
//     }), [resizeRenderer]);

//     // ── Build orange frustums ────────────────────────────────────────────────
//     const buildFrustums = useCallback(() => {
//         const scene = sceneRef.current;
//         if (!scene) return;
//         frustumObjsRef.current.forEach(o=>scene.remove(o));
//         frustumObjsRef.current = [];
//         planeMeshesRef.current = [];
//         if (!showCameras || !cameraData.length) return;

//         const tl      = new THREE.TextureLoader();
//         const lineMat = new THREE.LineBasicMaterial({ color:ORANGE });
//         const dotMat  = new THREE.MeshBasicMaterial({ color:ORANGE });

//         cameraData.forEach(cam => {
//             if (!repFileNames.has(cam.img_name)) return;
//             const mFile = missionFiles.find(f=>f.fileName===cam.img_name);
//             if (!mFile) return;

//             const worldPos   = gsToWorld(new THREE.Vector3(...cam.position));
//             const worldRot   = buildWorldRot(cam.rotation);
//             const forward    = new THREE.Vector3().setFromMatrixColumn(worldRot,2).normalize();
//             const right      = new THREE.Vector3().setFromMatrixColumn(worldRot,0).normalize();
//             const up         = new THREE.Vector3().setFromMatrixColumn(worldRot,1).normalize();
//             const planeH     = 0.28;
//             const planeW     = planeH*(cam.width/cam.height);
//             const planeCenter = worldPos.clone().add(forward.multiplyScalar(0.45));

//             const tex = tl.load(`/v1/webapi/missions/image/${missionId}/${cam.img_name}`);
//             tex.colorSpace=THREE.SRGBColorSpace; tex.flipY=false;

//             const plane = new THREE.Mesh(
//                 new THREE.PlaneGeometry(planeW,planeH),
//                 new THREE.MeshBasicMaterial({ map:tex, side:THREE.DoubleSide,
//                     transparent:true, opacity:0.9 })
//             );
//             plane.position.copy(planeCenter);
//             plane.setRotationFromMatrix(worldRot);
//             plane.userData = {
//                 imgName:cam.img_name,
//                 detections:deduplicateByClass(mFile.detections||[]),
//                 missionId,
//             };
//             scene.add(plane);
//             frustumObjsRef.current.push(plane);
//             planeMeshesRef.current.push(plane);

//             [
//                 planeCenter.clone().add(right.clone().multiplyScalar( planeW/2)).add(up.clone().multiplyScalar( planeH/2)),
//                 planeCenter.clone().add(right.clone().multiplyScalar(-planeW/2)).add(up.clone().multiplyScalar( planeH/2)),
//                 planeCenter.clone().add(right.clone().multiplyScalar(-planeW/2)).add(up.clone().multiplyScalar(-planeH/2)),
//                 planeCenter.clone().add(right.clone().multiplyScalar( planeW/2)).add(up.clone().multiplyScalar(-planeH/2)),
//             ].forEach(c=>{
//                 const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([worldPos,c]),lineMat);
//                 scene.add(l); frustumObjsRef.current.push(l);
//             });

//             const dot=new THREE.Mesh(new THREE.SphereGeometry(0.022),dotMat);
//             dot.position.copy(worldPos); scene.add(dot); frustumObjsRef.current.push(dot);
//         });
//     }, [cameraData, missionFiles, missionId, showCameras, repFileNames]);

//     // ── Build Field Note 3D pins ─────────────────────────────────────────────
//     const buildFieldPins = useCallback(() => {
//         const scene = sceneRef.current;
//         if (!scene) return;
//         fieldPinMeshRef.current.forEach(o=>scene.remove(o));
//         fieldPinMeshRef.current = [];
//         if (!showNotes) return;

//         spatialObjects.forEach(obj => {
//             const p = obj.estimatedPosition;
//             if (!p) return;

//             const col = new THREE.Color(catDot(obj.class));

//             const stemGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.4, 8);
//             const stemMat = new THREE.MeshBasicMaterial({ color:col });
//             const stem    = new THREE.Mesh(stemGeo, stemMat);

//             const headGeo = new THREE.SphereGeometry(0.055, 12, 12);
//             const headMat = new THREE.MeshBasicMaterial({ color:col });
//             const head    = new THREE.Mesh(headGeo, headMat);

//             const ringGeo = new THREE.RingGeometry(0.07, 0.10, 24);
//             const ringMat = new THREE.MeshBasicMaterial({
//                 color:col, side:THREE.DoubleSide, transparent:true, opacity:0.35
//             });
//             const ring = new THREE.Mesh(ringGeo, ringMat);
//             ring.rotation.x = -Math.PI/2;

//             const group = new THREE.Group();
//             stem.position.set(0, 0.2, 0);
//             head.position.set(0, 0.43, 0);
//             group.add(stem, head, ring);

//             // ── FIX: pins and fly-to must use the same coordinate transform ──
//             const worldPos = gsToWorld(new THREE.Vector3(p.x, p.y, p.z));
//             group.position.copy(worldPos);
//             group.userData = { isFieldNote:true, objData:obj };

//             scene.add(group);
//             fieldPinMeshRef.current.push(group);
//         });
//     }, [spatialObjects, showNotes]);

//     useEffect(() => { buildFrustums(); }, [buildFrustums]);
//     useEffect(() => { buildFieldPins(); }, [buildFieldPins]);

//     // ── Click handler ────────────────────────────────────────────────────────
//     const handleClick = useCallback((e) => {
//         if (!rendererRef.current||!cameraRef.current||!wrapperRef.current) return;
//         const rect = rendererRef.current.domElement.getBoundingClientRect();
//         const wr   = wrapperRef.current.getBoundingClientRect();
//         const mouse = new THREE.Vector2(
//             ((e.clientX-rect.left)/rect.width)*2-1,
//             -((e.clientY-rect.top)/rect.height)*2+1
//         );
//         const ray = new THREE.Raycaster();
//         ray.setFromCamera(mouse, cameraRef.current);

//         // Check field note pins first
//         const pinMeshes = [];
//         fieldPinMeshRef.current.forEach(g => g.children.forEach(c=>pinMeshes.push(c)));
//         const pinHits = ray.intersectObjects(pinMeshes, false);

//         if (pinHits.length > 0) {
//             const group = pinHits[0].object.parent;
//             const obj   = group.userData.objData;
//             setSelCam(null);
//             setSelNote(obj);
//             setActiveNoteId(obj.id);
//             setNotePopupPos({
//                 x:e.clientX-wr.left, y:e.clientY-wr.top,
//                 maxX:wr.width, maxY:wr.height,
//             });
//             return;
//         }

//         // Check frustum planes
//         const hits = ray.intersectObjects(planeMeshesRef.current);
//         if (hits.length > 0) {
//             setSelNote(null);
//             setSelCam(hits[0].object.userData);
//             setPopupPos({
//                 x:e.clientX-wr.left, y:e.clientY-wr.top,
//                 maxX:wr.width, maxY:wr.height,
//             });
//         } else {
//             setSelCam(null);
//             setSelNote(null);
//         }
//     }, []);

//     // ── Three.js lifecycle ───────────────────────────────────────────────────
//     useEffect(() => {
//         const container = containerRef.current;
//         if (!container) return;
//         const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0a0a);
//         sceneRef.current = scene;
//         const camera = new THREE.PerspectiveCamera(60,1,0.1,1000);
//         camera.position.set(0,5,10); cameraRef.current = camera;
//         const renderer = new THREE.WebGLRenderer({ antialias:true, preserveDrawingBuffer:true });
//         renderer.setPixelRatio(window.devicePixelRatio);
//         renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
//         container.appendChild(renderer.domElement); rendererRef.current = renderer;
//         const controls = new OrbitControls(camera, renderer.domElement);
//         controls.enableDamping = true; controlsRef.current = controls;
//         const splat = new SplatMesh({ url:`/v1/webapi/layers/file/${plyurl}` });
//         splat.rotation.set(Math.PI, Math.PI, 0); scene.add(splat);
//         splat.onLoad = () => {
//             const box    = new THREE.Box3().setFromObject(splat);
//             const center = box.getCenter(new THREE.Vector3());
//             camera.position.copy(center).add(new THREE.Vector3(0,0,box.getSize(new THREE.Vector3()).length()));
//             controls.target.copy(center); controls.update(); resizeRenderer();
//         };
//         renderer.domElement.addEventListener("click", handleClick);
//         const ro = new ResizeObserver(()=>requestAnimationFrame(resizeRenderer));
//         ro.observe(container);
//         let id;
//         const animate = () => { id=requestAnimationFrame(animate); controls.update(); renderer.render(scene,camera); };
//         animate();
//         return () => {
//             cancelAnimationFrame(id); ro.disconnect();
//             renderer.domElement.removeEventListener("click", handleClick);
//             controls.dispose(); renderer.dispose();
//             if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
//         };
//     }, [plyurl, handleClick, resizeRenderer]);

//     const btn = {
//         width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center",
//         borderRadius:8, cursor:"pointer", border:"1px solid rgba(255,255,255,0.2)", transition:"all 0.2s",
//     };

//     return (
//         <div ref={wrapperRef} style={{
//             width:"100%", height:isFullView?"100vh":height,
//             position:"relative", overflow:"hidden", background:"#000",
//         }}>
//             <div ref={containerRef} style={{ position:"absolute", inset:0 }}/>

//             {/* Badge */}
//             {showCameras && (
//                 <div style={{
//                     position:"absolute", top:16, right:showNotes?290:16,
//                     background:"rgba(0,0,0,0.8)", color:"white",
//                     padding:"6px 14px", borderRadius:20, fontSize:13,
//                     display:"flex", alignItems:"center", gap:8,
//                     border:"1px solid rgba(255,255,255,0.1)", backdropFilter:"blur(8px)", zIndex:10,
//                 }}>
//                     <IcoCam/> <strong>{repFileNames.size} detection frames</strong>
//                 </div>
//             )}

//             {/* Controls */}
//             <div style={{
//                 position:"absolute", top:16, left:16,
//                 display:"flex", flexDirection:"column", gap:10, zIndex:10,
//             }}>
//                 <div style={{ display:"flex", flexDirection:"column",
//                     background:"white", borderRadius:8, overflow:"hidden" }}>
//                     <button style={{ ...btn, border:"none", color:"#333" }}
//                         onClick={()=>{ cameraRef.current.position.multiplyScalar(0.9); controlsRef.current.update(); }}>+</button>
//                     <button style={{ ...btn, border:"none", borderTop:"1px solid #eee", color:"#333" }}
//                         onClick={()=>{ cameraRef.current.position.multiplyScalar(1.1); controlsRef.current.update(); }}>−</button>
//                 </div>
//                 <button style={{ ...btn, background:"white", color:"#333" }} onClick={toggleFS}>
//                     {isFS ? <IcoCompress/> : <IcoExpand/>}
//                 </button>
//                 <button style={{ ...btn, background:showCameras?"#f57c00":"white",
//                     color:showCameras?"white":"#333", border:"none" }}
//                     onClick={()=>{ setShowCameras(v=>!v); setSelCam(null); }}>
//                     <IcoCam/>
//                 </button>
//                 <button
//                     style={{ ...btn, background:showNotes?"#f57c00":"white",
//                         color:showNotes?"white":"#333", border:"none" }}
//                     onClick={()=>{ setShowNotes(v=>!v); }}
//                     title="Field Notes">
//                     <IcoNote/>
//                 </button>
//             </div>

//             {/* Frustum camera popup */}
//             {selCam && (
//                 <CameraPopup sel={selCam} pos={popupPos}
//                     missionFiles={missionFiles} onClose={()=>setSelCam(null)}/>
//             )}

//             {/* Field Note popup */}
//             {selNote && (
//                 <FieldNotePopup
//                     obj={selNote}
//                     pos={notePopupPos}
//                     missionId={missionId}
//                     onClose={()=>{ setSelNote(null); setActiveNoteId(null); }}
//                     onFlyTo={handleFlyTo}  // handleFlyTo now applies gsToWorld internally
//                 />
//             )}

//             {/* Field Notes sidebar */}
//             {showNotes && (
//                 <FieldNotesSidebar
//                     spatialObjects={spatialObjects}
//                     missionId={missionId}
//                     activeNoteId={activeNoteId}
//                     onSelect={obj=>{
//                         setSelNote(obj);
//                         setActiveNoteId(obj.id);
//                         const wr = wrapperRef.current.getBoundingClientRect();
//                         setNotePopupPos({ x:20, y:100, maxX:wr.width, maxY:wr.height });
//                         // ── FIX: use handleFlyTo (which applies gsToWorld) ──
//                         if (obj.estimatedPosition) handleFlyTo(obj.estimatedPosition);
//                     }}
//                     onClose={()=>setShowNotes(false)}
//                 />
//             )}
//         </div>
//     );
// });

// PlyView.displayName = "PlyView";
// export default PlyView;



import {
    useEffect, forwardRef, useImperativeHandle,
    useRef, useState, useCallback, useMemo,
} from "react";
import * as THREE from "three";
import { SplatMesh } from "@sparkjsdev/spark";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────
const SPLAT_MAT  = new THREE.Matrix4().set(-1,0,0,0, 0,-1,0,0, 0,0,1,0, 0,0,0,1);
const SCENE_BG   = 0x0a0a0a;   // must match scene.background colour below

const gsToWorld    = v => v.clone().applyMatrix4(SPLAT_MAT);
const buildWorldRot = R => SPLAT_MAT.clone().multiply(
    new THREE.Matrix4().set(
        R[0][0],R[0][1],R[0][2],0,
        R[1][0],R[1][1],R[1][2],0,
        R[2][0],R[2][1],R[2][2],0,
        0,0,0,1
    )
);
const ORANGE = 0xf57c00;

// ─────────────────────────────────────────────────────────────────────────────
// Fly-to animation
// ─────────────────────────────────────────────────────────────────────────────
function flyTo(camera, controls, targetWorldPos, duration = 1100) {
    const startPos    = camera.position.clone();
    const startTarget = controls.target.clone();
    const endTarget   = targetWorldPos.clone();
    const currentOffset = camera.position.clone().sub(controls.target);
    const pullDist    = Math.max(currentOffset.length() * 0.6, 1.8);
    const pullDir     = currentOffset.clone().normalize();
    const endPos      = endTarget.clone()
        .addScaledVector(pullDir, pullDist)
        .addScaledVector(new THREE.Vector3(0,1,0), 0.4);
    const startTime   = performance.now();
    function tick() {
        const t = Math.min((performance.now() - startTime) / duration, 1);
        const e = t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;
        camera.position.lerpVectors(startPos, endPos, e);
        controls.target.lerpVectors(startTarget, endTarget, e);
        controls.update();
        if (t < 1) requestAnimationFrame(tick);
    }
    tick();
}

// ─────────────────────────────────────────────────────────────────────────────
// Project 3D world pos → 2D screen px (used for blur overlays each frame)
// ─────────────────────────────────────────────────────────────────────────────
function worldToScreen(worldPos, camera, domElement) {
    const v    = worldPos.clone().project(camera);
    const rect = domElement.getBoundingClientRect();
    return {
        x: (v.x *  0.5 + 0.5) * rect.width,
        y: (v.y * -0.5 + 0.5) * rect.height,
        z: v.z,   // > 1 means behind camera
    };
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
function deduplicateByClass(dets = []) {
    const best = new Map();
    for (const d of dets) {
        const ex = best.get(d.class);
        if (!ex || d.confidence > ex.confidence) best.set(d.class, d);
    }
    return Array.from(best.values()).sort((a, b) => b.confidence - a.confidence);
}
function confColor(c) { return c>=0.8?"#16a34a":c>=0.5?"#d97706":"#dc2626"; }

const CAT_COLORS = {
    person:"#3b82f6",dog:"#3b82f6",cat:"#3b82f6",horse:"#3b82f6",bird:"#3b82f6",
    chair:"#f97316","dining table":"#f97316",couch:"#f97316",bed:"#f97316",
    tv:"#8b5cf6",keyboard:"#8b5cf6",mouse:"#8b5cf6",remote:"#8b5cf6",
    car:"#10b981",motorcycle:"#10b981",airplane:"#10b981",
    book:"#22c55e",kite:"#c026d3",banana:"#f59e0b",
};
const CAT_DEFAULT = "#f57c00";
function catDot(cls) { return CAT_COLORS[cls?.toLowerCase()] ?? CAT_DEFAULT; }

// ─────────────────────────────────────────────────────────────────────────────
// Icons
// ─────────────────────────────────────────────────────────────────────────────
const IcoExpand   = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>;
const IcoCompress = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="10" y1="14" x2="3" y2="21"/><line x1="21" y1="3" x2="14" y2="10"/></svg>;
const IcoCam      = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>;
const IcoNote     = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>;
const IcoEye      = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;

// ─────────────────────────────────────────────────────────────────────────────
// CameraPopup  (unchanged)
// ─────────────────────────────────────────────────────────────────────────────
function CameraPopup({ sel, pos, missionFiles, onClose }) {
    const dets = useMemo(() => deduplicateByClass(sel.detections), [sel.detections]);
    const seenCounts = useMemo(() => {
        const c = {};
        for (const d of dets)
            c[d.class] = missionFiles.filter(f=>(f.detections||[]).some(x=>x.class===d.class)).length;
        return c;
    }, [dets, missionFiles]);

    return (
        <div style={{
            position:"absolute",
            left:Math.min(pos.x+15,pos.maxX-340), top:Math.min(pos.y,pos.maxY-460),
            width:320, background:"#0c121c", borderRadius:12,
            border:"1px solid #f57c0055", color:"white",
            overflow:"hidden", boxShadow:"0 10px 30px rgba(0,0,0,0.6)", zIndex:9999,
        }}>
            <button onClick={onClose} style={{
                position:"absolute",top:8,right:8,background:"rgba(0,0,0,0.6)",color:"white",
                border:"none",borderRadius:"50%",width:22,height:22,cursor:"pointer",fontSize:12,zIndex:10,
            }}>✕</button>
            <img src={`/v1/webapi/missions/image/${sel.missionId}/${sel.imgName}`}
                style={{width:"100%",display:"block"}} alt={sel.imgName}/>
            <div style={{padding:"12px 16px 16px"}}>
                <div style={{fontSize:9,color:"#f57c00",letterSpacing:1.2,fontWeight:600}}>CAMERA FRAME</div>
                <div style={{fontSize:13,fontWeight:"bold",margin:"2px 0 10px"}}>{sel.imgName}</div>
                <div style={{fontSize:9,color:"#90caf9",marginBottom:8,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <span>UNIQUE OBJECTS ({dets.length})</span>
                    <span style={{background:"rgba(245,124,0,0.12)",color:"#f57c00",fontSize:9,padding:"2px 7px",borderRadius:20,border:"1px solid rgba(245,124,0,0.3)"}}>REPRESENTATIVE FRAME</span>
                </div>
                <div style={{maxHeight:200,overflowY:"auto"}}>
                    {dets.map((d,i)=>(
                        <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:"rgba(245,124,0,0.06)",padding:"6px 10px",borderRadius:6,marginBottom:4,border:"1px solid rgba(245,124,0,0.12)"}}>
                            <div>
                                <div style={{textTransform:"capitalize",fontSize:11,color:"#e0f2f1",fontWeight:600}}>{d.class}</div>
                                <div style={{fontSize:9,color:"#546e7a"}}>{seenCounts[d.class]||1} frame{seenCounts[d.class]!==1?"s":""}</div>
                            </div>
                            <span style={{fontWeight:"bold",color:confColor(d.confidence),fontSize:11}}>{(d.confidence*100).toFixed(1)}%</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// FieldNotePopup  (unchanged)
// ─────────────────────────────────────────────────────────────────────────────
function FieldNotePopup({ obj, pos, missionId, onClose, onFlyTo }) {
    const f = n => typeof n==="number" ? n.toFixed(2) : "—";
    const p = obj.estimatedPosition;
    const c = catDot(obj.class);
    return (
        <div style={{
            position:"absolute",
            left:Math.min(pos.x+15,pos.maxX-300), top:Math.min(pos.y,pos.maxY-360),
            width:280, background:"#0f172a", borderRadius:12,
            border:`1px solid ${c}44`, color:"white", overflow:"hidden",
            boxShadow:`0 8px 24px rgba(0,0,0,0.6),0 0 0 1px ${c}22`, zIndex:9999,
        }}>
            <div style={{background:`${c}18`,borderBottom:`1px solid ${c}33`,padding:"10px 14px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <div style={{width:10,height:10,borderRadius:"50%",background:c}}/>
                    <span style={{fontSize:9,fontWeight:700,color:c,letterSpacing:1.1}}>FIELD NOTE · {obj.id?.toUpperCase()}</span>
                </div>
                <button onClick={onClose} style={{background:"none",border:"none",color:"#64748b",cursor:"pointer",fontSize:14,lineHeight:1}}>✕</button>
            </div>
            <img src={`/v1/webapi/missions/image/${missionId}/${obj.representativeFrame}`}
                style={{width:"100%",display:"block",maxHeight:130,objectFit:"cover"}} alt={obj.representativeFrame}/>
            <div style={{padding:"12px 14px"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                    <span style={{textTransform:"capitalize",fontSize:15,fontWeight:700,color:"#f1f5f9"}}>{obj.class}</span>
                    <span style={{background:`${confColor(obj.confidence)}18`,color:confColor(obj.confidence),border:`1px solid ${confColor(obj.confidence)}44`,borderRadius:20,padding:"2px 10px",fontSize:11,fontWeight:700}}>{(obj.confidence*100).toFixed(1)}%</span>
                </div>
                {p && (
                    <div style={{background:"rgba(255,255,255,0.04)",borderRadius:8,padding:"8px 10px",marginBottom:8}}>
                        <div style={{fontSize:9,color:"#475569",fontWeight:700,letterSpacing:1,marginBottom:4}}>3D POSITION (COLMAP WORLD SPACE)</div>
                        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:4,fontFamily:"monospace"}}>
                            {[["X",p.x],["Y",p.y],["Z",p.z]].map(([axis,val])=>(
                                <div key={axis} style={{background:"rgba(0,0,0,0.3)",borderRadius:6,padding:"4px 6px",textAlign:"center"}}>
                                    <div style={{fontSize:8,color:"#64748b"}}>{axis}</div>
                                    <div style={{fontSize:11,color:"#cbd5e1",fontWeight:600}}>{f(val)}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"#475569",marginBottom:10}}>
                    <span>📷 {obj.representativeFrame}</span>
                    <span>👁 {obj.seenFromCount} frame{obj.seenFromCount!==1?"s":""}</span>
                </div>
                {p && (
                    <button onClick={()=>onFlyTo(p)} style={{width:"100%",background:`${c}22`,color:c,border:`1px solid ${c}55`,borderRadius:8,padding:"8px 0",fontSize:12,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:6,transition:"background 0.15s"}}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
                        View in 3D Scene
                    </button>
                )}
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// FieldNotesSidebar  (unchanged)
// ─────────────────────────────────────────────────────────────────────────────
function FieldNotesSidebar({ spatialObjects, missionId, activeNoteId, onSelect, onClose }) {
    return (
        <div style={{position:"absolute",top:16,right:16,width:260,maxHeight:"calc(100% - 32px)",background:"rgba(10,18,28,0.96)",borderRadius:14,border:"1px solid rgba(255,255,255,0.08)",color:"white",overflow:"hidden",zIndex:20,backdropFilter:"blur(16px)",display:"flex",flexDirection:"column",boxShadow:"0 8px 32px rgba(0,0,0,0.5)"}}>
            <div style={{padding:"12px 14px",borderBottom:"1px solid rgba(255,255,255,0.06)",display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0}}>
                <div>
                    <div style={{fontSize:9,color:"#f57c00",letterSpacing:1.2,fontWeight:700}}>FIELD NOTES</div>
                    <div style={{fontSize:12,fontWeight:700,marginTop:1}}>{spatialObjects.length} detected object{spatialObjects.length!==1?"s":""}</div>
                </div>
                <button onClick={onClose} style={{background:"rgba(255,255,255,0.06)",border:"none",color:"#64748b",borderRadius:"50%",width:22,height:22,cursor:"pointer",fontSize:11}}>✕</button>
            </div>
            <div style={{overflowY:"auto",flex:1,padding:"6px 8px"}}>
                {spatialObjects.length===0
                    ? <div style={{color:"#475569",fontSize:11,textAlign:"center",padding:"24px 0"}}>No detections yet</div>
                    : spatialObjects.sort((a,b)=>b.confidence-a.confidence).map(obj=>{
                        const c=catDot(obj.class); const p=obj.estimatedPosition; const active=obj.id===activeNoteId;
                        return (
                            <div key={obj.id} onClick={()=>onSelect(obj)} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 8px",borderRadius:9,marginBottom:3,cursor:"pointer",background:active?`${c}18`:"rgba(255,255,255,0.03)",border:active?`1px solid ${c}44`:"1px solid transparent",transition:"all 0.15s"}}>
                                <div style={{width:28,height:28,borderRadius:8,background:`${c}22`,border:`1px solid ${c}44`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill={c} stroke={c} strokeWidth="1"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5" fill="white"/></svg>
                                </div>
                                <div style={{flex:1,minWidth:0}}>
                                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                                        <span style={{textTransform:"capitalize",fontSize:12,fontWeight:600,color:"#f1f5f9",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{obj.class}</span>
                                        <span style={{fontSize:10,fontWeight:700,color:confColor(obj.confidence),flexShrink:0}}>{(obj.confidence*100).toFixed(0)}%</span>
                                    </div>
                                    {p ? <div style={{fontSize:9,color:"#475569",fontFamily:"monospace",marginTop:1}}>{p.x.toFixed(1)}, {p.y.toFixed(1)}, {p.z.toFixed(1)}</div>
                                       : <div style={{fontSize:9,color:"#334155"}}>{obj.representativeFrame}</div>}
                                </div>
                            </div>
                        );
                    })
                }
            </div>
            <div style={{padding:"6px 12px 10px",borderTop:"1px solid rgba(255,255,255,0.05)",fontSize:9,color:"#334155"}}>Click a note to inspect · "View in 3D Scene" to navigate</div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// ✅ NEW — ObjectVisibilityPanel
// Lists all detected objects; each has Show / Hide / Blur / Erase buttons.
//
// How each mode works in the 3D scene:
//   Show   → normal (no overlay)
//   Hide   → black sphere placed at object's 3D world pos covers the splats
//   Blur   → CSS backdrop-filter div positioned over 3D object each frame
//   Erase  → same as Hide (client side); extend with backend call if needed
// ─────────────────────────────────────────────────────────────────────────────
function ObjectVisibilityPanel({ spatialObjects, objectModes, onModeChange, onClose, onFlyTo }) {
    const MODES = [
        { key:"visible", label:"Show",  color:"#16a34a", emoji:"👁"  },
        { key:"hidden",  label:"Hide",  color:"#64748b", emoji:"🚫"  },
        { key:"blurred", label:"Blur",  color:"#7c3aed", emoji:"🌫"  },
        { key:"erased",  label:"Erase", color:"#dc2626", emoji:"✕"   },
    ];

    const modifiedCount = [...objectModes.values()].filter(m=>m!=="visible").length;

    return (
        <div style={{
            position:"absolute", top:16, right:16,
            width:296, maxHeight:"calc(100% - 32px)",
            background:"rgba(8,12,22,0.97)",
            borderRadius:14, border:"1px solid rgba(124,58,237,0.35)",
            color:"white", overflow:"hidden", zIndex:25,
            backdropFilter:"blur(18px)",
            display:"flex", flexDirection:"column",
            boxShadow:"0 8px 40px rgba(0,0,0,0.7), 0 0 0 1px rgba(124,58,237,0.1)",
        }}>
            {/* ── Header ── */}
            <div style={{
                padding:"12px 14px",
                borderBottom:"1px solid rgba(124,58,237,0.2)",
                background:"rgba(124,58,237,0.12)",
                display:"flex", justifyContent:"space-between",
                alignItems:"center", flexShrink:0,
            }}>
                <div>
                    <div style={{fontSize:9,color:"#a78bfa",letterSpacing:1.3,fontWeight:700}}>
                        OBJECT VISIBILITY
                    </div>
                    <div style={{fontSize:12,fontWeight:700,marginTop:2}}>
                        {spatialObjects.length} objects
                        {modifiedCount > 0 && (
                            <span style={{color:"#a78bfa",marginLeft:6}}>
                                · {modifiedCount} modified
                            </span>
                        )}
                    </div>
                </div>
                <button onClick={onClose} style={{background:"rgba(255,255,255,0.07)",border:"none",color:"#64748b",borderRadius:"50%",width:22,height:22,cursor:"pointer",fontSize:11}}>✕</button>
            </div>

            {/* ── Mode legend ── */}
            <div style={{display:"flex",gap:8,padding:"7px 12px",borderBottom:"1px solid rgba(255,255,255,0.05)",flexShrink:0,flexWrap:"wrap"}}>
                {MODES.map(m=>(
                    <div key={m.key} style={{display:"flex",alignItems:"center",gap:3,fontSize:9,color:"#64748b"}}>
                        <div style={{width:7,height:7,borderRadius:2,background:m.color}}/>
                        {m.emoji} {m.label}
                    </div>
                ))}
            </div>

            {/* ── Reset all button ── */}
            <div style={{padding:"6px 10px",flexShrink:0}}>
                <button
                    onClick={()=>spatialObjects.forEach(o=>onModeChange(o.id,"visible"))}
                    style={{width:"100%",background:"rgba(255,255,255,0.04)",color:"#94a3b8",border:"1px solid rgba(255,255,255,0.08)",borderRadius:7,padding:"5px 0",fontSize:11,cursor:"pointer",fontWeight:600}}>
                    ↺ Reset All to Visible
                </button>
            </div>

            {/* ── Object list ── */}
            <div style={{overflowY:"auto",flex:1,padding:"2px 8px 10px"}}>
                {spatialObjects.length===0
                    ? <div style={{color:"#475569",fontSize:11,textAlign:"center",padding:"24px 0"}}>No detections available</div>
                    : spatialObjects.sort((a,b)=>b.confidence-a.confidence).map(obj=>{
                        const c    = catDot(obj.class);
                        const mode = objectModes.get(obj.id) ?? "visible";
                        const mCfg = MODES.find(m=>m.key===mode);
                        return (
                            <div key={obj.id} style={{
                                background:"rgba(255,255,255,0.03)",
                                borderRadius:10, padding:"9px 10px", marginBottom:5,
                                border:`1px solid ${mode!=="visible" ? mCfg.color+"44" : "rgba(255,255,255,0.06)"}`,
                                transition:"border 0.2s",
                            }}>
                                {/* Row: dot + name + confidence + fly-to */}
                                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:7}}>
                                    <div style={{width:24,height:24,borderRadius:6,background:`${c}22`,border:`1px solid ${c}44`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                                        <div style={{width:8,height:8,borderRadius:"50%",background:c}}/>
                                    </div>
                                    <div style={{flex:1,minWidth:0}}>
                                        <div style={{display:"flex",justifyContent:"space-between"}}>
                                            <span style={{textTransform:"capitalize",fontSize:12,fontWeight:700,color:"#f1f5f9"}}>{obj.class}</span>
                                            <span style={{fontSize:10,color:confColor(obj.confidence),fontWeight:700}}>{(obj.confidence*100).toFixed(0)}%</span>
                                        </div>
                                        <div style={{fontSize:9,color:"#475569"}}>
                                            {obj.id} · {obj.seenFromCount} frame{obj.seenFromCount!==1?"s":""}
                                            {mode!=="visible" && <span style={{marginLeft:5,color:mCfg.color,fontWeight:700}}>[{mode.toUpperCase()}]</span>}
                                        </div>
                                    </div>
                                    {obj.estimatedPosition && (
                                        <button onClick={()=>onFlyTo(obj.estimatedPosition)} title="Fly to object"
                                            style={{background:"rgba(245,124,0,0.15)",border:"1px solid rgba(245,124,0,0.3)",color:"#f57c00",borderRadius:6,width:22,height:22,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:11}}>⊕</button>
                                    )}
                                </div>

                                {/* Mode toggle buttons */}
                                <div style={{display:"flex",gap:3}}>
                                    {MODES.map(m=>(
                                        <button key={m.key}
                                            onClick={()=>onModeChange(obj.id, m.key)}
                                            style={{
                                                flex:1, padding:"4px 0",
                                                fontSize:10, fontWeight:600,
                                                borderRadius:6, cursor:"pointer",
                                                border: mode===m.key ? `1px solid ${m.color}` : "1px solid rgba(255,255,255,0.08)",
                                                background: mode===m.key ? `${m.color}30` : "rgba(255,255,255,0.04)",
                                                color: mode===m.key ? m.color : "#475569",
                                                transition:"all 0.15s",
                                            }}>
                                            {m.emoji}<br/>
                                            <span style={{fontSize:9}}>{m.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        );
                    })
                }
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main PlyView
// ─────────────────────────────────────────────────────────────────────────────
const PlyView = forwardRef(({ plyurl, onViewChange, height="80vh", isFullView }, ref) => {
    const containerRef    = useRef(null);
    const wrapperRef      = useRef(null);
    const sceneRef        = useRef(null);
    const cameraRef       = useRef(null);
    const rendererRef     = useRef(null);
    const controlsRef     = useRef(null);
    const syncingRef      = useRef(false);
    const frustumObjsRef  = useRef([]);
    const planeMeshesRef  = useRef([]);
    const fieldPinMeshRef = useRef([]);

    // ── Visibility refs ──────────────────────────────────────────────────────
    const hideSpheresRef    = useRef(new Map()); // objId → THREE.Mesh (black sphere)
    const blurContainerRef  = useRef(null);       // DOM div holding CSS blur overlays
    const blurDivsRef       = useRef(new Map()); // objId → { div, worldPos }
    const updateBlurRef     = useRef(null);       // fn called every frame to reposition divs

    const [cameraData,     setCameraData]     = useState([]);
    const [missionFiles,   setMissionFiles]   = useState([]);
    const [spatialObjects, setSpatialObjects] = useState([]);
    const [selCam,         setSelCam]         = useState(null);
    const [selNote,        setSelNote]        = useState(null);
    const [popupPos,       setPopupPos]       = useState({ x:0,y:0,maxX:0,maxY:0 });
    const [notePopupPos,   setNotePopupPos]   = useState({ x:0,y:0,maxX:0,maxY:0 });
    const [isFS,           setIsFS]           = useState(false);
    const [showCameras,    setShowCameras]    = useState(false);
    const [showNotes,      setShowNotes]      = useState(false);
    const [activeNoteId,   setActiveNoteId]   = useState(null);

    // ── NEW visibility state ─────────────────────────────────────────────────
    const [objectModes,    setObjectModes]    = useState(new Map()); // Map<objId, mode>
    const [showVisPanel,   setShowVisPanel]   = useState(false);

    const missionId = plyurl?.split("/").pop()?.replace(/\.ply$/i,"") ?? "";

    // ── Fetch ────────────────────────────────────────────────────────────────
    useEffect(() => {
        if (!missionId) return;
        fetch(`/v1/webapi/missions/cameras/${missionId}`)
            .then(r=>r.json()).then(d=>{ if(d.status) setCameraData(d.cameras); });
        fetch(`/v1/webapi/missions/details/${missionId}`)
            .then(r=>r.json()).then(d=>{
                if(d.status){
                    setMissionFiles(d.result.missionFiles ?? []);
                    setSpatialObjects(d.result.spatialObjects ?? []);
                }
            });
    }, [missionId]);

    const repFileNames = useMemo(() => {
        const s = new Set();
        for (const f of missionFiles) if ((f.detections||[]).length>0) s.add(f.fileName);
        return s;
    }, [missionFiles]);

    // ── Fullscreen ───────────────────────────────────────────────────────────
    useEffect(() => {
        const fn = () => setIsFS(!!document.fullscreenElement);
        document.addEventListener("fullscreenchange", fn);
        return () => document.removeEventListener("fullscreenchange", fn);
    }, []);

    const toggleFS = useCallback(() => {
        const el = wrapperRef.current; if(!el) return;
        if (!document.fullscreenElement) el.requestFullscreen().catch(console.error);
        else document.exitFullscreen();
    }, []);

    const resizeRenderer = useCallback(() => {
        const c=containerRef.current,cam=cameraRef.current,r=rendererRef.current;
        if(!c||!cam||!r) return;
        const w=c.clientWidth,h=c.clientHeight;
        if(!w||!h) return;
        cam.aspect=w/h; cam.updateProjectionMatrix(); r.setSize(w,h,false);
    }, []);

    const handleFlyTo = useCallback((colmapPos) => {
        if(!cameraRef.current||!controlsRef.current) return;
        flyTo(cameraRef.current, controlsRef.current,
            gsToWorld(new THREE.Vector3(colmapPos.x, colmapPos.y, colmapPos.z)));
    }, []);

    // ── Handle visibility mode change ────────────────────────────────────────
    const handleModeChange = useCallback((objId, mode) => {
        setObjectModes(prev => { const n=new Map(prev); n.set(objId,mode); return n; });
    }, []);

    // ── Rebuild hide-spheres & blur-divs whenever objectModes changes ─────────
    //
    // hidden / erased → black sphere (THREE.Mesh) placed at object's 3D world pos
    //                   covering gaussian splats with scene background colour
    // blurred         → CSS div with backdrop-filter:blur, repositioned every frame
    //                   via worldToScreen() called inside the animate loop
    // visible         → remove any sphere / div for that object
    //
    useEffect(() => {
        const scene = sceneRef.current;
        if (!scene) return;

        // 1. Remove all existing hide spheres from scene
        hideSpheresRef.current.forEach(mesh => scene.remove(mesh));
        hideSpheresRef.current.clear();

        // 2. Remove all existing blur divs
        blurDivsRef.current.forEach(({ div }) => { try { div.remove(); } catch(_){} });
        blurDivsRef.current.clear();
        updateBlurRef.current = null;

        const blurEntries = [];

        spatialObjects.forEach(obj => {
            const mode = objectModes.get(obj.id) ?? "visible";
            const p    = obj.estimatedPosition;
            if (!p || mode === "visible") return;

            const worldPos = gsToWorld(new THREE.Vector3(p.x, p.y, p.z));

            // ── Hidden or Erased: cover with black sphere ────────────────────
            if (mode === "hidden" || mode === "erased") {
                const geo  = new THREE.SphereGeometry(0.5, 24, 24);
                const mat  = new THREE.MeshBasicMaterial({ color: SCENE_BG });
                const mesh = new THREE.Mesh(geo, mat);
                mesh.position.copy(worldPos);
                mesh.userData = { isHideSphere:true, objId:obj.id };
                scene.add(mesh);
                hideSpheresRef.current.set(obj.id, mesh);
            }

            // ── Blurred: CSS backdrop-filter circle ──────────────────────────
            if (mode === "blurred") {
                const container = blurContainerRef.current;
                if (!container) return;

                const div = document.createElement("div");
                div.style.cssText = [
                    "position:absolute",
                    "width:90px",
                    "height:90px",
                    "border-radius:50%",
                    "backdrop-filter:blur(14px) saturate(0.3)",
                    "-webkit-backdrop-filter:blur(14px) saturate(0.3)",
                    "background:rgba(20,10,40,0.4)",
                    "border:1.5px solid rgba(124,58,237,0.5)",
                    "pointer-events:none",
                    "transform:translate(-50%,-50%)",
                    "z-index:6",
                    "transition:opacity 0.15s",
                ].join(";");

                // Class label below the blur circle
                const lbl = document.createElement("div");
                lbl.innerText = obj.class;
                lbl.style.cssText = [
                    "position:absolute",
                    "bottom:-18px",
                    "left:50%",
                    "transform:translateX(-50%)",
                    "font-size:9px",
                    "color:#c4b5fd",
                    "font-weight:700",
                    "letter-spacing:0.06em",
                    "text-transform:capitalize",
                    "white-space:nowrap",
                    "text-shadow:0 1px 4px rgba(0,0,0,0.9)",
                ].join(";");
                div.appendChild(lbl);
                container.appendChild(div);
                blurDivsRef.current.set(obj.id, { div, worldPos });
                blurEntries.push({ div, worldPos });
            }
        });

        // Store a callback that repositions all blur divs — called in animate loop
        if (blurEntries.length > 0) {
            updateBlurRef.current = () => {
                const cam = cameraRef.current;
                const rdr = rendererRef.current;
                if (!cam || !rdr) return;
                blurDivsRef.current.forEach(({ div, worldPos }) => {
                    const sc = worldToScreen(worldPos, cam, rdr.domElement);
                    if (sc.z > 1) { div.style.opacity="0"; return; } // behind camera
                    div.style.opacity = "1";
                    div.style.left    = `${sc.x}px`;
                    div.style.top     = `${sc.y}px`;
                });
            };
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [objectModes, spatialObjects]);

    // ── Expose API to parent (MissionDashboard) ──────────────────────────────
    useImperativeHandle(ref, () => ({
        forceResize:  resizeRenderer,
        syncingRef,
        flyToObject: (colmapPos) => {
            if (!colmapPos||!cameraRef.current||!controlsRef.current) return;
            flyTo(cameraRef.current, controlsRef.current,
                gsToWorld(new THREE.Vector3(colmapPos.x, colmapPos.y, colmapPos.z)));
        },
        // ✅ Called from MissionDashboard FieldNoteCard hide/blur/erase buttons
        setObjectVisibility: (objId, mode) => handleModeChange(objId, mode),
        // ✅ Read current mode
        getObjectMode: (objId) => objectModes.get(objId) ?? "visible",
    }), [resizeRenderer, handleModeChange, objectModes]);

    // ── Build orange frustums ────────────────────────────────────────────────
    const buildFrustums = useCallback(() => {
        const scene = sceneRef.current; if(!scene) return;
        frustumObjsRef.current.forEach(o=>scene.remove(o));
        frustumObjsRef.current=[]; planeMeshesRef.current=[];
        if (!showCameras||!cameraData.length) return;

        const tl=new THREE.TextureLoader();
        const lineMat=new THREE.LineBasicMaterial({color:ORANGE});
        const dotMat=new THREE.MeshBasicMaterial({color:ORANGE});

        cameraData.forEach(cam=>{
            if (!repFileNames.has(cam.img_name)) return;
            const mFile=missionFiles.find(f=>f.fileName===cam.img_name);
            if (!mFile) return;

            const worldPos=gsToWorld(new THREE.Vector3(...cam.position));
            const worldRot=buildWorldRot(cam.rotation);
            const forward=new THREE.Vector3().setFromMatrixColumn(worldRot,2).normalize();
            const right=new THREE.Vector3().setFromMatrixColumn(worldRot,0).normalize();
            const up=new THREE.Vector3().setFromMatrixColumn(worldRot,1).normalize();
            const planeH=0.28, planeW=planeH*(cam.width/cam.height);
            const planeCenter=worldPos.clone().add(forward.multiplyScalar(0.45));

            const tex=tl.load(`/v1/webapi/missions/image/${missionId}/${cam.img_name}`);
            tex.colorSpace=THREE.SRGBColorSpace; tex.flipY=false;

            const plane=new THREE.Mesh(
                new THREE.PlaneGeometry(planeW,planeH),
                new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,transparent:true,opacity:0.9})
            );
            plane.position.copy(planeCenter);
            plane.setRotationFromMatrix(worldRot);
            plane.userData={imgName:cam.img_name,detections:deduplicateByClass(mFile.detections||[]),missionId};
            scene.add(plane);
            frustumObjsRef.current.push(plane);
            planeMeshesRef.current.push(plane);

            [
                planeCenter.clone().add(right.clone().multiplyScalar( planeW/2)).add(up.clone().multiplyScalar( planeH/2)),
                planeCenter.clone().add(right.clone().multiplyScalar(-planeW/2)).add(up.clone().multiplyScalar( planeH/2)),
                planeCenter.clone().add(right.clone().multiplyScalar(-planeW/2)).add(up.clone().multiplyScalar(-planeH/2)),
                planeCenter.clone().add(right.clone().multiplyScalar( planeW/2)).add(up.clone().multiplyScalar(-planeH/2)),
            ].forEach(c=>{
                const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([worldPos,c]),lineMat);
                scene.add(l); frustumObjsRef.current.push(l);
            });

            const dot=new THREE.Mesh(new THREE.SphereGeometry(0.022),dotMat);
            dot.position.copy(worldPos); scene.add(dot); frustumObjsRef.current.push(dot);
        });
    }, [cameraData,missionFiles,missionId,showCameras,repFileNames]);

    // ── Build Field Note 3D pins ─────────────────────────────────────────────
    const buildFieldPins = useCallback(() => {
        const scene=sceneRef.current; if(!scene) return;
        fieldPinMeshRef.current.forEach(o=>scene.remove(o));
        fieldPinMeshRef.current=[];
        if (!showNotes) return;

        spatialObjects.forEach(obj=>{
            const p=obj.estimatedPosition; if(!p) return;
            const col=new THREE.Color(catDot(obj.class));

            const stem=new THREE.Mesh(new THREE.CylinderGeometry(0.015,0.015,0.4,8),new THREE.MeshBasicMaterial({color:col}));
            const head=new THREE.Mesh(new THREE.SphereGeometry(0.055,12,12),new THREE.MeshBasicMaterial({color:col}));
            const ring=new THREE.Mesh(new THREE.RingGeometry(0.07,0.10,24),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide,transparent:true,opacity:0.35}));
            ring.rotation.x=-Math.PI/2;

            const group=new THREE.Group();
            stem.position.set(0,0.2,0); head.position.set(0,0.43,0);
            group.add(stem,head,ring);
            group.position.copy(gsToWorld(new THREE.Vector3(p.x,p.y,p.z)));
            group.userData={isFieldNote:true,objData:obj};
            scene.add(group); fieldPinMeshRef.current.push(group);
        });
    }, [spatialObjects,showNotes]);

    useEffect(()=>{ buildFrustums(); }, [buildFrustums]);
    useEffect(()=>{ buildFieldPins(); }, [buildFieldPins]);

    // ── Click handler ────────────────────────────────────────────────────────
    const handleClick = useCallback((e)=>{
        if(!rendererRef.current||!cameraRef.current||!wrapperRef.current) return;
        const rect=rendererRef.current.domElement.getBoundingClientRect();
        const wr=wrapperRef.current.getBoundingClientRect();
        const mouse=new THREE.Vector2(((e.clientX-rect.left)/rect.width)*2-1,-((e.clientY-rect.top)/rect.height)*2+1);
        const ray=new THREE.Raycaster(); ray.setFromCamera(mouse,cameraRef.current);

        const pinMeshes=[];
        fieldPinMeshRef.current.forEach(g=>g.children.forEach(c=>pinMeshes.push(c)));
        const pinHits=ray.intersectObjects(pinMeshes,false);
        if (pinHits.length>0){
            const obj=pinHits[0].object.parent.userData.objData;
            setSelCam(null); setSelNote(obj); setActiveNoteId(obj.id);
            setNotePopupPos({x:e.clientX-wr.left,y:e.clientY-wr.top,maxX:wr.width,maxY:wr.height});
            return;
        }

        const hits=ray.intersectObjects(planeMeshesRef.current);
        if (hits.length>0){
            setSelNote(null);
            setSelCam(hits[0].object.userData);
            setPopupPos({x:e.clientX-wr.left,y:e.clientY-wr.top,maxX:wr.width,maxY:wr.height});
        } else { setSelCam(null); setSelNote(null); }
    }, []);

    // ── Three.js lifecycle ───────────────────────────────────────────────────
    useEffect(()=>{
        const container=containerRef.current; if(!container) return;
        const scene=new THREE.Scene();
        scene.background=new THREE.Color(SCENE_BG);
        sceneRef.current=scene;
        const camera=new THREE.PerspectiveCamera(60,1,0.1,1000);
        camera.position.set(0,5,10); cameraRef.current=camera;
        const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.domElement.style.cssText="display:block;width:100%;height:100%";
        container.appendChild(renderer.domElement); rendererRef.current=renderer;
        const controls=new OrbitControls(camera,renderer.domElement);
        controls.enableDamping=true; controlsRef.current=controls;
        const splat=new SplatMesh({url:`/v1/webapi/layers/file/${plyurl}`});
        splat.rotation.set(Math.PI,Math.PI,0); scene.add(splat);
        splat.onLoad=()=>{
            const box=new THREE.Box3().setFromObject(splat);
            const center=box.getCenter(new THREE.Vector3());
            camera.position.copy(center).add(new THREE.Vector3(0,0,box.getSize(new THREE.Vector3()).length()));
            controls.target.copy(center); controls.update(); resizeRenderer();
        };
        renderer.domElement.addEventListener("click",handleClick);
        const ro=new ResizeObserver(()=>requestAnimationFrame(resizeRenderer));
        ro.observe(container);
        let id;
        const animate=()=>{
            id=requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene,camera);
            // ✅ Reposition CSS blur overlays every frame
            if (updateBlurRef.current) updateBlurRef.current();
        };
        animate();
        return ()=>{
            cancelAnimationFrame(id); ro.disconnect();
            renderer.domElement.removeEventListener("click",handleClick);
            controls.dispose(); renderer.dispose();
            if(container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
        };
    }, [plyurl,handleClick,resizeRenderer]);

    // ── Derived ──────────────────────────────────────────────────────────────
    const modifiedCount = [...objectModes.values()].filter(m=>m!=="visible").length;

    const btn = {
        width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center",
        borderRadius:8, cursor:"pointer", border:"1px solid rgba(255,255,255,0.2)", transition:"all 0.2s",
    };

    return (
        <div ref={wrapperRef} style={{width:"100%",height:isFullView?"100vh":height,position:"relative",overflow:"hidden",background:"#000"}}>

            {/* Three.js canvas container */}
            <div ref={containerRef} style={{position:"absolute",inset:0}}/>

            {/* ✅ CSS blur overlay container — sits on top of canvas, pointer-events:none */}
            <div ref={blurContainerRef} style={{position:"absolute",inset:0,pointerEvents:"none",overflow:"hidden",zIndex:5}}/>

            {/* Camera frames badge */}
            {showCameras && (
                <div style={{position:"absolute",top:16,right:showNotes||showVisPanel?310:16,background:"rgba(0,0,0,0.8)",color:"white",padding:"6px 14px",borderRadius:20,fontSize:13,display:"flex",alignItems:"center",gap:8,border:"1px solid rgba(255,255,255,0.1)",backdropFilter:"blur(8px)",zIndex:10}}>
                    <IcoCam/> <strong>{repFileNames.size} detection frames</strong>
                </div>
            )}

            {/* Left control toolbar */}
            <div style={{position:"absolute",top:16,left:16,display:"flex",flexDirection:"column",gap:10,zIndex:10}}>
                {/* Zoom */}
                <div style={{display:"flex",flexDirection:"column",background:"white",borderRadius:8,overflow:"hidden"}}>
                    <button style={{...btn,border:"none",color:"#333"}}
                        onClick={()=>{ cameraRef.current.position.multiplyScalar(0.9); controlsRef.current.update(); }}>+</button>
                    <button style={{...btn,border:"none",borderTop:"1px solid #eee",color:"#333"}}
                        onClick={()=>{ cameraRef.current.position.multiplyScalar(1.1); controlsRef.current.update(); }}>−</button>
                </div>
                {/* Fullscreen */}
                <button style={{...btn,background:"white",color:"#333"}} onClick={toggleFS}>
                    {isFS ? <IcoCompress/> : <IcoExpand/>}
                </button>
                {/* Cameras */}
                <button style={{...btn,background:showCameras?"#f57c00":"white",color:showCameras?"white":"#333",border:"none"}}
                    onClick={()=>{ setShowCameras(v=>!v); setSelCam(null); }}>
                    <IcoCam/>
                </button>
                {/* Field Notes */}
                <button style={{...btn,background:showNotes?"#f57c00":"white",color:showNotes?"white":"#333",border:"none"}}
                    onClick={()=>{ setShowNotes(v=>!v); if(showVisPanel) setShowVisPanel(false); }}
                    title="Field Notes">
                    <IcoNote/>
                </button>
                {/* ✅ NEW: Object Visibility */}
                <button
                    style={{...btn,background:showVisPanel?"#7c3aed":"white",color:showVisPanel?"white":"#333",border:"none",position:"relative"}}
                    onClick={()=>{ setShowVisPanel(v=>!v); if(showNotes) setShowNotes(false); }}
                    title="Hide / Blur / Erase objects">
                    <IcoEye/>
                    {/* Badge: how many objects are modified */}
                    {modifiedCount > 0 && (
                        <div style={{position:"absolute",top:-4,right:-4,width:14,height:14,borderRadius:"50%",background:"#dc2626",color:"white",fontSize:8,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"}}>
                            {modifiedCount}
                        </div>
                    )}
                </button>
            </div>

            {/* Camera popup */}
            {selCam && <CameraPopup sel={selCam} pos={popupPos} missionFiles={missionFiles} onClose={()=>setSelCam(null)}/>}

            {/* Field Note popup */}
            {selNote && (
                <FieldNotePopup obj={selNote} pos={notePopupPos} missionId={missionId}
                    onClose={()=>{ setSelNote(null); setActiveNoteId(null); }}
                    onFlyTo={handleFlyTo}/>
            )}

            {/* Field Notes sidebar */}
            {showNotes && !showVisPanel && (
                <FieldNotesSidebar
                    spatialObjects={spatialObjects} missionId={missionId}
                    activeNoteId={activeNoteId}
                    onSelect={obj=>{
                        setSelNote(obj); setActiveNoteId(obj.id);
                        const wr=wrapperRef.current.getBoundingClientRect();
                        setNotePopupPos({x:20,y:100,maxX:wr.width,maxY:wr.height});
                        if (obj.estimatedPosition) handleFlyTo(obj.estimatedPosition);
                    }}
                    onClose={()=>setShowNotes(false)}/>
            )}

            {/* ✅ NEW: Object Visibility panel */}
            {showVisPanel && (
                <ObjectVisibilityPanel
                    spatialObjects={spatialObjects}
                    objectModes={objectModes}
                    onModeChange={handleModeChange}
                    onClose={()=>setShowVisPanel(false)}
                    onFlyTo={handleFlyTo}/>
            )}
        </div>
    );
});

PlyView.displayName = "PlyView";
export default PlyView;