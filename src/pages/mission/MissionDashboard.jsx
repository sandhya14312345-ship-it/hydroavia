
// //adding the full button functionlaity===========================================
// import React, { useEffect, useRef } from 'react';
// import {
//     Plane, CloudSun, Wind, Package, Box, Map as MapIcon,
//     ChevronRight, Info, Droplets, ArrowUpRight,
//     ArrowDownRight, Maximize2,
// } from 'lucide-react';
// import * as echarts from "echarts";
// import { useParams } from 'react-router-dom';

// import PlyView from '../../components/projects/PlyView';
// import { useGetMissionDetailsQuery } from '../../services/missions/missionService';
// //import { useGetMissionDetailsQuery } from '../../services/missionservice';

// // ─── Icon map: COCO class → Lucide icon ───────────────────────────────────────
// const CLASS_ICON_MAP = {
//     book:           <Package  size={14} className="me-2 text-info"      />,
//     chair:          <Box      size={14} className="me-2 text-warning"   />,
//     kite:           <Plane    size={14} className="me-2 text-primary"   />,
//     keyboard:       <Box      size={14} className="me-2 text-secondary" />,
//     cup:            <Droplets size={14} className="me-2 text-success"   />,
//     "dining table": <Box      size={14} className="me-2 text-danger"    />,
//     umbrella:       <Info     size={14} className="me-2 text-primary"   />,
//     bed:            <Box      size={14} className="me-2 text-secondary" />,
//     tv:             <Box      size={14} className="me-2 text-warning"   />,
// };
// const defaultIcon = <Info size={14} className="me-2 text-muted" />;

// // ─────────────────────────────────────────────────────────────────────────────
// const MissionDashboard = () => {
//     const heatmapRef = useRef(null);
//     const leftPlyRef = useRef(null);
//     const { projectID } = useParams();

//     // Real mission data
//     const { data: missionData, isLoading: missionLoading } =
//         useGetMissionDetailsQuery(projectID, { skip: !projectID });

//     const mission      = missionData?.result;
//     const objectCounts = mission?.AIDetectedMilestones?.Object ?? {};
//     const topObjects   = Object.entries(objectCounts)
//         .sort(([, a], [, b]) => b - a)
//         .slice(0, 6);

//     // ── Heatmap ───────────────────────────────────────────────────────────────
//     useEffect(() => {
//         if (!heatmapRef?.current) return;
//         const chart  = echarts.init(heatmapRef.current);
//         const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
//         const days   = ['M','T','W','T','F','S','S'];
//         const data   = [];
//         for (let m = 0; m < 12; m++)
//             for (let d = 0; d < 7; d++)
//                 data.push([m, d, Math.floor(Math.random() * 10)]);

//         chart.setOption({
//             tooltip: { position: 'top' },
//             grid: { height: '80%', top: '5%', bottom: '15%', left: '30px', right: '10px' },
//             xAxis: {
//                 type: 'category', data: months,
//                 splitArea: { show: false }, axisLine: { show: false }, axisTick: { show: false },
//                 axisLabel: { color: '#adb5bd', fontSize: 10 },
//             },
//             yAxis: {
//                 type: 'category', data: days,
//                 splitArea: { show: false }, axisLine: { show: false }, axisTick: { show: false },
//                 axisLabel: { color: '#adb5bd', fontSize: 10 },
//             },
//             visualMap: {
//                 min: 0, max: 10, show: false, orient: 'horizontal', left: 'center', bottom: '0%',
//                 inRange: { color: ['#f8f9fa','#d1e7dd','#48bb78','#2f855a'] },
//             },
//             series: [{
//                 name: 'Activity', type: 'heatmap', data,
//                 label: { show: false },
//                 itemStyle: { borderRadius: 3, borderWidth: 2, borderColor: '#fff' },
//             }],
//         });

//         const onResize = () => chart.resize();
//         window.addEventListener('resize', onResize);
//         return () => window.removeEventListener('resize', onResize);
//     }, []);

//     const syncLeftToRight = () => {};

//     // ─────────────────────────────────────────────────────────────────────────
//     return (
//         <div className="container-fluid pb-4">

