

// /**
//  * MissionDashboard.jsx
//  *
//  * Includes OpenSpace-style Field Notes panel:
//  * - Left sidebar list of all detected objects as "notes"
//  * - Each note shows: object class, confidence, 3D position, frames
//  * - Clicking a note fires a camera flyTo in PlyView to the object's representative frame
//  * - Severity badges (info / warning / critical) based on confidence
//  * - Notes can be filtered, searched, resolved
//  */

// /**
//  * MissionDashboard.jsx
//  *
//  * Reads from mission.spatialObjects (the clean single source of truth).
//  * Includes Field Notes panel styled like OpenSpace AI — click a note
//  * to navigate the 3DGS viewer to that object's location.
//  */

// /**
//  * MissionDashboard.jsx
//  *
//  * Reads from mission.spatialObjects (the clean single source of truth).
//  * Includes Field Notes panel styled like OpenSpace AI — click a note
//  * to navigate the 3DGS viewer to that object's location.
//  */

// import React, { useRef, useMemo, useState } from 'react';
// import { useParams } from 'react-router-dom';
// import { MapIcon, Clock, CheckCircle, AlertCircle, X, ChevronRight } from 'lucide-react';
// import PlyView from '../../components/projects/PlyView';
// import { useGetMissionDetailsQuery } from '../../services/missions/missionService';

// // ─────────────────────────────────────────────────────────────────────────────
// // Colour system
// // ─────────────────────────────────────────────────────────────────────────────
// const CAT = {
//     person:{bg:"#eff6ff",border:"#bfdbfe",text:"#1d4ed8",dot:"#3b82f6"},
//     dog:{bg:"#eff6ff",border:"#bfdbfe",text:"#1d4ed8",dot:"#3b82f6"},
//     bird:{bg:"#eff6ff",border:"#bfdbfe",text:"#1d4ed8",dot:"#3b82f6"},
//     horse:{bg:"#eff6ff",border:"#bfdbfe",text:"#1d4ed8",dot:"#3b82f6"},
//     chair:{bg:"#fff7ed",border:"#fed7aa",text:"#c2410c",dot:"#f97316"},
//     "dining table":{bg:"#fff7ed",border:"#fed7aa",text:"#c2410c",dot:"#f97316"},
//     couch:{bg:"#fff7ed",border:"#fed7aa",text:"#c2410c",dot:"#f97316"},
//     bed:{bg:"#fff7ed",border:"#fed7aa",text:"#c2410c",dot:"#f97316"},
//     tv:{bg:"#f5f3ff",border:"#ddd6fe",text:"#6d28d9",dot:"#8b5cf6"},
//     keyboard:{bg:"#f5f3ff",border:"#ddd6fe",text:"#6d28d9",dot:"#8b5cf6"},
//     mouse:{bg:"#f5f3ff",border:"#ddd6fe",text:"#6d28d9",dot:"#8b5cf6"},
//     car:{bg:"#ecfdf5",border:"#a7f3d0",text:"#065f46",dot:"#10b981"},
//     book:{bg:"#f0fdf4",border:"#bbf7d0",text:"#14532d",dot:"#22c55e"},
//     kite:{bg:"#fdf4ff",border:"#f0abfc",text:"#7e22ce",dot:"#c026d3"},
//     banana:{bg:"#fefce8",border:"#fde68a",text:"#92400e",dot:"#f59e0b"},
// };
// const DEF={bg:"#f8fafc",border:"#cbd5e1",text:"#475569",dot:"#64748b"};
// const cat=cls=>CAT[cls?.toLowerCase()]??DEF;

// function confCol(c){ return c>=0.8?"#16a34a":c>=0.5?"#d97706":"#dc2626"; }
// function confBg(c){  return c>=0.8?"rgba(22,163,74,0.1)":c>=0.5?"rgba(217,119,6,0.1)":"rgba(220,38,38,0.1)"; }
// const fmt=(n)=>typeof n==="number"?n.toFixed(2):"—";

// // ─────────────────────────────────────────────────────────────────────────────
// // KPI Card
// // ─────────────────────────────────────────────────────────────────────────────
// function KpiCard({ value, label, sub, icon, color="#f57c00" }) {
//     return (
//         <div style={{
//             background:"#fff", borderRadius:14, padding:"18px 20px",
//             border:"1px solid #f1f5f9", boxShadow:"0 1px 4px rgba(0,0,0,0.05)",
//         }}>
//             <div style={{ display:"flex", alignItems:"center",
//                 justifyContent:"space-between", marginBottom:8 }}>
//                 <span style={{ fontSize:10, fontWeight:700, color:"#94a3b8",
//                     letterSpacing:"0.09em", textTransform:"uppercase" }}>{label}</span>
//                 <div style={{ background:`${color}14`, color,
//                     borderRadius:8, padding:"5px 6px",
//                     display:"flex", alignItems:"center" }}>{icon}</div>
//             </div>
//             <div style={{ fontSize:32, fontWeight:800, color:"#0f172a", lineHeight:1 }}>{value}</div>
//             {sub && <div style={{ fontSize:11, color:"#94a3b8", marginTop:4 }}>{sub}</div>}
//         </div>
//     );
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Top-down spatial map SVG
// // ─────────────────────────────────────────────────────────────────────────────
// function SpatialMap({ spatialObjects, activeId, onSelect }) {
//     const objs=spatialObjects.filter(o=>o.estimatedPosition);
//     const W=400, H=200, pad=24;
//     if (!objs.length) return (
//         <div style={{ height:200, display:"flex", alignItems:"center",
//             justifyContent:"center", color:"#94a3b8", fontSize:12 }}>
//             3D positions unavailable — cameras.json was not found during processing
//         </div>
//     );
//     const xs=objs.map(o=>o.estimatedPosition.x);
//     const zs=objs.map(o=>o.estimatedPosition.z);
//     const [minX,maxX]=[Math.min(...xs), Math.max(...xs)||1];
//     const [minZ,maxZ]=[Math.min(...zs), Math.max(...zs)||1];
//     const toSvg=(x,z)=>[
//         pad+((x-minX)/(maxX-minX||1))*(W-pad*2),
//         pad+((z-minZ)/(maxZ-minZ||1))*(H-pad*2),
//     ];

