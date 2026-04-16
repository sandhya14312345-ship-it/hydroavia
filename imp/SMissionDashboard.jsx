import React, { useEffect, useRef } from 'react';
import {
    Plane, CloudSun, Wind, Package, Box, Map as MapIcon,
    Play, ChevronRight, Info, Droplets, ArrowUpRight,
    ArrowDownRight, Maximize2,
} from 'lucide-react';
import * as echarts from "echarts";
import { useParams } from 'react-router-dom';

import PlyView from '../../components/projects/PlyView';
import { useGetMissionDetailsQuery } from '../../services/missions/missionService';

// ─────────────────────────────────────────────────────────────────────────────
// Icon map: COCO class names → a Lucide/other icon component
// Add more as your model detects more classes.
// ─────────────────────────────────────────────────────────────────────────────
const CLASS_ICON_MAP = {
    book:          <Package size={14} className="me-2 text-info" />,
    chair:         <Box     size={14} className="me-2 text-warning" />,
    kite:          <Plane   size={14} className="me-2 text-primary" />,
    keyboard:      <Box     size={14} className="me-2 text-secondary" />,
    cup:           <Droplets size={14} className="me-2 text-success" />,
    "dining table":<Box     size={14} className="me-2 text-danger" />,
    umbrella:      <Info    size={14} className="me-2 text-primary" />,
    bed:           <Box     size={14} className="me-2 text-secondary" />,
    tv:            <Box     size={14} className="me-2 text-warning" />,
};

const defaultIcon = <Info size={14} className="me-2 text-muted" />;