//             {/* Header */}
//             <div className="d-flex justify-content-between align-items-center mb-4">
//                 <div className="d-flex align-items-center gap-3">
//                     <div className="bg-primary bg-opacity-10 p-2 rounded-3 text-primary">
//                         <MapIcon size={24} />
//                     </div>
//                     <div>
//                         <h4 className="fw-bold m-0 text-dark">
//                             {mission?.name ?? "HydroAvia"}{" "}
//                             <span className="text-muted fw-normal">DASHBOARD</span>
//                         </h4>
//                     </div>
//                 </div>
//             </div>

//             <div className="row g-4">

//                 {/* 3-D Splat – PlyView owns its own +/−/fullscreen buttons */}
//                 <div className="col-12 col-xl-8">
//                     <div className="card border-0 shadow-sm h-100 glass-card">
//                         <div className="p-1">
//                             {projectID && (
//                                 <PlyView
//                                     plyurl={projectID}
//                                     ref={leftPlyRef}
//                                     onViewChange={syncLeftToRight}
//                                     height="600px"
//                                 />
//                             )}
//                         </div>
//                     </div>
//                 </div>

//                 {/* Sidebar */}
//                 <div className="col-12 col-xl-4">
//                     {/* Daily Material Change */}
//                     <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 glass-card">
//                         <h6 className="fw-bold text-secondary small mb-4 text-uppercase">Daily Material Change</h6>
//                         <div className="vstack gap-3">
//                             {[
//                                 { name: 'Steel',  delta: '+ 4 Tons', pct: '+1.3%', trend: 'up',   icon: <Box      size={16} className="text-primary"   /> },
//                                 { name: 'Cement', delta: '+ 6 Tons', pct: '+2.1%', trend: 'up',   icon: <Package  size={16} className="text-info"      /> },
//                                 { name: 'Sand',   delta: '- 2 Tons', pct: '-2.3%', trend: 'down', icon: <Droplets size={16} className="text-warning"   /> },
//                                 { name: 'Gravel', delta: '+ 8 Tons', pct: '+3.1%', trend: 'up',   icon: <Info     size={16} className="text-secondary" /> },
//                             ].map((item, i) => (
//                                 <div key={i} className="d-flex justify-content-between align-items-center p-2 rounded-3">
//                                     <div className="d-flex align-items-center gap-3">
//                                         <div className="bg-light p-2 rounded-3">{item.icon}</div>
//                                         <span className="fw-bold text-dark small">{item.name}</span>
//                                     </div>
//                                     <div className="text-end">
//                                         <span className="small me-2 text-dark">{item.delta}</span>
//                                         <span className={`small fw-bold px-2 py-1 rounded-pill ${item.trend === 'up' ? 'bg-success bg-opacity-10 text-success' : 'bg-danger bg-opacity-10 text-danger'}`}>
//                                             {item.trend === 'up' ? <ArrowUpRight size={12} className="me-1" /> : <ArrowDownRight size={12} className="me-1" />}
//                                             {item.pct}
//                                         </span>
//                                     </div>
//                                 </div>
//                             ))}
//                         </div>
//                     </div>

//                     {/* Volumetric */}
//                     <div className="card border-0 shadow-sm rounded-4 p-4 glass-card">
//                         <h6 className="fw-bold text-secondary small mb-4 text-uppercase">
//                             Volumetric Analysis <span className="text-dark">SAND</span>
//                         </h6>
//                         <div className="mb-4 text-center">
//                             <div className="d-flex justify-content-center align-items-end gap-2 mb-2">
//                                 <span className="text-danger fw-bold display-6 mb-0">-20 <small className="fs-6">Tons</small></span>
//                                 <span className="badge bg-danger bg-opacity-10 text-danger rounded-pill mb-2">-7%</span>
//                             </div>
//                             <div className="px-3">
//                                 <div className="progress position-relative mb-2 overflow-visible" style={{ height: 12, borderRadius: 10 }}>
//                                     <div className="progress-bar bg-primary bg-opacity-20" style={{ width: '100%' }} />
//                                     <div className="position-absolute top-50 translate-middle bg-warning border border-4 border-white rounded-circle shadow-sm"
//                                         style={{ left: '85%', width: 24, height: 24 }} />
//                                 </div>
//                                 <div className="d-flex justify-content-between small fw-bold text-secondary">
//                                     <span>Current 170 Ton</span>
//                                     <span>Goal 190 Ton</span>
//                                 </div>
//                             </div>
//                         </div>
//                         <button className="btn btn-outline-primary btn-sm rounded-pill w-100 py-2 d-flex align-items-center justify-content-center gap-2">
//                             <Maximize2 size={14} /> View full analysis
//                         </button>
//                     </div>
//                 </div>