//     return (
//         <div>
//             <div style={{ fontSize:9, color:"#94a3b8", marginBottom:6,
//                 letterSpacing:"0.07em", fontWeight:700 }}>
//                 TOP-DOWN · ESTIMATED OBJECT POSITIONS
//             </div>
//             <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{
//                 borderRadius:10,
//                 background:"linear-gradient(135deg,#f8fafc,#f1f5f9)",
//             }}>
//                 {[0.25,0.5,0.75].map(t=>(
//                     <g key={t}>
//                         <line x1={pad+t*(W-pad*2)} y1={pad} x2={pad+t*(W-pad*2)} y2={H-pad}
//                             stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3"/>
//                         <line x1={pad} y1={pad+t*(H-pad*2)} x2={W-pad} y2={pad+t*(H-pad*2)}
//                             stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3"/>
//                     </g>
//                 ))}
//                 {objs.map(obj=>{
//                     const [cx,cy]=toSvg(obj.estimatedPosition.x, obj.estimatedPosition.z);
//                     const c=cat(obj.class).dot;
//                     const r=5+Math.min(obj.seenFromCount,8)*0.7;
//                     const active=obj.id===activeId;
//                     return (
//                         <g key={obj.id} onClick={()=>onSelect(obj)}
//                             style={{ cursor:"pointer" }}>
//                             <circle cx={cx} cy={cy} r={r+5} fill={c} opacity={active?0.3:0.1}/>
//                             <circle cx={cx} cy={cy} r={r}
//                                 fill={c} opacity={active?1:0.8}
//                                 stroke={active?"white":"none"} strokeWidth={active?1.5:0}/>
//                             <text x={cx} y={cy+r+9} textAnchor="middle"
//                                 fontSize="7" fill="#64748b" fontWeight="600">
//                                 {obj.class.slice(0,6)}
//                             </text>
//                         </g>
//                     );
//                 })}
//             </svg>
//         </div>
//     );
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Field Note Card
// // ─────────────────────────────────────────────────────────────────────────────
// function FieldNoteCard({ obj, missionId, active, onClick }) {
//     const c=cat(obj.class);
//     const p=obj.estimatedPosition;
//     return (
//         <div onClick={onClick} style={{
//             background:active?c.bg:"#fff",
//             borderRadius:12, padding:"12px 14px",
//             border:`1px solid ${active?c.border:"#f1f5f9"}`,
//             cursor:"pointer", transition:"all 0.15s",
//             boxShadow: active?"0 2px 10px rgba(0,0,0,0.08)":"0 1px 3px rgba(0,0,0,0.04)",
//         }}>
//             <div style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
//                 {/* Pin icon */}
//                 <div style={{
//                     width:32, height:32, borderRadius:9,
//                     background:`${c.dot}18`, border:`1px solid ${c.dot}33`,
//                     display:"flex", alignItems:"center", justifyContent:"center",
//                     flexShrink:0,
//                 }}>
//                     <svg width="16" height="16" viewBox="0 0 24 24"
//                         fill={c.dot} stroke={c.dot} strokeWidth="0.5">
//                         <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
//                         <circle cx="12" cy="9" r="2.5" fill="white"/>
//                     </svg>
//                 </div>

//                 <div style={{ flex:1, minWidth:0 }}>
//                     {/* Class + confidence */}
//                     <div style={{ display:"flex", justifyContent:"space-between",
//                         alignItems:"center", marginBottom:3 }}>
//                         <span style={{
//                             textTransform:"capitalize", fontSize:13,
//                             fontWeight:700, color:"#0f172a",
//                         }}>{obj.class}</span>
//                         <span style={{
//                             background:confBg(obj.confidence),
//                             color:confCol(obj.confidence),
//                             border:`1px solid ${confCol(obj.confidence)}30`,
//                             borderRadius:20, padding:"1px 8px",
//                             fontSize:10, fontWeight:700, flexShrink:0,
//                         }}>
//                             {(obj.confidence*100).toFixed(1)}%
//                         </span>
//                     </div>

//                     {/* Object ID + frame count */}
//                     <div style={{ display:"flex", gap:8, marginBottom:4 }}>
//                         <span style={{
//                             background:c.bg, color:c.text, border:`1px solid ${c.border}`,
//                             borderRadius:10, padding:"1px 7px", fontSize:9, fontWeight:700,
//                         }}>{obj.id}</span>
//                         <span style={{ fontSize:10, color:"#94a3b8" }}>
//                             👁 {obj.seenFromCount} frame{obj.seenFromCount!==1?"s":""}
//                         </span>
//                     </div>

//                     {/* 3D coordinates */}
//                     {p ? (
//                         <div style={{
//                             background:"rgba(0,0,0,0.03)", borderRadius:7,
//                             padding:"5px 8px", fontSize:9,
//                             color:"#64748b", fontFamily:"monospace",
//                         }}>
//                             x:{fmt(p.x)} · y:{fmt(p.y)} · z:{fmt(p.z)}
//                         </div>
//                     ) : (
//                         <div style={{ fontSize:9, color:"#94a3b8" }}>
//                             📷 {obj.representativeFrame}
//                         </div>
//                     )}
//                 </div>

//                 <ChevronRight size={14} color={active?c.dot:"#cbd5e1"}
//                     style={{ flexShrink:0, marginTop:8 }}/>
//             </div>
//         </div>
//     );
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Main Dashboard
// // ─────────────────────────────────────────────────────────────────────────────
// const MissionDashboard = () => {
//     const plyRef        = useRef(null);
//     const { projectID } = useParams();
//     const [filterClass, setFilterClass] = useState(null);
//     const [activeTab,   setActiveTab]   = useState("fieldnotes");
//     const [activeNoteId,setActiveNoteId]= useState(null);

//     const { data, isLoading } = useGetMissionDetailsQuery(projectID, { skip: !projectID });
//     const mission = data?.result;

//     const spatialObjects = mission?.spatialObjects ?? [];
//     const objectSummary  = mission?.objectSummary  ?? {};
//     const stats          = mission?.pipelineStats   ?? {};
//     const missionFiles   = mission?.missionFiles    ?? [];
//     const repFiles       = missionFiles.filter(f=>(f.detections||[]).length>0);

//     const uploadedAt = missionFiles[0]?.uploadedAt
//         ? new Date(missionFiles[0].uploadedAt).toLocaleString("en-GB",{
//             day:"2-digit",month:"2-digit",year:"numeric",
//             hour:"2-digit",minute:"2-digit",second:"2-digit"})
//         : "—";

//     const allClasses = useMemo(()=>
//         [...new Set(spatialObjects.map(o=>o.class))].sort(),
//     [spatialObjects]);

//     const filtered = filterClass
//         ? spatialObjects.filter(o=>o.class===filterClass)
//         : spatialObjects;

//     const totalInstances = Object.values(objectSummary).reduce((s,v)=>s+v,0);
//     const avgConf = spatialObjects.length
//         ? (spatialObjects.reduce((s,o)=>s+o.confidence,0)/spatialObjects.length*100).toFixed(1)
//         : 0;
//     const dedupRate = stats.rawDetections>0
//         ? Math.round((1-spatialObjects.length/stats.rawDetections)*100)
//         : 0;