// ─────────────────────────────────────────────────────────────────────────────
const MissionDashboard = () => {
    const heatmapRef = useRef(null);
    const leftPlyRef = useRef(null);

    // projectID is the MongoDB _id of the mission (ObjectId string)
    const { projectID } = useParams();

    // ── Fetch real mission details ────────────────────────────────────────────
    const {
        data: missionData,
        isLoading: missionLoading,
    } = useGetMissionDetailsQuery(projectID, { skip: !projectID });

    const mission = missionData?.result;

    // ── AI Detected Milestones – Object sub-category ──────────────────────────
    // AIDetectedMilestones.Object is e.g. { bed: 2, kite: 25, book: 44, … }
    const objectCounts  = mission?.AIDetectedMilestones?.Object ?? {};
    // Sort by count descending, take top 6 for the sidebar
    const topObjects = Object.entries(objectCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 6);

    // ── Heatmap ───────────────────────────────────────────────────────────────
    useEffect(() => {
        if (!heatmapRef?.current) return;

        const chart  = echarts.init(heatmapRef.current);
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const days   = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

        const data = [];
        for (let m = 0; m < 12; m++)
            for (let d = 0; d < 7; d++)
                data.push([m, d, Math.floor(Math.random() * 10)]);

        chart.setOption({
            tooltip: { position: 'top' },
            grid: { height: '80%', top: '5%', bottom: '15%', left: '30px', right: '10px' },
            xAxis: {
                type: 'category', data: months, splitArea: { show: false },
                axisLine: { show: false }, axisTick: { show: false },
                axisLabel: { color: '#adb5bd', fontSize: 10 },
            },
            yAxis: {
                type: 'category', data: days, splitArea: { show: false },
                axisLine: { show: false }, axisTick: { show: false },
                axisLabel: { color: '#adb5bd', fontSize: 10 },
            },
            visualMap: {
                min: 0, max: 10, calculable: true, orient: 'horizontal',
                left: 'center', bottom: '0%', show: false,
                inRange: { color: ['#f8f9fa', '#d1e7dd', '#48bb78', '#2f855a'] },
            },
            series: [{
                name: 'Activity', type: 'heatmap', data,
                label: { show: false },
                itemStyle: { borderRadius: 3, borderWidth: 2, borderColor: '#fff' },
            }],
        });

        const handleResize = () => chart.resize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const syncLeftToRight = () => { /* twin-view sync hook */ };

    // ─────────────────────────────────────────────────────────────────────────
    return (
        <div className="container-fluid pb-4">

            {/* ── Header ─────────────────────────────────────────────────────── */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div className="d-flex align-items-center gap-3">
                    <div className="bg-primary bg-opacity-10 p-2 rounded-3 text-primary">
                        <MapIcon size={24} />
                    </div>
                    <div>
                        <h4 className="fw-bold m-0 text-dark">
                            {mission?.name ?? "HydroAvia"}{" "}
                            <span className="text-muted fw-normal">DASHBOARD</span>
                        </h4>
                    </div>
                </div>
            </div>

            <div className="row g-4">

                {/* ── 3-D Splat with camera frustums ─────────────────────────── */}
                <div className="col-12 col-xl-8">
                    <div className="card border-0 shadow-sm h-100 glass-card">
                        <div className="position-relative p-1">
                            {projectID && (
                                <PlyView
                                    plyurl={projectID}
                                    ref={leftPlyRef}
                                    onViewChange={syncLeftToRight}
                                    height="600px"
                                />
                            )}

                            {/* Map control overlays */}
                            <div className="position-absolute top-0 start-0 m-3 d-flex flex-column gap-2">
                                <button
                                    className="btn btn-white shadow-sm border rounded-3 p-1"
                                    style={{ width: 32 }}
                                    onClick={() => leftPlyRef.current?.zoomIn()}
                                >+</button>
                                <button
                                    className="btn btn-white shadow-sm border rounded-3 p-1"
                                    style={{ width: 32 }}
                                    onClick={() => leftPlyRef.current?.zoomOut()}
                                >−</button>
                                <button
                                    className="btn btn-white shadow-sm border rounded-3 p-1"
                                    style={{ width: 32 }}
                                    onClick={() => leftPlyRef.current?.resetView()}
                                ><Maximize2 size={16} /></button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Sidebar ────────────────────────────────────────────────── */}
                <div className="col-12 col-xl-4">

                    {/* Daily Material Change (static demo data) */}
                    <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 glass-card">
                        <h6 className="fw-bold text-secondary small mb-4 text-uppercase tracking-wider">
                            Daily Material Change
                        </h6>
                        <div className="vstack gap-3">
                            {[
                                { name: 'Steel',  delta: '+ 4 Tons', pct: '+1.3%', trend: 'up',   icon: <Box     size={16} className="text-primary" /> },
                                { name: 'Cement', delta: '+ 6 Tons', pct: '+2.1%', trend: 'up',   icon: <Package size={16} className="text-info"    /> },
                                { name: 'Sand',   delta: '- 2 Tons', pct: '-2.3%', trend: 'down', icon: <Droplets size={16} className="text-warning"/> },
                                { name: 'Gravel', delta: '+ 8 Tons', pct: '+3.1%', trend: 'up',   icon: <Info    size={16} className="text-secondary"/> },
                            ].map((item, i) => (
                                <div key={i} className="d-flex justify-content-between align-items-center p-2 rounded-3">
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="bg-light p-2 rounded-3">{item.icon}</div>
                                        <span className="fw-bold text-dark small">{item.name}</span>
                                    </div>
                                    <div className="text-end">
                                        <span className="small me-2 text-dark">{item.delta}</span>
                                        <span className={`small fw-bold px-2 py-1 rounded-pill ${item.trend === 'up' ? 'bg-success bg-opacity-10 text-success' : 'bg-danger bg-opacity-10 text-danger'}`}>
                                            {item.trend === 'up'
                                                ? <ArrowUpRight   size={12} className="me-1" />
                                                : <ArrowDownRight size={12} className="me-1" />}
                                            {item.pct}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Volumetric Analysis */}
                    <div className="card border-0 shadow-sm rounded-4 p-4 glass-card">
                        <h6 className="fw-bold text-secondary small mb-4 text-uppercase tracking-wider">
                            Volumetric Analysis <span className="text-dark">SAND</span>
                        </h6>
                        <div className="mb-4 text-center">
                            <div className="d-flex justify-content-center align-items-end gap-2 mb-2">
                                <span className="text-danger fw-bold display-6 mb-0">
                                    -20 <small className="fs-6">Tons</small>
                                </span>
                                <span className="badge bg-danger bg-opacity-10 text-danger rounded-pill mb-2">-7%</span>
                            </div>
                            <div className="px-3">
                                <div className="progress position-relative mb-2 overflow-visible" style={{ height: 12, borderRadius: 10 }}>
                                    <div className="progress-bar bg-primary bg-opacity-20" style={{ width: '100%' }} />
                                    <div className="position-absolute top-50 translate-middle bg-warning border border-4 border-white rounded-circle shadow-sm" style={{ left: '85%', width: 24, height: 24 }} />
                                </div>
                                <div className="d-flex justify-content-between small fw-bold text-secondary">
                                    <span>Current 170 Ton</span>
                                    <span>Goal 190 Ton</span>
                                </div>
                            </div>
                        </div>
                        <button className="btn btn-outline-primary btn-sm rounded-pill w-100 py-2 border-2 d-flex align-items-center justify-content-center gap-2">
                            <Maximize2 size={14} /> View full analysis
                        </button>
                    </div>
                </div>

                {/* ── Heatmap + Timeline ─────────────────────────────────────── */}
                <div className="col-12 col-xl-8">
                    <div className="card border-0 shadow-sm rounded-4 overflow-hidden glass-card">
                        <div className="card-header bg-white border-0 py-3 px-4 d-flex justify-content-between align-items-center">
                            <h6 className="fw-bold m-0 text-dark">Building A Timelapse Activity Grid</h6>
                            <div className="d-flex align-items-center gap-3">
                                <span className="small text-muted">Less</span>
                                <div className="d-flex gap-1">
                                    {['bg-light', 'bg-success opacity-25', 'bg-success opacity-50', 'bg-success'].map((cls, i) => (
                                        <div key={i} className={cls} style={{ width: 12, height: 12, borderRadius: 2 }} />
                                    ))}
                                </div>
                                <span className="small text-muted">More</span>
                            </div>
                        </div>
                        <div className="card-body p-4">
                            <div ref={heatmapRef} style={{ height: 180, width: '100%' }} />
                            <hr className="my-4 opacity-10" />
                            <div className="row g-4 align-items-center">
                                <div className="col-md-6">
                                    <div className="d-flex align-items-center gap-2 mb-3">
                                        <span className="small fw-bold text-dark">Timeline Status</span>
                                        <div className="flex-grow-1 border-top opacity-10" />
                                        <span className="small text-muted">Apr 23, 2024</span>
                                    </div>
                                    <div className="vstack gap-2">
                                        <div className="d-flex justify-content-between">
                                            <span className="small text-muted">Expected Progress</span>
                                            <span className="small fw-bold text-primary">31 Floors (100%)</span>
                                        </div>
                                        <div className="d-flex justify-content-between">
                                            <span className="small text-muted">Current Achievement</span>
                                            <span className="small fw-bold text-success">28 Floors (90%)</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6 border-start ps-4">
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="bg-success bg-opacity-10 p-3 rounded-circle text-success shadow-sm">
                                            <Box size={24} />
                                        </div>
                                        <div>
                                            <p className="m-0 small text-muted">Building Velocity</p>
                                            <h5 className="fw-bold m-0 text-dark">1 Floor / 6 Days</h5>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Drone & Environmental ───────────────────────────────────── */}
                <div className="col-12 col-xl-4">
                    <div className="row g-4">
                        <div className="col-12">
                            <div className="card border-0 shadow-sm rounded-4 p-4 glass-card h-100">
                                <div className="d-flex justify-content-between align-items-center mb-4">
                                    <h6 className="fw-bold text-secondary small text-uppercase m-0">Drone Logs</h6>
                                    <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill fw-normal">Live</span>
                                </div>
                                <div className="vstack gap-3">
                                    {[{ name: 'Flight HA-02', time: '10:45 AM - 10:55 AM' }, { name: 'Flight HA-07', time: '03:01 PM - 03:15 PM' }].map((f, i) => (
                                        <div key={i} className="d-flex align-items-center gap-3 p-3 rounded-4 bg-white bg-opacity-50 border border-white">
                                            <div className="bg-primary bg-opacity-10 p-2 rounded-3 text-primary"><Plane size={18} /></div>
                                            <div className="small flex-grow-1">
                                                <p className="m-0 fw-bold text-dark">{f.name}</p>
                                                <span className="text-muted">{f.time}</span>
                                            </div>
                                            <ChevronRight size={16} className="text-muted" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="col-6">
                            <div className="card border-0 shadow-sm rounded-4 p-4 glass-card h-100 text-center">
                                <CloudSun size={32} className="text-warning mx-auto mb-2" />
                                <h3 className="fw-bold m-0 text-dark">33°C</h3>
                                <p className="small text-muted mb-0">Partly Cloudy</p>
                            </div>
                        </div>
                        <div className="col-6">
                            <div className="card border-0 shadow-sm rounded-4 p-4 glass-card h-100 text-center">
                                <div className="d-flex align-items-center justify-content-center gap-2 mb-2">
                                    <Wind size={24} className="text-info" />
                                    <span className="badge bg-success bg-opacity-10 text-success border-0 rounded-pill px-2" style={{ fontSize: 10 }}>Safe</span>
                                </div>
                                <h3 className="fw-bold m-0 text-dark">12 <small className="fs-6">m/s</small></h3>
                                <p className="small text-muted mb-0">Moderate</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── AI Detected Milestones (REAL DATA from DB) ─────────────── */}
                <div className="col-12">
                    <div className="card border-0 shadow-sm rounded-4 p-4 glass-card">
                        <div className="row align-items-center">
                            <div className="col-lg-4">
                                <div className="d-flex align-items-center gap-3 mb-4">
                                    <div className="bg-info bg-opacity-10 p-2 rounded-3 text-info">
                                        <Info size={20} />
                                    </div>
                                    <h6 className="fw-bold m-0">AI Detected Milestones</h6>
                                </div>

                                {missionLoading ? (
                                    <div className="text-muted small">Loading detections…</div>
                                ) : topObjects.length === 0 ? (
                                    <div className="text-muted small">No detections yet</div>
                                ) : (
                                    <div className="vstack gap-3">
                                        {topObjects.map(([className, count], i) => (
                                            <div key={i} className="d-flex justify-content-between align-items-center small">
                                                <span className="text-secondary">
                                                    {CLASS_ICON_MAP[className] ?? defaultIcon}
                                                    <span style={{ textTransform: "capitalize" }}>{className}</span>
                                                </span>
                                                <span className="fw-bold px-2 py-1 bg-light rounded text-dark">
                                                    {String(count).padStart(2, "0")}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Bar chart column */}
                            <div className="col-lg-8 border-start ps-lg-5 mt-4 mt-lg-0">
                                <div className="d-flex align-items-end gap-2 justify-content-between" style={{ height: 120 }}>
                                    {topObjects.length > 0
                                        ? topObjects.map(([, count], i) => {
                                            const maxCount = topObjects[0][1];
                                            return (
                                                <div
                                                    key={i}
                                                    className="flex-grow-1 rounded-top"
                                                    title={topObjects[i][0]}
                                                    style={{
                                                        height:     `${Math.max(10, (count / maxCount) * 100)}%`,
                                                        background: i % 3 === 0 ? 'var(--hydro-blue, #0d6efd)' : '#e2e8f0',
                                                        opacity:    0.85,
                                                        transition: "height 0.4s ease",
                                                    }}
                                                />
                                            );
                                          })
                                        : Array.from({ length: 6 }).map((_, i) => (
                                            <div key={i} className="flex-grow-1 bg-light rounded-top" style={{ height: '30%' }} />
                                          ))
                                    }
                                </div>
                                <div className="d-flex justify-content-between mt-3 small text-muted" style={{ fontSize: 9 }}>
                                    {topObjects.map(([cls]) => (
                                        <span key={cls} style={{ textTransform: "capitalize", fontSize: 9 }}>{cls}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default MissionDashboard;
// import React, { useEffect, useRef } from 'react';
// // Added missing Search import from lucide-react
// import { Plane, CloudSun, Wind, Package, Box, Map as MapIcon, Play, ChevronRight, Info, Droplets, ArrowUpRight, ArrowDownRight, Maximize2, Search } from 'lucide-react';
// import * as echarts from "echarts";

// import PlyView from '../../components/projects/PlyView';
// import { useParams } from 'react-router-dom';



// const MissionDashboard = () => {
//     const heatmapRef = useRef(null);
//     const milestoneChartRef = useRef(null);

//     const {projectID } = useParams()

//     useEffect(() => {
//         // Heatmap (Hot Graph)
//         if (heatmapRef?.current) {
//             const chart = echarts.init(heatmapRef.current);

//             const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
//             const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

//             const data = [];
//             for (let m = 0; m < 12; m++) {
//                 for (let d = 0; d < 7; d++) {
//                     data.push([m, d, Math.floor(Math.random() * 10)]);
//                 }
//             }

//             chart.setOption({
//                 tooltip: { position: 'top' },
//                 grid: { height: '80%', top: '5%', bottom: '15%', left: '30px', right: '10px' },
//                 xAxis: {
//                     type: 'category',
//                     data: months,
//                     splitArea: { show: false },
//                     axisLine: { show: false },
//                     axisTick: { show: false },
//                     axisLabel: { color: '#adb5bd', fontSize: 10 }
//                 },
//                 yAxis: {
//                     type: 'category',
//                     data: days,
//                     splitArea: { show: false },
//                     axisLine: { show: false },
//                     axisTick: { show: false },
//                     axisLabel: { color: '#adb5bd', fontSize: 10 }
//                 },
//                 visualMap: {
//                     min: 0,
//                     max: 10,
//                     calculable: true,
//                     orient: 'horizontal',
//                     left: 'center',
//                     bottom: '0%',
//                     show: false,
//                     inRange: {
//                         color: ['#f8f9fa', '#d1e7dd', '#48bb78', '#2f855a']
//                     }
//                 },
//                 series: [{
//                     name: 'Activity',
//                     type: 'heatmap',
//                     data: data,
//                     label: { show: false },
//                     itemStyle: {
//                         borderRadius: 3,
//                         borderWidth: 2,
//                         borderColor: '#fff'
//                     }
//                 }]
//             });

//             const handleResize = () => chart.resize();
//             window.addEventListener('resize', handleResize);
//             return () => window.removeEventListener('resize', handleResize);
//         }
//     }, []);


   
//     const syncLeftToRight = () => {

//     };

//     const leftPlyRef = useRef(null)

//     return (
//         <div className="container-fluid pb-4">
//             {/* Header Info */}
//             <div className="d-flex justify-content-between align-items-center mb-4 ">
//                 <div className="d-flex align-items-center gap-3">
//                     <div className="bg-primary bg-opacity-10 p-2 rounded-3 text-primary">
//                         <MapIcon size={24} />
//                     </div>
//                     <div>
//                         <h4 className="fw-bold m-0 text-dark">HydroAvia <span className="text-muted fw-normal">DASHBOARD</span></h4>

//                     </div>
//                 </div>
//                 <div className="d-flex gap-2">
//                     <button className="btn btn-white border glass-card btn-sm rounded-pill px-3 shadow-sm">

//                     </button>
//                     <button className="btn btn-white border glass-card btn-sm rounded-pill px-2">

//                     </button>
//                 </div>
//             </div>

//             <div className="row g-4">
//                 {/* Main 3D Section */}
//                 <div className="col-12 col-xl-8">
//                     <div className="card border-0 shadow-sm   h-100 glass-card ">
//                         <div className="card-header bg-white  border-0 py-3 d-flex justify-content-between align-items-center d-none">
//                             <h6 className="fw-bold m-0 text-dark">3D Gaussian Splatting Map</h6>
//                             <div className="d-flex gap-2">
//                                 <button className="btn btn-sm btn-light border rounded-pill px-3">HA-02</button>
//                                 <button className="btn btn-sm btn-light border rounded-pill px-3">Filter</button>
//                             </div>
//                         </div>
//                         <div className="position-relative p-1">

//                             {projectID && <PlyView plyurl={projectID} ref={leftPlyRef} onViewChange={syncLeftToRight} height={"600px"} />}

//                             {/* Map Floating Overlays */}
//                             <div className="position-absolute top-0 start-0 m-3 d-flex flex-column gap-2">
//                                 <button className="btn btn-white shadow-sm border rounded-3 p-1" style={{ width: '32px' }}>+</button>
//                                 <button className="btn btn-white shadow-sm border rounded-3 p-1" style={{ width: '32px' }}>-</button>
//                                 <button className="btn btn-white shadow-sm border rounded-3 p-1" style={{ width: '32px' }}><Maximize2 size={16} /></button>
//                             </div>

//                             <div className="position-absolute bottom-0 start-0 m-4 p-3 d-none glass-card rounded-4 border-white border-opacity-50 shadow-lg" style={{ width: '340px' }}>
//                                 <div className="d-flex align-items-center gap-2 mb-3">
//                                     <div className="bg-primary rounded-circle" style={{ width: '8px', height: '8px' }}></div>
//                                     <span className="small fw-bold">Active Splatting Map View</span>
//                                 </div>
//                                 <div className="vstack gap-2 mb-3">
//                                     <div className="d-flex justify-content-between align-items-center p-2 bg-white bg-opacity-40 rounded-3 small">
//                                         <span className="text-muted fw-medium">HA-02</span>
//                                         <span className="text-dark">Apr 19, 2024 • 10:45 AM</span>
//                                     </div>
//                                     <div className="d-flex justify-content-between align-items-center p-2 bg-white bg-opacity-40 rounded-3 small">
//                                         <span className="text-muted fw-medium">HA-07</span>
//                                         <span className="text-dark">Apr 22, 2024 • 03:01 PM</span>
//                                     </div>
//                                 </div>
//                                 <button className="btn hydro-btn-primary btn-sm w-100 rounded-pill py-2 fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm">
//                                     <Play size={14} fill="currentColor" /> View in 3D
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 </div>

//                 {/* Sidebar Data: Materials & Volumetric */}
//                 <div className="col-12 col-xl-4">
//                     <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 glass-card">
//                         <h6 className="fw-bold text-secondary small mb-4 text-uppercase tracking-wider">Daily Material Change</h6>
//                         <div className="vstack gap-3">
//                             {[
//                                 { name: 'Steel', delta: '+ 4 Tons', pct: '+1.3%', trend: 'up', icon: <Box size={16} className="text-primary" /> },
//                                 { name: 'Cement', delta: '+ 6 Tons', pct: '+2.1%', trend: 'up', icon: <Package size={16} className="text-info" /> },
//                                 { name: 'Sand', delta: '- 2 Tons', pct: '-2.3%', trend: 'down', icon: <Droplets size={16} className="text-warning" /> },
//                                 { name: 'Gravel', delta: '+ 8 Tons', pct: '+3.1%', trend: 'up', icon: <Info size={16} className="text-secondary" /> },
//                             ].map((item, i) => (
//                                 <div key={i} className="d-flex justify-content-between align-items-center p-2 hover-bg-light rounded-3 transition-all">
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

//                     <div className="card border-0 shadow-sm rounded-4 p-4 glass-card">
//                         <h6 className="fw-bold text-secondary small mb-4 text-uppercase tracking-wider">Volumetric Analysis <span className="text-dark">SAND</span></h6>
//                         <div className="mb-4 text-center">
//                             <div className="d-flex justify-content-center align-items-end gap-2 mb-2">
//                                 <span className="text-danger fw-bold display-6 mb-0">-20 <small className="fs-6">Tons</small></span>
//                                 <span className="badge bg-danger bg-opacity-10 text-danger rounded-pill mb-2">-7%</span>
//                             </div>

//                             <div className="px-3">
//                                 <div className="progress position-relative mb-2 overflow-visible" style={{ height: '12px', borderRadius: '10px' }}>
//                                     <div className="progress-bar bg-primary bg-opacity-20" style={{ width: '100%' }}></div>
//                                     <div className="position-absolute top-50 translate-middle bg-warning border border-4 border-white rounded-circle shadow-sm" style={{ left: '85%', width: '24px', height: '24px' }}></div>
//                                 </div>
//                                 <div className="d-flex justify-content-between small fw-bold text-secondary">
//                                     <span>Current 170 Ton</span>
//                                     <span>Goal 190 Ton</span>
//                                 </div>
//                             </div>
//                         </div>
//                         <button className="btn btn-outline-primary btn-sm rounded-pill w-100 py-2 border-2 d-flex align-items-center justify-content-center gap-2">
//                             <Maximize2 size={14} /> View full analysis
//                         </button>
//                     </div>
//                 </div>

//                 {/* Bottom Section: Heatmap & Drone/Weather */}
//                 <div className="col-12 col-xl-8">
//                     <div className="card border-0 shadow-sm rounded-4 overflow-hidden glass-card">
//                         <div className="card-header bg-white border-0 py-3 px-4 d-flex justify-content-between align-items-center">
//                             <h6 className="fw-bold m-0 text-dark">Building A Timelapse Activity Grid</h6>
//                             <div className="d-flex align-items-center gap-3">
//                                 <span className="small text-muted">Less</span>
//                                 <div className="d-flex gap-1">
//                                     <div className="bg-light" style={{ width: '12px', height: '12px', borderRadius: '2px' }}></div>
//                                     <div className="bg-success opacity-25" style={{ width: '12px', height: '12px', borderRadius: '2px' }}></div>
//                                     <div className="bg-success opacity-50" style={{ width: '12px', height: '12px', borderRadius: '2px' }}></div>
//                                     <div className="bg-success" style={{ width: '12px', height: '12px', borderRadius: '2px' }}></div>
//                                 </div>
//                                 <span className="small text-muted">More</span>
//                             </div>
//                         </div>
//                         <div className="card-body p-4">
//                             <div ref={heatmapRef} style={{ height: '180px', width: '100%' }}></div>

//                             <hr className="my-4 opacity-10" />

//                             <div className="row g-4 align-items-center">
//                                 <div className="col-md-6">
//                                     <div className="d-flex align-items-center gap-2 mb-3">
//                                         <span className="small fw-bold text-dark">Timeline Status</span>
//                                         <div className="flex-grow-1 border-top opacity-10"></div>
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
//                                     <div className="d-flex align-items-center gap-3 p-3 rounded-4 bg-white bg-opacity-50 border border-white">
//                                         <div className="bg-primary bg-opacity-10 p-2 rounded-3 text-primary"><Plane size={18} /></div>
//                                         <div className="small flex-grow-1">
//                                             <p className="m-0 fw-bold text-dark">Flight HA-02</p>
//                                             <span className="text-muted">10:45 AM - 10:55 AM</span>
//                                         </div>
//                                         <ChevronRight size={16} className="text-muted" />
//                                     </div>
//                                     <div className="d-flex align-items-center gap-3 p-3 rounded-4 bg-white bg-opacity-50 border border-white">
//                                         <div className="bg-primary bg-opacity-10 p-2 rounded-3 text-primary"><Plane size={18} /></div>
//                                         <div className="small flex-grow-1">
//                                             <p className="m-0 fw-bold text-dark">Flight HA-07</p>
//                                             <span className="text-muted">03:01 PM - 03:15 PM</span>
//                                         </div>
//                                         <ChevronRight size={16} className="text-muted" />
//                                     </div>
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
//                                     <span className="badge bg-success bg-opacity-10 text-success border-0 rounded-pill px-2" style={{ fontSize: '10px' }}>Safe</span>
//                                 </div>
//                                 <h3 className="fw-bold m-0 text-dark">12 <small className="fs-6">m/s</small></h3>
//                                 <p className="small text-muted mb-0">Moderate</p>
//                             </div>
//                         </div>
//                     </div>
//                 </div>

//                 {/* Bottom AI Detection */}
//                 <div className="col-12">
//                     <div className="card border-0 shadow-sm rounded-4 p-4 glass-card">
//                         <div className="row align-items-center">
//                             <div className="col-lg-4">
//                                 <div className="d-flex align-items-center gap-3 mb-4">
//                                     <div className="bg-info bg-opacity-10 p-2 rounded-3 text-info"><Info size={20} /></div>
//                                     <h6 className="fw-bold m-0">AI Detected Milestones</h6>
//                                 </div>
//                                 <div className="vstack gap-3">
//                                     <div className="d-flex justify-content-between align-items-center small">
//                                         <span className="text-secondary"><Box size={14} className="me-2" /> Floor Completed</span>
//                                         <span className="fw-bold px-2 py-1 bg-light rounded text-dark">06</span>
//                                     </div>
//                                     <div className="d-flex justify-content-between align-items-center small">
//                                         <span className="text-secondary"><Package size={14} className="me-2" /> Cement Delivery</span>
//                                         <span className="fw-bold px-2 py-1 bg-light rounded text-dark">12</span>
//                                     </div>
//                                     <div className="d-flex justify-content-between align-items-center small">
//                                         <span className="text-secondary"><Droplets size={14} className="me-2 text-warning" /> Sand Delivery</span>
//                                         <span className="fw-bold px-2 py-1 bg-light rounded text-dark">05</span>
//                                     </div>
//                                 </div>
//                             </div>
//                             <div className="col-lg-8 border-start ps-lg-5 mt-4 mt-lg-0">
//                                 <div className="d-flex align-items-end gap-2 justify-content-between" style={{ height: '120px' }}>
//                                     {Array.from({ length: 24 }).map((_, i) => (
//                                         <div key={i} className="flex-grow-1 bg-primary rounded-top" style={{
//                                             height: `${30 + Math.random() * 70}%`,
//                                             opacity: i > 16 ? 0.3 : 0.8,
//                                             background: i % 3 === 0 ? 'var(--hydro-blue)' : '#e2e8f0'
//                                         }}></div>
//                                     ))}
//                                 </div>
//                                 <div className="d-flex justify-content-between mt-3 small text-muted text-uppercase tracking-tighter" style={{ fontSize: '9px' }}>
//                                     <span>Week 01</span>
//                                     <span>Week 02</span>
//                                     <span>Week 03</span>
//                                     <span>Week 04</span>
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


//just to add ainew 
/*
import React, { useEffect, useRef, useState } from 'react';
import { Plane, CloudSun, Wind, Box, Map as MapIcon, Info, ArrowUpRight, Maximize2 } from 'lucide-react';
import * as echarts from "echarts";
import PlyView from '../../components/projects/PlyView';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const MissionDashboard = () => {
    const { projectID } = useParams();
    const [missionData, setMissionData] = useState(null);
    const heatmapRef = useRef(null);

    // Fetch mission data to get AI results
    useEffect(() => {
        const fetchMission = async () => {
            try {
                const response = await axios.get(`/api/missions/details/${projectID}`);
                if (response.data.status) setMissionData(response.data.result);
            } catch (err) { console.error(err); }
        };
        fetchMission();
    }, [projectID]);

    return (
        <div className="container-fluid pb-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div className="d-flex align-items-center gap-3">
                    <div className="bg-primary bg-opacity-10 p-2 rounded-3 text-primary"><MapIcon size={24} /></div>
                    <h4 className="fw-bold m-0 text-dark">HydroAvia <span className="text-muted fw-normal">DASHBOARD</span></h4>
                </div>
            </div>

            <div className="row g-4">
                {/* 3D Viewer /}
                <div className="col-12 col-xl-8">
                    <div className="card border-0 shadow-sm h-100 glass-card p-1">
                        {projectID && <PlyView plyurl={projectID} height={"600px"} />}
                    </div>
                </div>

                {/* Sidebar: Dynamic YOLO Results /}
                <div className="col-12 col-xl-4">
                    <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 glass-card">
                        <h6 className="fw-bold text-secondary small mb-4 text-uppercase tracking-wider">AI Asset Inventory</h6>
                        <div className="vstack gap-3">
                            {missionData?.aiResults?.counts ? Object.entries(missionData.aiResults.counts).map(([name, count], i) => (
                                <div key={i} className="d-flex justify-content-between align-items-center p-2 hover-bg-light rounded-3">
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="bg-light p-2 rounded-3"><Box size={16} className="text-primary" /></div>
                                        <span className="fw-bold text-dark small text-capitalize">{name}</span>
                                    </div>
                                    <span className="small fw-bold px-2 py-1 rounded-pill bg-success bg-opacity-10 text-success">
                                        {count} detected
                                    </span>
                                </div>
                            )) : <p className="text-muted text-center small">No AI data available yet.</p>}
                        </div>
                    </div>

                    {/* Dynamic Velocity Stat /}
                    <div className="card border-0 shadow-sm rounded-4 p-4 glass-card">
                        <h6 className="fw-bold text-secondary small mb-4 text-uppercase tracking-wider">Processing Velocity</h6>
                        <div className="d-flex align-items-center gap-3">
                            <div className="bg-success bg-opacity-10 p-3 rounded-circle text-success"><Box size={24} /></div>
                            <div>
                                <p className="m-0 small text-muted">Scan Efficiency</p>
                                <h5 className="fw-bold m-0 text-dark">
                                    {missionData?.processingStats?.totalImages || 0} Images in {Math.round((missionData?.processingStats?.processingTimeSec || 0)/60)} min
                                </h5>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MissionDashboard;




import React, { useEffect, useRef, useState } from 'react';
import { Box, Map as MapIcon, Clock, BarChart3 } from 'lucide-react';
import * as echarts from "echarts";
import PlyView from '../../components/projects/PlyView';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const MissionDashboard = () => {
    const { projectID } = useParams(); // This is your mission _id
    const [missionData, setMissionData] = useState(null);
    const chartRef = useRef(null);

    // 1. Fetch data based on Mission ID
    useEffect(() => {
        // Replace the fetchMissionData function in MissionDashboard.jsx
        const fetchMissionData = async () => {
            try {
                // Remove '/v1/webapi' if you already have it in your axios base URL
                const response = await axios.get(`/v1/webapi/missions/details/${projectID}`);
                
                // MongoDB shows 'aiResults' is a direct property of the document
                if (response.data && response.data.result) {
                    setMissionData(response.data.result);
                } else if (response.data) {
                    setMissionData(response.data);
                }
            } catch (err) {
                console.error("Error fetching mission AI results:", err);
            }
        };
        if (projectID) fetchMissionData();
    }, [projectID]);

    // 2. Initialize Histogram using aiResults.counts
    useEffect(() => {
        if (missionData?.aiResults?.counts && chartRef.current) {
            const chart = echarts.init(chartRef.current);
            const counts = missionData.aiResults.counts;
            
            const option = {
                tooltip: { trigger: 'axis' },
                grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
                xAxis: { 
                    type: 'category', 
                    data: Object.keys(counts),
                    axisLabel: { rotate: 45, fontSize: 10 }
                },
                yAxis: { type: 'value' },
                series: [{
                    name: 'Detected',
                    data: Object.values(counts),
                    type: 'bar',
                    itemStyle: { color: '#6366f1', borderRadius: [4, 4, 0, 0] }
                }]
            };
            chart.setOption(option);
            return () => chart.dispose();
        }
    }, [missionData]);

    return (
        <div className="container-fluid p-4" style={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
            {/* Header /}
            <div className="d-flex align-items-center gap-3 mb-4">
                <div className="bg-primary bg-opacity-10 p-2 rounded-3 text-primary">
                    <MapIcon size={24} />
                </div>
                <div>
                    <h4 className="fw-bold m-0 text-dark">Mission Analysis: {missionData?.name || 'Loading...'}</h4>
                    <small className="text-muted">ID: {projectID}</small>
                </div>
            </div>

            <div className="row g-4">
                {/* Left Column: 3D View & Histogram /}
                <div className="col-12 col-xl-8">
                    {/* The PlyView loads based on the same mission ID /}
                    <div className="card border-0 shadow-sm mb-4 overflow-hidden" style={{ height: '500px', borderRadius: '15px' }}>
                        {projectID && <PlyView plyurl={projectID} height={"100%"} />}
                    </div>
                    
                    <div className="card border-0 shadow-sm p-4" style={{ borderRadius: '15px' }}>
                        <div className="d-flex align-items-center gap-2 mb-3">
                            <BarChart3 size={20} className="text-primary" />
                            <h6 className="fw-bold m-0">Detection Distribution</h6>
                        </div>
                        <div ref={chartRef} style={{ width: '100%', height: '300px' }}></div>
                    </div>
                </div>

                {/* Right Column: AI Results Inventory /}
                <div className="col-12 col-xl-4">
                    {/* Inventory List /}
                    <div className="card border-0 shadow-sm p-4 mb-4" style={{ borderRadius: '15px', maxHeight: '550px' }}>
                        <h6 className="fw-bold text-secondary small mb-4 text-uppercase">AI Asset Inventory</h6>
                        <div className="overflow-auto pe-2" style={{ maxHeight: '450px' }}>
                            {missionData?.aiResults?.counts ? Object.entries(missionData.aiResults.counts).map(([name, count], i) => (
                                <div key={i} className="d-flex justify-content-between align-items-center p-3 mb-2 rounded-3 bg-light">
                                    <div className="d-flex align-items-center gap-3">
                                        <Box size={18} className="text-primary" />
                                        <span className="fw-semibold text-dark text-capitalize">{name}</span>
                                    </div>
                                    <span className="badge bg-white text-primary border">{count}</span>
                                </div>
                            )) : <div className="text-center py-5 text-muted">Awaiting AI results...</div>}
                        </div>
                    </div>

                    {/* Processing Stats /}
                    <div className="card border-0 shadow-sm p-4 text-white" style={{ borderRadius: '15px', background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)' }}>
                        <h6 className="small mb-4 text-uppercase text-white-50">Processing Performance</h6>
                        <div className="d-flex align-items-center gap-4">
                            <div className="bg-white bg-opacity-20 p-3 rounded-circle">
                                <Clock size={28} />
                            </div>
                            <div>
                                <p className="m-0 small text-white-50">Total images: {missionData?.aiResults?.processingStats?.imageCount || 0}</p>
                                <h4 className="fw-bold m-0">
                                    {missionData?.aiResults?.processingStats?.time || '0 min'}
                                </h4>
                                <small className="text-white-50">Model: {missionData?.processingStats?.modelUsed}</small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MissionDashboard;
*/