//                 {/* Heatmap */}
//                 <div className="col-12 col-xl-8">
//                     <div className="card border-0 shadow-sm rounded-4 overflow-hidden glass-card">
//                         <div className="card-header bg-white border-0 py-3 px-4 d-flex justify-content-between align-items-center">
//                             <h6 className="fw-bold m-0 text-dark">Building A Timelapse Activity Grid</h6>
//                             <div className="d-flex align-items-center gap-3">
//                                 <span className="small text-muted">Less</span>
//                                 <div className="d-flex gap-1">
//                                     {['bg-light','bg-success opacity-25','bg-success opacity-50','bg-success'].map((cls, i) => (
//                                         <div key={i} className={cls} style={{ width: 12, height: 12, borderRadius: 2 }} />
//                                     ))}
//                                 </div>
//                                 <span className="small text-muted">More</span>
//                             </div>
//                         </div>
//                         <div className="card-body p-4">
//                             <div ref={heatmapRef} style={{ height: 180, width: '100%' }} />
//                             <hr className="my-4 opacity-10" />
//                             <div className="row g-4 align-items-center">
//                                 <div className="col-md-6">
//                                     <div className="d-flex align-items-center gap-2 mb-3">
//                                         <span className="small fw-bold text-dark">Timeline Status</span>
//                                         <div className="flex-grow-1 border-top opacity-10" />
//                                         <span className="small text-muted">Apr 23, 2024</span>
//                                     </div>
//                                     <div className="vstack gap-2">
//                                         <div className="d-flex justify-content-between">
//                                             <span className="small text-muted">Expected Progress</span>
//                                             <span className="small fw-bold text-primary">31 Floors (100%)</span>
//                                         </div>
//                                         <div className="d-flex justify-content-between">
//                                             <span className="small text-muted">Current Achievement</span>
//                                             <span className="small fw-bold text-success">28 Floors (90%)</span>
//                                         </div>
//                                     </div>
//                                 </div>
//                                 <div className="col-md-6 border-start ps-4">
//                                     <div className="d-flex align-items-center gap-3">
//                                         <div className="bg-success bg-opacity-10 p-3 rounded-circle text-success shadow-sm">
//                                             <Box size={24} />
//                                         </div>
//                                         <div>
//                                             <p className="m-0 small text-muted">Building Velocity</p>
//                                             <h5 className="fw-bold m-0 text-dark">1 Floor / 6 Days</h5>
//                                         </div>
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                 </div>