//     // When a field note is activated from dashboard, tell PlyView to fly to it
//     const handleNoteActivate = (obj) => {
//         setActiveNoteId(obj.id);
//         // PlyView exposes forceResize — we piggyback a custom flyTo event
//         if (plyRef.current?.flyToObject) {
//             plyRef.current.flyToObject(obj.estimatedPosition);
//         }
//     };

//     if (isLoading) return (
//         <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"60vh" }}>
//             <div style={{ textAlign:"center" }}>
//                 <div className="spinner-border text-primary mb-3"/>
//                 <div style={{ color:"#64748b" }}>Loading…</div>
//             </div>
//         </div>
//     );

//     return (
//         <div style={{ padding:"24px 28px", background:"#f8fafc", minHeight:"100vh" }}>

//             {/* ── Header ────────────────────────────────────────────────────── */}
//             <div style={{ display:"flex", justifyContent:"space-between",
//                 alignItems:"center", marginBottom:20 }}>
//                 <div style={{ display:"flex", alignItems:"center", gap:14 }}>
//                     <div style={{ background:"#fff", border:"1px solid #e2e8f0",
//                         borderRadius:12, padding:"10px", color:"#f57c00",
//                         boxShadow:"0 1px 3px rgba(0,0,0,0.07)" }}>
//                         <MapIcon size={22}/>
//                     </div>
//                     <div>
//                         <h4 style={{ margin:0, fontWeight:800, color:"#0f172a", fontSize:20 }}>
//                             {mission?.name ?? "Mission"}
//                             <span style={{ color:"#94a3b8", fontWeight:400,
//                                 fontSize:15, marginLeft:8 }}>DASHBOARD</span>
//                         </h4>
//                         <div style={{ display:"flex", alignItems:"center", gap:6,
//                             fontSize:12, color:"#94a3b8", marginTop:2 }}>
//                             <Clock size={11}/> {uploadedAt}
//                         </div>
//                     </div>
//                 </div>
//                 {spatialObjects.length>0
//                     ? <div style={{ display:"flex", alignItems:"center", gap:6,
//                           background:"#f0fdf4", color:"#15803d",
//                           border:"1px solid #bbf7d0", borderRadius:20,
//                           padding:"6px 14px", fontSize:12, fontWeight:600 }}>
//                         <CheckCircle size={13}/> YOLO Complete
//                       </div>
//                     : <div style={{ display:"flex", alignItems:"center", gap:6,
//                           background:"#fffbeb", color:"#92400e",
//                           border:"1px solid #fde68a", borderRadius:20,
//                           padding:"6px 14px", fontSize:12, fontWeight:600 }}>
//                         <AlertCircle size={13}/> Processing…
//                       </div>
//                 }
//             </div>

//             {/* ── KPIs ─────────────────────────────────────────────────────── */}
//             <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)",
//                 gap:14, marginBottom:20 }}>
//                 <KpiCard value={stats.totalImages??missionFiles.length}
//                     label="Total Frames"
//                     sub={`${repFiles.length} representative frames`}
//                     icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>}
//                     color="#3b82f6"/>
//                 <KpiCard value={totalInstances}
//                     label="Unique Objects"
//                     sub="spatial instances detected"
//                     icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/></svg>}
//                     color="#f57c00"/>
//                 <KpiCard value={`${avgConf}%`}
//                     label="Avg Confidence"
//                     sub="across unique objects"
//                     icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>}
//                     color="#10b981"/>
//                 <KpiCard value={`${dedupRate}%`}
//                     label="Dedup Rate"
//                     sub={`${stats.rawDetections??0} raw → ${totalInstances} unique`}
//                     icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>}
//                     color="#8b5cf6"/>
//             </div>

//             {/* ── Main layout: splat + right panel ─────────────────────────── */}
//             <div style={{ display:"grid", gridTemplateColumns:"1fr 360px",
//                 gap:18, marginBottom:20 }}>

//                 {/* 3D Splat */}
//                 <div style={{ background:"#fff", borderRadius:16, overflow:"hidden",
//                     border:"1px solid #e2e8f0",
//                     boxShadow:"0 1px 4px rgba(0,0,0,0.05)" }}>
//                     {projectID && (
//                         <PlyView plyurl={projectID} ref={plyRef} height="520px"/>
//                     )}
//                 </div>

//                 {/* Right: spatial map + class bars */}
//                 <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
//                     <div style={{ background:"#fff", borderRadius:14, padding:"16px 18px",
//                         border:"1px solid #e2e8f0",
//                         boxShadow:"0 1px 4px rgba(0,0,0,0.05)" }}>
//                         <div style={{ fontSize:10, fontWeight:700, color:"#94a3b8",
//                             letterSpacing:"0.08em", marginBottom:10 }}>SPATIAL MAP</div>
//                         <SpatialMap spatialObjects={spatialObjects}
//                             activeId={activeNoteId}
//                             onSelect={obj=>{setActiveNoteId(obj.id);}}/>
//                     </div>

//                     <div style={{ background:"#fff", borderRadius:14, padding:"16px 18px",
//                         border:"1px solid #e2e8f0",
//                         boxShadow:"0 1px 4px rgba(0,0,0,0.05)", flex:1,
//                         overflow:"hidden" }}>
//                         <div style={{ fontSize:10, fontWeight:700, color:"#94a3b8",
//                             letterSpacing:"0.08em", marginBottom:10 }}>
//                             CLASS DISTRIBUTION</div>
//                         <div style={{ overflowY:"auto", maxHeight:220 }}>
//                             {Object.entries(objectSummary)
//                                 .sort(([,a],[,b])=>b-a)
//                                 .map(([cls,count])=>{
//                                     const maxCount=Math.max(...Object.values(objectSummary));
//                                     const c=cat(cls);
//                                     return (
//                                         <div key={cls} style={{
//                                             display:"flex", alignItems:"center", gap:8,
//                                             padding:"5px 0",
//                                             borderBottom:"1px solid #f8fafc",
//                                             cursor:"pointer",
//                                         }}
//                                             onClick={()=>setFilterClass(filterClass===cls?null:cls)}
//                                         >
//                                             <div style={{ width:7, height:7, borderRadius:"50%",
//                                                 background:c.dot, flexShrink:0 }}/>
//                                             <div style={{ flex:1, minWidth:0 }}>
//                                                 <div style={{ display:"flex",
//                                                     justifyContent:"space-between",
//                                                     marginBottom:3 }}>
//                                                     <span style={{ textTransform:"capitalize",
//                                                         fontSize:11, fontWeight:600,
//                                                         color:"#0f172a" }}>{cls}</span>
//                                                     <span style={{ fontSize:10,
//                                                         color:"#64748b" }}>
//                                                         {count}×
//                                                     </span>
//                                                 </div>
//                                                 <div style={{ height:3, background:"#f1f5f9",
//                                                     borderRadius:10, overflow:"hidden" }}>
//                                                     <div style={{ height:"100%",
//                                                         borderRadius:10, background:c.dot,
//                                                         width:`${(count/maxCount)*100}%` }}/>
//                                                 </div>
//                                             </div>
//                                         </div>
//                                     );
//                                 })
//                             }
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             {/* ── Tabs ──────────────────────────────────────────────────────── */}
//             <div style={{ background:"#fff", borderRadius:16,
//                 border:"1px solid #e2e8f0",
//                 boxShadow:"0 1px 4px rgba(0,0,0,0.05)", overflow:"hidden" }}>