//                 {/* Drone & Environmental */}
//                 <div className="col-12 col-xl-4">
//                     <div className="row g-4">
//                         <div className="col-12">
//                             <div className="card border-0 shadow-sm rounded-4 p-4 glass-card h-100">
//                                 <div className="d-flex justify-content-between align-items-center mb-4">
//                                     <h6 className="fw-bold text-secondary small text-uppercase m-0">Drone Logs</h6>
//                                     <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill fw-normal">Live</span>
//                                 </div>
//                                 <div className="vstack gap-3">
//                                     {[{ name: 'Flight HA-02', time: '10:45 AM - 10:55 AM' }, { name: 'Flight HA-07', time: '03:01 PM - 03:15 PM' }].map((f, i) => (
//                                         <div key={i} className="d-flex align-items-center gap-3 p-3 rounded-4 bg-white bg-opacity-50 border border-white">
//                                             <div className="bg-primary bg-opacity-10 p-2 rounded-3 text-primary"><Plane size={18} /></div>
//                                             <div className="small flex-grow-1">
//                                                 <p className="m-0 fw-bold text-dark">{f.name}</p>
//                                                 <span className="text-muted">{f.time}</span>
//                                             </div>
//                                             <ChevronRight size={16} className="text-muted" />
//                                         </div>
//                                     ))}
//                                 </div>
//                             </div>
//                         </div>
//                         <div className="col-6">
//                             <div className="card border-0 shadow-sm rounded-4 p-4 glass-card h-100 text-center">
//                                 <CloudSun size={32} className="text-warning mx-auto mb-2" />
//                                 <h3 className="fw-bold m-0 text-dark">33°C</h3>
//                                 <p className="small text-muted mb-0">Partly Cloudy</p>
//                             </div>
//                         </div>
//                         <div className="col-6">
//                             <div className="card border-0 shadow-sm rounded-4 p-4 glass-card h-100 text-center">
//                                 <div className="d-flex align-items-center justify-content-center gap-2 mb-2">
//                                     <Wind size={24} className="text-info" />
//                                     <span className="badge bg-success bg-opacity-10 text-success border-0 rounded-pill px-2" style={{ fontSize: 10 }}>Safe</span>
//                                 </div>
//                                 <h3 className="fw-bold m-0 text-dark">12 <small className="fs-6">m/s</small></h3>
//                                 <p className="small text-muted mb-0">Moderate</p>
//                             </div>
//                         </div>
//                     </div>
//                 </div>

//                 {/* AI Detected Milestones */}
//                 <div className="col-12">
//                     <div className="card border-0 shadow-sm rounded-4 p-4 glass-card">
//                         <div className="row align-items-center">
//                             <div className="col-lg-4">
//                                 <div className="d-flex align-items-center gap-3 mb-4">
//                                     <div className="bg-info bg-opacity-10 p-2 rounded-3 text-info"><Info size={20} /></div>
//                                     <h6 className="fw-bold m-0">AI Detected Milestones</h6>
//                                 </div>
//                                 {missionLoading ? (
//                                     <div className="text-muted small">Loading detections…</div>
//                                 ) : topObjects.length === 0 ? (
//                                     <div className="text-muted small">No detections yet</div>
//                                 ) : (
//                                     <div className="vstack gap-3">
//                                         {topObjects.map(([className, count], i) => (
//                                             <div key={i} className="d-flex justify-content-between align-items-center small">
//                                                 <span className="text-secondary">
//                                                     {CLASS_ICON_MAP[className] ?? defaultIcon}
//                                                     <span style={{ textTransform: "capitalize" }}>{className}</span>
//                                                 </span>
//                                                 <span className="fw-bold px-2 py-1 bg-light rounded text-dark">
//                                                     {String(count).padStart(2, "0")}
//                                                 </span>
//                                             </div>
//                                         ))}
//                                     </div>
//                                 )}
//                             </div>
//                             <div className="col-lg-8 border-start ps-lg-5 mt-4 mt-lg-0">
//                                 <div className="d-flex align-items-end gap-2 justify-content-between" style={{ height: 120 }}>
//                                     {topObjects.length > 0
//                                         ? topObjects.map(([, count], i) => {
//                                             const max = topObjects[0][1];
//                                             return (
//                                                 <div key={i}
//                                                     className="flex-grow-1 rounded-top"
//                                                     title={topObjects[i][0]}
//                                                     style={{
//                                                         height:     `${Math.max(10, (count / max) * 100)}%`,
//                                                         background: i % 3 === 0 ? 'var(--hydro-blue, #0d6efd)' : '#e2e8f0',
//                                                         opacity:    0.85,
//                                                         transition: "height 0.4s ease",
//                                                     }}
//                                                 />
//                                             );
//                                           })
//                                         : Array.from({ length: 6 }).map((_, i) => (
//                                             <div key={i} className="flex-grow-1 bg-light rounded-top" style={{ height: '30%' }} />
//                                           ))
//                                     }
//                                 </div>
//                                 <div className="d-flex justify-content-between mt-3" style={{ fontSize: 9 }}>
//                                     {topObjects.map(([cls]) => (
//                                         <span key={cls} className="text-muted" style={{ textTransform: "capitalize", fontSize: 9 }}>{cls}</span>
//                                     ))}
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                 </div>

//             </div>
//         </div>
//     );
// };

// export default MissionDashboard;

import React, { useMemo } from 'react';
import {
    Box, Info, Droplets, Package, Plane, MapIcon,
    Clock, Image, CheckCircle, AlertCircle, BarChart2,
    Eye, Target, Layers, TrendingUp,
} from 'lucide-react';
import { useParams } from 'react-router-dom';
import PlyView from '../../components/projects/PlyView';
import { useGetMissionDetailsQuery } from '../../services/missions/missionService';

// ── Class → icon ──────────────────────────────────────────────────────────────
const CLASS_ICON_MAP = {
    book:           <Package  size={14} />,
    chair:          <Box      size={14} />,
    kite:           <Plane    size={14} />,
    keyboard:       <Box      size={14} />,
    cup:            <Droplets size={14} />,
    "dining table": <Box      size={14} />,
    umbrella:       <Info     size={14} />,
    bed:            <Box      size={14} />,
    tv:             <Box      size={14} />,
    person:         <Eye      size={14} />,
    vase:           <Target   size={14} />,
    bottle:         <Droplets size={14} />,
};
const defaultIcon = <Info size={14} />;

// ── Confidence badge colour ───────────────────────────────────────────────────
function confBadge(conf) {
    if (conf >= 0.8) return { bg: "rgba(105,240,174,0.12)", color: "#2e7d52", border: "rgba(105,240,174,0.3)" };
    if (conf >= 0.5) return { bg: "rgba(255,202,40,0.12)",  color: "#b45309", border: "rgba(255,202,40,0.3)"  };
    return              { bg: "rgba(239,83,80,0.12)",   color: "#b91c1c", border: "rgba(239,83,80,0.3)"   };
}