//                 {/* Tab bar */}
//                 <div style={{ display:"flex", alignItems:"center",
//                     justifyContent:"space-between",
//                     padding:"12px 18px", borderBottom:"1px solid #f1f5f9", gap:12 }}>
//                     <div style={{ display:"flex", gap:4 }}>
//                         {[
//                             { id:"fieldnotes", label:`Field Notes (${filtered.length})` },
//                             { id:"frames",     label:`Detection Frames (${repFiles.length})` },
//                         ].map(tab=>(
//                             <button key={tab.id} onClick={()=>setActiveTab(tab.id)} style={{
//                                 background:activeTab===tab.id?"#f57c00":"transparent",
//                                 color:activeTab===tab.id?"#fff":"#64748b",
//                                 border:"none", borderRadius:8, padding:"7px 16px",
//                                 fontSize:13, fontWeight:600, cursor:"pointer",
//                                 transition:"all 0.15s",
//                             }}>{tab.label}</button>
//                         ))}
//                     </div>

//                     {activeTab==="fieldnotes" && (
//                         <div style={{ display:"flex", flexWrap:"wrap", gap:5,
//                             flex:1, justifyContent:"flex-end" }}>
//                             {filterClass && (
//                                 <button onClick={()=>setFilterClass(null)} style={{
//                                     display:"flex", alignItems:"center", gap:4,
//                                     background:"#fef2e8", color:"#f57c00",
//                                     border:"1px solid #fed7aa",
//                                     borderRadius:20, padding:"3px 10px",
//                                     fontSize:11, fontWeight:600, cursor:"pointer",
//                                 }}>
//                                     <X size={10}/> Clear
//                                 </button>
//                             )}
//                             {allClasses.map(cls=>{
//                                 const c=cat(cls);
//                                 const active=filterClass===cls;
//                                 return (
//                                     <button key={cls}
//                                         onClick={()=>setFilterClass(active?null:cls)}
//                                         style={{
//                                             background:active?c.dot:c.bg,
//                                             color:active?"#fff":c.text,
//                                             border:`1px solid ${active?c.dot:c.border}`,
//                                             borderRadius:20, padding:"3px 10px",
//                                             fontSize:11, fontWeight:600,
//                                             cursor:"pointer",
//                                             textTransform:"capitalize",
//                                             transition:"all 0.15s",
//                                         }}>
//                                         {cls}
//                                         <span style={{ marginLeft:4, opacity:0.7 }}>
//                                             {objectSummary[cls]??1}
//                                         </span>
//                                     </button>
//                                 );
//                             })}
//                         </div>
//                     )}
//                 </div>

//                 {/* Tab content */}
//                 <div style={{ padding:18 }}>

//                     {/* ── Field Notes ───────────────────────────────────────── */}
//                     {activeTab==="fieldnotes" && (
//                         filtered.length===0
//                             ? <div style={{ textAlign:"center", color:"#94a3b8",
//                                   padding:"40px 0", fontSize:14 }}>
//                                 No detections yet — YOLO pipeline still running
//                               </div>
//                             : <div style={{
//                                 display:"grid",
//                                 gridTemplateColumns:"repeat(auto-fill, minmax(260px,1fr))",
//                                 gap:10,
//                               }}>
//                                 {[...filtered]
//                                     .sort((a,b)=>b.confidence-a.confidence)
//                                     .map(obj=>(
//                                         <FieldNoteCard
//                                             key={obj.id}
//                                             obj={obj}
//                                             missionId={mission?._id?.$oid ?? projectID}
//                                             active={obj.id===activeNoteId}
//                                             onClick={()=>handleNoteActivate(obj)}
//                                         />
//                                     ))
//                                 }
//                               </div>
//                     )}

//                     {/* ── Detection Frames table ────────────────────────────── */}
//                     {activeTab==="frames" && (
//                         <div style={{ overflowX:"auto" }}>
//                             <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
//                                 <thead>
//                                     <tr style={{ borderBottom:"2px solid #f1f5f9" }}>
//                                         {["Image","Objects Detected","Best Confidence","Uploaded"]
//                                             .map(h=>(
//                                                 <th key={h} style={{ textAlign:"left",
//                                                     padding:"8px 12px", fontSize:10,
//                                                     fontWeight:700, color:"#94a3b8",
//                                                     letterSpacing:"0.07em",
//                                                     textTransform:"uppercase" }}>{h}</th>
//                                             ))}
//                                     </tr>
//                                 </thead>
//                                 <tbody>
//                                     {[...repFiles]
//                                         .sort((a,b)=>(b.detections||[]).length-(a.detections||[]).length)
//                                         .map((file,i)=>{
//                                             const dets=file.detections||[];
//                                             const maxConf=Math.max(...dets.map(d=>d.confidence));
//                                             const cls=[...new Set(dets.map(d=>d.class))];
//                                             return (
//                                                 <tr key={i}
//                                                     style={{ borderBottom:"1px solid #f8fafc" }}
//                                                     onMouseEnter={e=>e.currentTarget.style.background="#f8fafc"}
//                                                     onMouseLeave={e=>e.currentTarget.style.background=""}>
//                                                     <td style={{ padding:"9px 12px" }}>
//                                                         <div style={{ display:"flex",
//                                                             alignItems:"center", gap:8 }}>
//                                                             <div style={{ width:7, height:7,
//                                                                 borderRadius:"50%",
//                                                                 background:"#f57c00",
//                                                                 flexShrink:0 }}/>
//                                                             <span style={{ fontWeight:600,
//                                                                 color:"#0f172a" }}>
//                                                                 {file.fileName}
//                                                             </span>
//                                                         </div>
//                                                     </td>
//                                                     <td style={{ padding:"9px 12px" }}>
//                                                         <div style={{ display:"flex",
//                                                             flexWrap:"wrap", gap:4 }}>
//                                                             {cls.map(c=>{
//                                                                 const col=cat(c);
//                                                                 return (
//                                                                     <span key={c} style={{
//                                                                         background:col.bg,
//                                                                         color:col.text,
//                                                                         border:`1px solid ${col.border}`,
//                                                                         borderRadius:20,
//                                                                         padding:"2px 9px",
//                                                                         fontSize:11, fontWeight:600,
//                                                                         textTransform:"capitalize",
//                                                                     }}>{c}</span>
//                                                                 );
//                                                             })}
//                                                         </div>
//                                                     </td>
//                                                     <td style={{ padding:"9px 12px" }}>
//                                                         <span style={{
//                                                             background:confBg(maxConf),
//                                                             color:confCol(maxConf),
//                                                             border:`1px solid ${confCol(maxConf)}30`,
//                                                             borderRadius:20,
//                                                             padding:"3px 10px",
//                                                             fontSize:11, fontWeight:700,
//                                                         }}>
//                                                             {(maxConf*100).toFixed(1)}%
//                                                         </span>
//                                                     </td>
//                                                     <td style={{ padding:"9px 12px",
//                                                         color:"#94a3b8", fontSize:11 }}>
//                                                         {file.uploadedAt
//                                                             ? new Date(file.uploadedAt).toLocaleString()
//                                                             : "—"}
//                                                     </td>
//                                                 </tr>
//                                             );
//                                         })}
//                                 </tbody>
//                             </table>
//                         </div>
//                     )}
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default MissionDashboard;