// ── Small stat card ───────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub, accent = "#0d6efd" }) {
    return (
        <div className="card border-0 shadow-sm rounded-4 p-4 glass-card h-100">
            <div className="d-flex align-items-center gap-3 mb-3">
                <div style={{ background: `${accent}18`, color: accent, padding: 10, borderRadius: 10 }}>
                    {icon}
                </div>
                <span className="small fw-semibold text-secondary text-uppercase" style={{ letterSpacing: "0.05em" }}>
                    {label}
                </span>
            </div>
            <div className="fw-bold" style={{ fontSize: 28, color: "#1a1a2e", lineHeight: 1 }}>{value}</div>
            {sub && <div className="small text-muted mt-1">{sub}</div>}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
const MissionDashboard = () => {
    const leftPlyRef  = useRef(null);
    const { projectID } = useParams();

    const { data: missionData, isLoading } = useGetMissionDetailsQuery(projectID, { skip: !projectID });

    const mission = missionData?.result;

    // ── Raw milestones (all detections across frames) ────────────────────────
    const rawCounts   = mission?.AIDetectedMilestones?.Object ?? {};

    // ── Unique milestones (server-computed, one per physical object) ──────────
    const uniqueCounts = useMemo(() => {
        if (mission?.uniqueMilestones?.Object) return mission.uniqueMilestones.Object;
        // Fallback: derive from uniqueDetections array
        if (mission?.uniqueDetections?.length) {
            const c = {};
            for (const d of mission.uniqueDetections) c[d.class] = (c[d.class]||0)+1;
            return c;
        }
        return rawCounts;
    }, [mission, rawCounts]);

    // ── Top objects sorted by unique count ────────────────────────────────────
    const topObjects = Object.entries(uniqueCounts).sort(([,a],[,b]) => b - a);

    // ── Per-file stats ────────────────────────────────────────────────────────
    const missionFiles = mission?.missionFiles ?? [];
    const totalImages  = missionFiles.length;
    const imagesWithDetections = missionFiles.filter(f => (f.detections||[]).length > 0).length;
    const imagesNoDetection    = totalImages - imagesWithDetections;

    // ── Best confidence per class (from uniqueDetections) ────────────────────
    const bestConf = useMemo(() => {
        const map = {};
        for (const d of (mission?.uniqueDetections || [])) {
            if (!map[d.class] || d.confidence > map[d.class]) map[d.class] = d.confidence;
        }
        return map;
    }, [mission]);

    // ── Total detections before dedup ─────────────────────────────────────────
    const totalRawDetections = Object.values(rawCounts).reduce((s,v) => s+v, 0);
    const totalUniqueObjects = topObjects.length;

    // ── Deduplification rate ──────────────────────────────────────────────────
    const dedupRate = totalRawDetections > 0
        ? Math.round((1 - totalUniqueObjects / totalRawDetections) * 100)
        : 0;

    // ── Avg confidence ────────────────────────────────────────────────────────
    const avgConf = useMemo(() => {
        const vals = Object.values(bestConf);
        if (!vals.length) return 0;
        return (vals.reduce((s,v) => s+v, 0) / vals.length * 100).toFixed(1);
    }, [bestConf]);

    // ── Upload timestamp ──────────────────────────────────────────────────────
    const uploadedAt = missionFiles[0]?.uploadedAt
        ? new Date(missionFiles[0].uploadedAt).toLocaleString()
        : "—";

    if (isLoading) {
        return (
            <div className="d-flex align-items-center justify-content-center" style={{ height: "60vh" }}>
                <div className="text-center text-muted">
                    <div className="spinner-border text-primary mb-3" />
                    <div>Loading YOLO results…</div>
                </div>
            </div>
        );
    }

    return (
        <div className="container-fluid pb-4">

            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div className="d-flex align-items-center gap-3">
                    <div className="bg-primary bg-opacity-10 p-2 rounded-3 text-primary">
                        <MapIcon size={24} />
                    </div>
                    <div>
                        <h4 className="fw-bold m-0" style={{ color: "#1a1a2e" }}>
                            {mission?.name ?? "Mission"}{" "}
                            <span className="text-muted fw-normal">DASHBOARD</span>
                        </h4>
                        <div className="small text-muted d-flex align-items-center gap-2 mt-1">
                            <Clock size={12} /> Uploaded: {uploadedAt}
                        </div>
                    </div>
                </div>
                {/* Processing status pill */}
                {totalUniqueObjects > 0 ? (
                    <span className="badge rounded-pill px-3 py-2 d-flex align-items-center gap-2"
                        style={{ background: "rgba(34,197,94,0.12)", color: "#15803d", fontSize: 12 }}>
                        <CheckCircle size={13} /> YOLO Complete
                    </span>
                ) : (
                    <span className="badge rounded-pill px-3 py-2 d-flex align-items-center gap-2"
                        style={{ background: "rgba(234,179,8,0.12)", color: "#92400e", fontSize: 12 }}>
                        <AlertCircle size={13} /> Processing…
                    </span>
                )}
            </div>

            <div className="row g-4">

                {/* ── 3-D Splat ──────────────────────────────────────────────── */}
                <div className="col-12 col-xl-8">
                    <div className="card border-0 shadow-sm h-100 glass-card">
                        <div className="p-1">
                            {projectID && (
                                <PlyView
                                    plyurl={projectID}
                                    ref={leftPlyRef}
                                    height="560px"
                                />
                            )}
                        </div>
                    </div>
                </div>

                {/* ── Summary stat cards ─────────────────────────────────────── */}
                <div className="col-12 col-xl-4">
                    <div className="row g-3 h-100">
                        <div className="col-6">
                            <StatCard
                                icon={<Image size={20} />}
                                label="Total Images"
                                value={totalImages}
                                sub={`${imagesWithDetections} with detections`}
                                accent="#0d6efd"
                            />
                        </div>
                        <div className="col-6">
                            <StatCard
                                icon={<Target size={20} />}
                                label="Unique Objects"
                                value={totalUniqueObjects}
                                sub="after deduplication"
                                accent="#f57c00"
                            />
                        </div>
                        <div className="col-6">
                            <StatCard
                                icon={<Layers size={20} />}
                                label="Raw Detections"
                                value={totalRawDetections}
                                sub="before dedup"
                                accent="#7c3aed"
                            />
                        </div>
                        <div className="col-6">
                            <StatCard
                                icon={<TrendingUp size={20} />}
                                label="Dedup Rate"
                                value={`${dedupRate}%`}
                                sub="duplicates removed"
                                accent="#0891b2"
                            />
                        </div>
                        <div className="col-6">
                            <StatCard
                                icon={<BarChart2 size={20} />}
                                label="Avg Confidence"
                                value={`${avgConf}%`}
                                sub="across unique objects"
                                accent="#059669"
                            />
                        </div>
                        <div className="col-6">
                            <StatCard
                                icon={<AlertCircle size={20} />}
                                label="No Detection"
                                value={imagesNoDetection}
                                sub="frames skipped"
                                accent="#dc2626"
                            />
                        </div>
                    </div>
                </div>

                {/* ── Detected Objects Detail Table ──────────────────────────── */}
                <div className="col-12">
                    <div className="card border-0 shadow-sm rounded-4 p-4 glass-card">
                        <div className="d-flex align-items-center gap-3 mb-4">
                            <div className="bg-warning bg-opacity-10 p-2 rounded-3 text-warning">
                                <Target size={20} />
                            </div>
                            <div>
                                <h6 className="fw-bold m-0" style={{ color: "#1a1a2e" }}>
                                    AI Detected Objects
                                </h6>
                                <div className="small text-muted">
                                    {totalUniqueObjects} unique physical objects · deduplicated from {totalRawDetections} raw YOLO detections
                                </div>
                            </div>
                        </div>

                        {topObjects.length === 0 ? (
                            <div className="text-center text-muted py-5">
                                <Target size={40} className="mb-3 opacity-25" />
                                <div>No detections yet. YOLO is still processing…</div>
                            </div>
                        ) : (
                            <div className="row g-3">
                                {topObjects.map(([cls, count], i) => {
                                    const conf   = bestConf[cls] ?? 0;
                                    const badge  = confBadge(conf);
                                    const pct    = topObjects[0][1] > 0 ? (count / topObjects[0][1]) * 100 : 0;
                                    const rawCnt = rawCounts[cls] ?? count;
                                    const icon   = CLASS_ICON_MAP[cls] ?? defaultIcon;

                                    return (
                                        <div key={cls} className="col-12 col-md-6 col-xl-4">
                                            <div className="rounded-4 p-3 h-100" style={{
                                                background: "rgba(248,250,252,0.8)",
                                                border: "1px solid rgba(0,0,0,0.06)",
                                                transition: "box-shadow 0.2s",
                                            }}>
                                                {/* Row 1: icon + class name + confidence */}
                                                <div className="d-flex justify-content-between align-items-start mb-2">
                                                    <div className="d-flex align-items-center gap-2">
                                                        <div style={{
                                                            background: "#f0f4ff", color: "#3b5bdb",
                                                            padding: "6px", borderRadius: 8,
                                                        }}>{icon}</div>
                                                        <span className="fw-bold" style={{
                                                            textTransform: "capitalize",
                                                            fontSize: 14, color: "#1a1a2e"
                                                        }}>{cls}</span>
                                                    </div>
                                                    {conf > 0 && (
                                                        <span style={{
                                                            background: badge.bg, color: badge.color,
                                                            border: `1px solid ${badge.border}`,
                                                            borderRadius: 20, padding: "2px 10px",
                                                            fontSize: 11, fontWeight: 700,
                                                        }}>
                                                            {(conf * 100).toFixed(1)}%
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Row 2: unique count + raw count */}
                                                <div className="d-flex align-items-end gap-2 mb-2">
                                                    <span style={{ fontSize: 26, fontWeight: 800, color: "#f57c00", lineHeight: 1 }}>
                                                        {count}
                                                    </span>
                                                    <span className="small text-muted mb-1">
                                                        unique &nbsp;·&nbsp; {rawCnt} raw
                                                    </span>
                                                </div>

                                                {/* Row 3: progress bar */}
                                                <div style={{ height: 5, background: "#e9ecef", borderRadius: 10, overflow: "hidden" }}>
                                                    <div style={{
                                                        height: "100%", borderRadius: 10,
                                                        background: `linear-gradient(90deg, #f57c00, #ffb74d)`,
                                                        width: `${pct}%`,
                                                        transition: "width 0.6s ease",
                                                    }} />
                                                </div>

                                                {/* Row 4: camera count */}
                                                <div className="small text-muted mt-2">
                                                    detected in {missionFiles.filter(f=>(f.detections||[]).some(d=>d.class===cls)).length} frame{missionFiles.filter(f=>(f.detections||[]).some(d=>d.class===cls)).length!==1?"s":""}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Per-image detection breakdown ──────────────────────────── */}
                <div className="col-12">
                    <div className="card border-0 shadow-sm rounded-4 p-4 glass-card">
                        <div className="d-flex align-items-center gap-3 mb-4">
                            <div className="bg-info bg-opacity-10 p-2 rounded-3 text-info">
                                <Image size={20} />
                            </div>
                            <div>
                                <h6 className="fw-bold m-0" style={{ color: "#1a1a2e" }}>
                                    Image Detection Breakdown
                                </h6>
                                <div className="small text-muted">
                                    Only representative frames (orange frustums) shown
                                </div>
                            </div>
                        </div>

                        <div style={{ overflowX: "auto" }}>
                            <table className="table table-hover align-middle mb-0" style={{ fontSize: 13, minWidth: 600 }}>
                                <thead>
                                    <tr style={{ background: "rgba(248,250,252,0.9)" }}>
                                        <th className="fw-semibold text-secondary border-0 py-2" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em" }}>Image</th>
                                        <th className="fw-semibold text-secondary border-0 py-2" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em" }}>Objects Detected</th>
                                        <th className="fw-semibold text-secondary border-0 py-2" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em" }}>Best Confidence</th>
                                        <th className="fw-semibold text-secondary border-0 py-2" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em" }}>Uploaded</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {missionFiles
                                        .filter(f => (f.detections||[]).length > 0)
                                        .sort((a,b) => (b.detections||[]).length - (a.detections||[]).length)
                                        .map((file, i) => {
                                            const dets   = file.detections || [];
                                            const maxConf = Math.max(...dets.map(d=>d.confidence));
                                            const badge  = confBadge(maxConf);
                                            // Deduplicate classes for display
                                            const uniqueClasses = [...new Set(dets.map(d=>d.class))];
                                            return (
                                                <tr key={i} style={{ borderBottom: "1px solid rgba(0,0,0,0.04)" }}>
                                                    <td className="py-2">
                                                        <div className="d-flex align-items-center gap-2">
                                                            <div style={{ width:8, height:8, borderRadius:"50%", background:"#f57c00", flexShrink:0 }} />
                                                            <span className="fw-semibold" style={{ color:"#1a1a2e" }}>{file.fileName}</span>
                                                        </div>
                                                    </td>
                                                    <td className="py-2">
                                                        <div className="d-flex flex-wrap gap-1">
                                                            {uniqueClasses.map(cls => (
                                                                <span key={cls} style={{
                                                                    background:"rgba(13,110,253,0.08)", color:"#1a56db",
                                                                    border:"1px solid rgba(13,110,253,0.18)",
                                                                    borderRadius:20, padding:"1px 8px", fontSize:11,
                                                                    textTransform:"capitalize"
                                                                }}>{cls}</span>
                                                            ))}
                                                        </div>
                                                    </td>
                                                    <td className="py-2">
                                                        <span style={{
                                                            background:badge.bg, color:badge.color,
                                                            border:`1px solid ${badge.border}`,
                                                            borderRadius:20, padding:"2px 10px", fontSize:11, fontWeight:700
                                                        }}>
                                                            {(maxConf*100).toFixed(1)}%
                                                        </span>
                                                    </td>
                                                    <td className="py-2 text-muted" style={{ fontSize:11 }}>
                                                        {file.uploadedAt ? new Date(file.uploadedAt).toLocaleString() : "—"}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    }
                                    {missionFiles.filter(f=>(f.detections||[]).length>0).length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="text-center text-muted py-4">
                                                No representative frames yet
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

// ── Need useRef in scope ──────────────────────────────────────────────────────
import { useRef } from 'react';

export default MissionDashboard;