import React, { useRef, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { MapIcon, Clock, CheckCircle, AlertCircle, X, ChevronRight } from 'lucide-react';
import PlyView from '../../components/projects/PlyView';
import { useGetMissionDetailsQuery } from '../../services/missions/missionService';

// ─────────────────────────────────────────────────────────────────────────────
// Colour system
// ─────────────────────────────────────────────────────────────────────────────
const CAT = {
    person:{bg:"#eff6ff",border:"#bfdbfe",text:"#1d4ed8",dot:"#3b82f6"},
    dog:{bg:"#eff6ff",border:"#bfdbfe",text:"#1d4ed8",dot:"#3b82f6"},
    bird:{bg:"#eff6ff",border:"#bfdbfe",text:"#1d4ed8",dot:"#3b82f6"},
    horse:{bg:"#eff6ff",border:"#bfdbfe",text:"#1d4ed8",dot:"#3b82f6"},
    chair:{bg:"#fff7ed",border:"#fed7aa",text:"#c2410c",dot:"#f97316"},
    "dining table":{bg:"#fff7ed",border:"#fed7aa",text:"#c2410c",dot:"#f97316"},
    couch:{bg:"#fff7ed",border:"#fed7aa",text:"#c2410c",dot:"#f97316"},
    bed:{bg:"#fff7ed",border:"#fed7aa",text:"#c2410c",dot:"#f97316"},
    tv:{bg:"#f5f3ff",border:"#ddd6fe",text:"#6d28d9",dot:"#8b5cf6"},
    keyboard:{bg:"#f5f3ff",border:"#ddd6fe",text:"#6d28d9",dot:"#8b5cf6"},
    mouse:{bg:"#f5f3ff",border:"#ddd6fe",text:"#6d28d9",dot:"#8b5cf6"},
    car:{bg:"#ecfdf5",border:"#a7f3d0",text:"#065f46",dot:"#10b981"},
    book:{bg:"#f0fdf4",border:"#bbf7d0",text:"#14532d",dot:"#22c55e"},
    kite:{bg:"#fdf4ff",border:"#f0abfc",text:"#7e22ce",dot:"#c026d3"},
    banana:{bg:"#fefce8",border:"#fde68a",text:"#92400e",dot:"#f59e0b"},
};
const DEF = {bg:"#f8fafc",border:"#cbd5e1",text:"#475569",dot:"#64748b"};
const cat = cls => CAT[cls?.toLowerCase()] ?? DEF;

function confCol(c){ return c>=0.8?"#16a34a":c>=0.5?"#d97706":"#dc2626"; }
function confBg(c){  return c>=0.8?"rgba(22,163,74,0.1)":c>=0.5?"rgba(217,119,6,0.1)":"rgba(220,38,38,0.1)"; }
const fmt = (n) => typeof n==="number" ? n.toFixed(2) : "—";

// ─────────────────────────────────────────────────────────────────────────────
// KPI Card
// ─────────────────────────────────────────────────────────────────────────────
function KpiCard({ value, label, sub, icon, color="#f57c00" }) {
    return (
        <div style={{
            background:"#fff", borderRadius:14, padding:"18px 20px",
            border:"1px solid #f1f5f9", boxShadow:"0 1px 4px rgba(0,0,0,0.05)",
        }}>
            <div style={{ display:"flex", alignItems:"center",
                justifyContent:"space-between", marginBottom:8 }}>
                <span style={{ fontSize:10, fontWeight:700, color:"#94a3b8",
                    letterSpacing:"0.09em", textTransform:"uppercase" }}>{label}</span>
                <div style={{ background:`${color}14`, color,
                    borderRadius:8, padding:"5px 6px",
                    display:"flex", alignItems:"center" }}>{icon}</div>
            </div>
            <div style={{ fontSize:32, fontWeight:800, color:"#0f172a", lineHeight:1 }}>{value}</div>
            {sub && <div style={{ fontSize:11, color:"#94a3b8", marginTop:4 }}>{sub}</div>}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Top-down spatial map SVG
// ─────────────────────────────────────────────────────────────────────────────
function SpatialMap({ spatialObjects, activeId, onSelect }) {
    const objs = spatialObjects.filter(o=>o.estimatedPosition);
    const W=400, H=200, pad=24;
    if (!objs.length) return (
        <div style={{ height:200, display:"flex", alignItems:"center",
            justifyContent:"center", color:"#94a3b8", fontSize:12 }}>
            3D positions unavailable — cameras.json was not found during processing
        </div>
    );
    const xs=[...objs.map(o=>o.estimatedPosition.x)];
    const zs=[...objs.map(o=>o.estimatedPosition.z)];
    const [minX,maxX]=[Math.min(...xs), Math.max(...xs)||1];
    const [minZ,maxZ]=[Math.min(...zs), Math.max(...zs)||1];
    const toSvg=(x,z)=>[
        pad+((x-minX)/(maxX-minX||1))*(W-pad*2),
        pad+((z-minZ)/(maxZ-minZ||1))*(H-pad*2),
    ];

    return (
        <div>
            <div style={{ fontSize:9, color:"#94a3b8", marginBottom:6,
                letterSpacing:"0.07em", fontWeight:700 }}>
                TOP-DOWN · ESTIMATED OBJECT POSITIONS
            </div>
            <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{
                borderRadius:10,
                background:"linear-gradient(135deg,#f8fafc,#f1f5f9)",
            }}>
                {[0.25,0.5,0.75].map(t=>(
                    <g key={t}>
                        <line x1={pad+t*(W-pad*2)} y1={pad} x2={pad+t*(W-pad*2)} y2={H-pad}
                            stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3"/>
                        <line x1={pad} y1={pad+t*(H-pad*2)} x2={W-pad} y2={pad+t*(H-pad*2)}
                            stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3"/>
                    </g>
                ))}
                {objs.map(obj=>{
                    const [cx,cy]=toSvg(obj.estimatedPosition.x, obj.estimatedPosition.z);
                    const c=cat(obj.class).dot;
                    const r=5+Math.min(obj.seenFromCount,8)*0.7;
                    const active=obj.id===activeId;
                    return (
                        <g key={obj.id} onClick={()=>onSelect(obj)}
                            style={{ cursor:"pointer" }}>
                            <circle cx={cx} cy={cy} r={r+5} fill={c} opacity={active?0.3:0.1}/>
                            <circle cx={cx} cy={cy} r={r}
                                fill={c} opacity={active?1:0.8}
                                stroke={active?"white":"none"} strokeWidth={active?1.5:0}/>
                            <text x={cx} y={cy+r+9} textAnchor="middle"
                                fontSize="7" fill="#64748b" fontWeight="600">
                                {obj.class.slice(0,6)}
                            </text>
                        </g>
                    );
                })}
            </svg>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Field Note Card
// ─────────────────────────────────────────────────────────────────────────────
function FieldNoteCard({ obj, missionId, active, onClick }) {
    const c = cat(obj.class);
    const p = obj.estimatedPosition;
    return (
        <div onClick={onClick} style={{
            background:active?c.bg:"#fff",
            borderRadius:12, padding:"12px 14px",
            border:`1px solid ${active?c.border:"#f1f5f9"}`,
            cursor:"pointer", transition:"all 0.15s",
            boxShadow: active?"0 2px 10px rgba(0,0,0,0.08)":"0 1px 3px rgba(0,0,0,0.04)",
        }}>
            <div style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
                {/* Pin icon */}
                <div style={{
                    width:32, height:32, borderRadius:9,
                    background:`${c.dot}18`, border:`1px solid ${c.dot}33`,
                    display:"flex", alignItems:"center", justifyContent:"center",
                    flexShrink:0,
                }}>
                    <svg width="16" height="16" viewBox="0 0 24 24"
                        fill={c.dot} stroke={c.dot} strokeWidth="0.5">
                        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
                        <circle cx="12" cy="9" r="2.5" fill="white"/>
                    </svg>
                </div>

                <div style={{ flex:1, minWidth:0 }}>
                    {/* Class + confidence */}
                    <div style={{ display:"flex", justifyContent:"space-between",
                        alignItems:"center", marginBottom:3 }}>
                        <span style={{
                            textTransform:"capitalize", fontSize:13,
                            fontWeight:700, color:"#0f172a",
                        }}>{obj.class}</span>
                        <span style={{
                            background:confBg(obj.confidence),
                            color:confCol(obj.confidence),
                            border:`1px solid ${confCol(obj.confidence)}30`,
                            borderRadius:20, padding:"1px 8px",
                            fontSize:10, fontWeight:700, flexShrink:0,
                        }}>
                            {(obj.confidence*100).toFixed(1)}%
                        </span>
                    </div>

                    {/* Object ID + frame count */}
                    <div style={{ display:"flex", gap:8, marginBottom:4 }}>
                        <span style={{
                            background:c.bg, color:c.text, border:`1px solid ${c.border}`,
                            borderRadius:10, padding:"1px 7px", fontSize:9, fontWeight:700,
                        }}>{obj.id}</span>
                        <span style={{ fontSize:10, color:"#94a3b8" }}>
                            👁 {obj.seenFromCount} frame{obj.seenFromCount!==1?"s":""}
                        </span>
                    </div>

                    {/* 3D coordinates */}
                    {p ? (
                        <div style={{
                            background:"rgba(0,0,0,0.03)", borderRadius:7,
                            padding:"5px 8px", fontSize:9,
                            color:"#64748b", fontFamily:"monospace",
                        }}>
                            x:{fmt(p.x)} · y:{fmt(p.y)} · z:{fmt(p.z)}
                        </div>
                    ) : (
                        <div style={{ fontSize:9, color:"#94a3b8" }}>
                            📷 {obj.representativeFrame}
                        </div>
                    )}
                </div>

                <ChevronRight size={14} color={active?c.dot:"#cbd5e1"}
                    style={{ flexShrink:0, marginTop:8 }}/>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Dashboard
// ─────────────────────────────────────────────────────────────────────────────
const MissionDashboard = () => {
    const plyRef        = useRef(null);
    const { projectID } = useParams();
    const [filterClass, setFilterClass] = useState(null);
    const [activeTab,   setActiveTab]   = useState("fieldnotes");
    const [activeNoteId,setActiveNoteId]= useState(null);

    const { data, isLoading } = useGetMissionDetailsQuery(projectID, { skip: !projectID });
    const mission = data?.result;

    const spatialObjects = mission?.spatialObjects ?? [];
    const objectSummary  = mission?.objectSummary  ?? {};
    const stats          = mission?.pipelineStats   ?? {};
    const missionFiles   = mission?.missionFiles    ?? [];
    const repFiles       = missionFiles.filter(f=>(f.detections||[]).length>0);

    const uploadedAt = missionFiles[0]?.uploadedAt
        ? new Date(missionFiles[0].uploadedAt).toLocaleString("en-GB",{
            day:"2-digit",month:"2-digit",year:"numeric",
            hour:"2-digit",minute:"2-digit",second:"2-digit"})
        : "—";

    const allClasses = useMemo(()=>
        [...new Set(spatialObjects.map(o=>o.class))].sort(),
    [spatialObjects]);

    const filtered = filterClass
        ? spatialObjects.filter(o=>o.class===filterClass)
        : spatialObjects;

    const totalInstances = Object.values(objectSummary).reduce((s,v)=>s+v,0);
    const avgConf = spatialObjects.length
        ? (spatialObjects.reduce((s,o)=>s+o.confidence,0)/spatialObjects.length*100).toFixed(1)
        : 0;
    const dedupRate = stats.rawDetections>0
        ? Math.round((1-spatialObjects.length/stats.rawDetections)*100)
        : 0;

    // ─────────────────────────────────────────────────────────────────────────
    // handleNoteActivate
    //
    // BUG FIX: The old code called `plyRef.current?.flyToObject(...)` but
    // PlyView's useImperativeHandle only exposed `forceResize` and `syncingRef`.
    // `flyToObject` did not exist on the ref, so the call silently did nothing
    // and the 3D camera never moved.
    //
    // FIX: PlyView now exposes `flyToObject` which:
    //   1. Accepts raw COLMAP coordinates
    //   2. Applies gsToWorld() internally (same transform used for 3D pins)
    //   3. Animates the camera to a third-person view of the object
    // ─────────────────────────────────────────────────────────────────────────
    const handleNoteActivate = (obj) => {
        setActiveNoteId(obj.id);
        if (obj.estimatedPosition && plyRef.current?.flyToObject) {
            plyRef.current.flyToObject(obj.estimatedPosition);
        }
    };

    if (isLoading) return (
        <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"60vh" }}>
            <div style={{ textAlign:"center" }}>
                <div className="spinner-border text-primary mb-3"/>
                <div style={{ color:"#64748b" }}>Loading…</div>
            </div>
        </div>
    );

    return (
        <div style={{ padding:"24px 28px", background:"#f8fafc", minHeight:"100vh" }}>

            {/* ── Header ────────────────────────────────────────────────────── */}
            <div style={{ display:"flex", justifyContent:"space-between",
                alignItems:"center", marginBottom:20 }}>
                <div style={{ display:"flex", alignItems:"center", gap:14 }}>
                    <div style={{ background:"#fff", border:"1px solid #e2e8f0",
                        borderRadius:12, padding:"10px", color:"#f57c00",
                        boxShadow:"0 1px 3px rgba(0,0,0,0.07)" }}>
                        <MapIcon size={22}/>
                    </div>
                    <div>
                        <h4 style={{ margin:0, fontWeight:800, color:"#0f172a", fontSize:20 }}>
                            {mission?.name ?? "Mission"}
                            <span style={{ color:"#94a3b8", fontWeight:400,
                                fontSize:15, marginLeft:8 }}>DASHBOARD</span>
                        </h4>
                        <div style={{ display:"flex", alignItems:"center", gap:6,
                            fontSize:12, color:"#94a3b8", marginTop:2 }}>
                            <Clock size={11}/> {uploadedAt}
                        </div>
                    </div>
                </div>
                {spatialObjects.length>0
                    ? <div style={{ display:"flex", alignItems:"center", gap:6,
                          background:"#f0fdf4", color:"#15803d",
                          border:"1px solid #bbf7d0", borderRadius:20,
                          padding:"6px 14px", fontSize:12, fontWeight:600 }}>
                        <CheckCircle size={13}/> YOLO Complete
                      </div>
                    : <div style={{ display:"flex", alignItems:"center", gap:6,
                          background:"#fffbeb", color:"#92400e",
                          border:"1px solid #fde68a", borderRadius:20,
                          padding:"6px 14px", fontSize:12, fontWeight:600 }}>
                        <AlertCircle size={13}/> Processing…
                      </div>
                }
            </div>

            {/* ── KPIs ─────────────────────────────────────────────────────── */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)",
                gap:14, marginBottom:20 }}>
                <KpiCard value={stats.totalImages??missionFiles.length}
                    label="Total Frames"
                    sub={`${repFiles.length} representative frames`}
                    icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>}
                    color="#3b82f6"/>
                <KpiCard value={totalInstances}
                    label="Unique Objects"
                    sub="spatial instances detected"
                    icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/></svg>}
                    color="#f57c00"/>
                <KpiCard value={`${avgConf}%`}
                    label="Avg Confidence"
                    sub="across unique objects"
                    icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>}
                    color="#10b981"/>
                <KpiCard value={`${dedupRate}%`}
                    label="Dedup Rate"
                    sub={`${stats.rawDetections??0} raw → ${totalInstances} unique`}
                    icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>}
                    color="#8b5cf6"/>
            </div>

            {/* ── Main layout: splat + right panel ─────────────────────────── */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 360px",
                gap:18, marginBottom:20 }}>

                {/* 3D Splat */}
                <div style={{ background:"#fff", borderRadius:16, overflow:"hidden",
                    border:"1px solid #e2e8f0",
                    boxShadow:"0 1px 4px rgba(0,0,0,0.05)" }}>
                    {projectID && (
                        <PlyView plyurl={projectID} ref={plyRef} height="520px"/>
                    )}
                </div>

                {/* Right: spatial map + class bars */}
                <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                    <div style={{ background:"#fff", borderRadius:14, padding:"16px 18px",
                        border:"1px solid #e2e8f0",
                        boxShadow:"0 1px 4px rgba(0,0,0,0.05)" }}>
                        <div style={{ fontSize:10, fontWeight:700, color:"#94a3b8",
                            letterSpacing:"0.08em", marginBottom:10 }}>SPATIAL MAP</div>
                        <SpatialMap spatialObjects={spatialObjects}
                            activeId={activeNoteId}
                            onSelect={obj=>{
                                setActiveNoteId(obj.id);
                                handleNoteActivate(obj);
                            }}/>
                    </div>

                    <div style={{ background:"#fff", borderRadius:14, padding:"16px 18px",
                        border:"1px solid #e2e8f0",
                        boxShadow:"0 1px 4px rgba(0,0,0,0.05)", flex:1,
                        overflow:"hidden" }}>
                        <div style={{ fontSize:10, fontWeight:700, color:"#94a3b8",
                            letterSpacing:"0.08em", marginBottom:10 }}>
                            CLASS DISTRIBUTION</div>
                        <div style={{ overflowY:"auto", maxHeight:220 }}>
                            {Object.entries(objectSummary)
                                .sort(([,a],[,b])=>b-a)
                                .map(([cls,count])=>{
                                    const maxCount=Math.max(...Object.values(objectSummary));
                                    const c=cat(cls);
                                    return (
                                        <div key={cls} style={{
                                            display:"flex", alignItems:"center", gap:8,
                                            padding:"5px 0",
                                            borderBottom:"1px solid #f8fafc",
                                            cursor:"pointer",
                                        }}
                                            onClick={()=>setFilterClass(filterClass===cls?null:cls)}
                                        >
                                            <div style={{ width:7, height:7, borderRadius:"50%",
                                                background:c.dot, flexShrink:0 }}/>
                                            <div style={{ flex:1, minWidth:0 }}>
                                                <div style={{ display:"flex",
                                                    justifyContent:"space-between",
                                                    marginBottom:3 }}>
                                                    <span style={{ textTransform:"capitalize",
                                                        fontSize:11, fontWeight:600,
                                                        color:"#0f172a" }}>{cls}</span>
                                                    <span style={{ fontSize:10,
                                                        color:"#64748b" }}>
                                                        {count}×
                                                    </span>
                                                </div>
                                                <div style={{ height:3, background:"#f1f5f9",
                                                    borderRadius:10, overflow:"hidden" }}>
                                                    <div style={{ height:"100%",
                                                        borderRadius:10, background:c.dot,
                                                        width:`${(count/maxCount)*100}%` }}/>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            }
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Tabs ──────────────────────────────────────────────────────── */}
            <div style={{ background:"#fff", borderRadius:16,
                border:"1px solid #e2e8f0",
                boxShadow:"0 1px 4px rgba(0,0,0,0.05)", overflow:"hidden" }}>

                {/* Tab bar */}
                <div style={{ display:"flex", alignItems:"center",
                    justifyContent:"space-between",
                    padding:"12px 18px", borderBottom:"1px solid #f1f5f9", gap:12 }}>
                    <div style={{ display:"flex", gap:4 }}>
                        {[
                            { id:"fieldnotes", label:`Field Notes (${filtered.length})` },
                            { id:"frames",     label:`Detection Frames (${repFiles.length})` },
                        ].map(tab=>(
                            <button key={tab.id} onClick={()=>setActiveTab(tab.id)} style={{
                                background:activeTab===tab.id?"#f57c00":"transparent",
                                color:activeTab===tab.id?"#fff":"#64748b",
                                border:"none", borderRadius:8, padding:"7px 16px",
                                fontSize:13, fontWeight:600, cursor:"pointer",
                                transition:"all 0.15s",
                            }}>{tab.label}</button>
                        ))}
                    </div>

                    {activeTab==="fieldnotes" && (
                        <div style={{ display:"flex", flexWrap:"wrap", gap:5,
                            flex:1, justifyContent:"flex-end" }}>
                            {filterClass && (
                                <button onClick={()=>setFilterClass(null)} style={{
                                    display:"flex", alignItems:"center", gap:4,
                                    background:"#fef2e8", color:"#f57c00",
                                    border:"1px solid #fed7aa",
                                    borderRadius:20, padding:"3px 10px",
                                    fontSize:11, fontWeight:600, cursor:"pointer",
                                }}>
                                    <X size={10}/> Clear
                                </button>
                            )}
                            {allClasses.map(cls=>{
                                const c=cat(cls);
                                const active=filterClass===cls;
                                return (
                                    <button key={cls}
                                        onClick={()=>setFilterClass(active?null:cls)}
                                        style={{
                                            background:active?c.dot:c.bg,
                                            color:active?"#fff":c.text,
                                            border:`1px solid ${active?c.dot:c.border}`,
                                            borderRadius:20, padding:"3px 10px",
                                            fontSize:11, fontWeight:600,
                                            cursor:"pointer",
                                            textTransform:"capitalize",
                                            transition:"all 0.15s",
                                        }}>
                                        {cls}
                                        <span style={{ marginLeft:4, opacity:0.7 }}>
                                            {objectSummary[cls]??1}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Tab content */}
                <div style={{ padding:18 }}>

                    {/* ── Field Notes ───────────────────────────────────────── */}
                    {activeTab==="fieldnotes" && (
                        filtered.length===0
                            ? <div style={{ textAlign:"center", color:"#94a3b8",
                                  padding:"40px 0", fontSize:14 }}>
                                No detections yet — YOLO pipeline still running
                              </div>
                            : <div style={{
                                display:"grid",
                                gridTemplateColumns:"repeat(auto-fill, minmax(260px,1fr))",
                                gap:10,
                              }}>
                                {[...filtered]
                                    .sort((a,b)=>b.confidence-a.confidence)
                                    .map(obj=>(
                                        <FieldNoteCard
                                            key={obj.id}
                                            obj={obj}
                                            missionId={mission?._id?.$oid ?? projectID}
                                            active={obj.id===activeNoteId}
                                            onClick={()=>handleNoteActivate(obj)}
                                        />
                                    ))
                                }
                              </div>
                    )}

                    {/* ── Detection Frames table ────────────────────────────── */}
                    {activeTab==="frames" && (
                        <div style={{ overflowX:"auto" }}>
                            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                                <thead>
                                    <tr style={{ borderBottom:"2px solid #f1f5f9" }}>
                                        {["Image","Objects Detected","Best Confidence","Uploaded"]
                                            .map(h=>(
                                                <th key={h} style={{ textAlign:"left",
                                                    padding:"8px 12px", fontSize:10,
                                                    fontWeight:700, color:"#94a3b8",
                                                    letterSpacing:"0.07em",
                                                    textTransform:"uppercase" }}>{h}</th>
                                            ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {[...repFiles]
                                        .sort((a,b)=>(b.detections||[]).length-(a.detections||[]).length)
                                        .map((file,i)=>{
                                            const dets=file.detections||[];
                                            const maxConf=Math.max(...dets.map(d=>d.confidence));
                                            const cls=[...new Set(dets.map(d=>d.class))];
                                            return (
                                                <tr key={i}
                                                    style={{ borderBottom:"1px solid #f8fafc" }}
                                                    onMouseEnter={e=>e.currentTarget.style.background="#f8fafc"}
                                                    onMouseLeave={e=>e.currentTarget.style.background=""}>
                                                    <td style={{ padding:"9px 12px" }}>
                                                        <div style={{ display:"flex",
                                                            alignItems:"center", gap:8 }}>
                                                            <div style={{ width:7, height:7,
                                                                borderRadius:"50%",
                                                                background:"#f57c00",
                                                                flexShrink:0 }}/>
                                                            <span style={{ fontWeight:600,
                                                                color:"#0f172a" }}>
                                                                {file.fileName}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td style={{ padding:"9px 12px" }}>
                                                        <div style={{ display:"flex",
                                                            flexWrap:"wrap", gap:4 }}>
                                                            {cls.map(c=>{
                                                                const col=cat(c);
                                                                return (
                                                                    <span key={c} style={{
                                                                        background:col.bg,
                                                                        color:col.text,
                                                                        border:`1px solid ${col.border}`,
                                                                        borderRadius:20,
                                                                        padding:"2px 9px",
                                                                        fontSize:11, fontWeight:600,
                                                                        textTransform:"capitalize",
                                                                    }}>{c}</span>
                                                                );
                                                            })}
                                                        </div>
                                                    </td>
                                                    <td style={{ padding:"9px 12px" }}>
                                                        <span style={{
                                                            background:confBg(maxConf),
                                                            color:confCol(maxConf),
                                                            border:`1px solid ${confCol(maxConf)}30`,
                                                            borderRadius:20,
                                                            padding:"3px 10px",
                                                            fontSize:11, fontWeight:700,
                                                        }}>
                                                            {(maxConf*100).toFixed(1)}%
                                                        </span>
                                                    </td>
                                                    <td style={{ padding:"9px 12px",
                                                        color:"#94a3b8", fontSize:11 }}>
                                                        {file.uploadedAt
                                                            ? new Date(file.uploadedAt).toLocaleString()
                                                            : "—"}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MissionDashboard;