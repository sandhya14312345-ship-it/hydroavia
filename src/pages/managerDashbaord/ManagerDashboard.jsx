


// import React, { useEffect, useRef } from 'react';
// // Added missing Search import from lucide-react
// import { Plane, CloudSun, Wind, Package, Box, Map as MapIcon, Play, ChevronRight, Info, Droplets, ArrowUpRight, ArrowDownRight, Maximize2, Search } from 'lucide-react';
// import * as echarts from "echarts";
// import Projects from '../projects/Projects';
// import PlyView from '../../components/projects/PlyView';

// const ManagerDashboard = () => {
//     const heatmapRef = useRef(null);
//     const milestoneChartRef = useRef(null);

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


//     const projectID = "6953abfb4a9563a5281db3c8";
//     const syncLeftToRight = () => {

//     };

//     const leftPlyRef = useRef(null)

//     return (
//         <div className="container-fluid p-4">
//             {/* Header Info */}
//             <div className="d-flex justify-content-between align-items-center mb-4">
//                 <div className="d-flex align-items-center gap-3">
//                     <div className="bg-primary bg-opacity-10 p-2 rounded-3 text-primary">
//                         <MapIcon size={24} />
//                     </div>
//                     <div>
//                         <h4 className="fw-bold m-0 text-dark">HydroAvia <span className="text-muted fw-normal">DASHBOARD</span></h4>
//                         <div className="d-flex align-items-center gap-2 small text-secondary">
//                             <span className="badge bg-white border text-dark fw-normal rounded-pill px-3">Summary</span>
//                             <span className="badge bg-primary bg-opacity-10 text-primary fw-normal rounded-pill px-3">Towers</span>
//                         </div>
//                     </div>
//                 </div>
//                 <div className="d-flex gap-2">
//                     <button className="btn btn-white border glass-card btn-sm rounded-pill px-3 shadow-sm">
//                         <Search size={14} className="me-2 text-muted" /> Search tasks...
//                     </button>
//                     <button className="btn btn-white border glass-card btn-sm rounded-pill px-2">
//                         <Maximize2 size={14} />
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

// export default ManagerDashboard;


import React from 'react';
import { 
  Building2, 
  ClipboardCheck, 
  AlertCircle, 
  Zap, 
  TrendingUp, 
  TrendingDown, 
  Play, 
  MapPin, 
  Plane, 
  ChevronRight,
  MoreHorizontal,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

const OverviewDashboard= () => {
  return (
    <div className="c   bg-light min-vh-100">
      {/* Top Stats Bar */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Active Buildings', value: '3', sub: '', icon: <Building2 className="text-primary" /> },
          { label: 'Floors Inspected Today', value: '6', sub: '', icon: <ClipboardCheck className="text-info" /> },
          { label: 'Open Issues', value: '18', sub: <MoreHorizontal size={14} />, icon: <AlertTriangle className="text-warning" /> },
          { label: 'Critical Tasks', value: '5', sub: '48%', subColor: 'text-success', icon: <Zap className="text-danger" /> },
          { 
            label: 'Estimated Cost Exposure', 
            value: '₹1,23 Cr', 
            isLarge: true, 
            bg: 'bg-white', 
            customStyle: { background: 'linear-gradient(135deg, #ffffff 0%, #eef2ff 100%)' } 
          },
        ].map((stat, i) => (
          <div key={i} className={stat.isLarge ? 'col-12 col-md-4' : 'col-6 col-md-2'}>
            <div 
              className="card border-0 shadow-sm rounded-4 p-3 h-100" 
              style={stat.customStyle}
            >
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h3 className="fw-bold m-0">{stat.value}</h3>
                  <p className="text-secondary small m-0 mt-1" style={{ fontSize: '0.75rem' }}>{stat.label}</p>
                  {stat.sub && (
                    <span className={`small fw-bold ${stat.subColor || 'text-muted'}`}>
                      {stat.sub}
                    </span>
                  )}
                </div>
                {stat.icon && <div className="p-2 bg-light rounded-3">{stat.icon}</div>}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        {/* Left Main Content */}
        <div className="col-12 col-lg-8">
          {/* Building F Section */}
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold m-0">Building F</h5>
              <div className="d-flex gap-2">
                <button className="btn btn-light btn-sm rounded-pill px-3 active border">
                  <Plane size={14} className="me-2" /> Mission 45
                </button>
                <button className="btn btn-light btn-sm rounded-pill px-3 border text-secondary">
                   Mission 93 201
                </button>
                <button className="btn btn-light btn-sm rounded-pill px-3 border text-secondary">
                  HA-07 <ChevronRight size={12} />
                </button>
              </div>
            </div>

            <div className="row g-3">
              <div className="col-md-7">
                <div className="position-relative rounded-4 overflow-hidden border shadow-sm">
                  <img 
                    src="/images/Construction.jpeg" 
                    alt="Building progress" 
                    className="w-100 object-fit-cover"
                    style={{ height: '300px' }}
                  />
                  <div className="position-absolute bottom-0 start-0 w-100 p-3 bg-white bg-opacity-75 backdrop-blur-sm d-flex justify-content-between align-items-center">
                    <div className="d-flex gap-3 small fw-bold">
                       <span>Mission 45</span>
                       <span className="text-muted">Mission 93</span>
                       <span className="text-muted">HA-07</span>
                    </div>
                    <span className="badge bg-primary rounded-pill px-3">May</span>
                  </div>
                </div>
              </div>
              <div className="col-md-5">
                <div className="p-3 bg-light rounded-4 border h-100">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h6 className="fw-bold m-0">Floor 25</h6>
                    <MoreHorizontal size={16} className="text-muted" />
                  </div>
                  <div className="vstack gap-3">
                    {[
                      { label: 'Critical', color: 'bg-danger', status: 'critical' },
                      { label: 'Issue', color: 'bg-warning', status: 'issue' },
                      { label: 'Pass', color: 'bg-success', status: 'pass' },
                      { label: 'Pass', color: 'bg-success', status: 'pass' },
                      { label: 'Pass', color: 'bg-success', status: 'pass' },
                    ].map((item, i) => (
                      <div key={i} className="d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center gap-2">
                          <div className={`rounded-circle ${item.color}`} style={{ width: '8px', height: '8px' }}></div>
                          <span className="small fw-medium text-secondary">{item.label}</span>
                        </div>
                        <div className={`rounded-pill ${item.color} opacity-50`} style={{ height: '8px', width: '60px' }}></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Priority Tasks Section */}
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold m-0">Priority Tasks</h5>
              <ChevronRight size={20} className="text-muted" />
            </div>
            <div className="vstack gap-3">
              {[
                { 
                  title: 'Repair Beam Crack 7', 
                  loc: 'Building F', 
                  time: 'Today', 
                  status: 'critical', 
                  img: 'https://images.unsplash.com/photo-1590486803833-ffc45744f60d?auto=format&fit=crop&q=80&w=200' 
                },
                { 
                  title: 'Fix Pipe Leak', 
                  loc: 'Building F', 
                  time: 'Today', 
                  status: 'critical', 
                  img: 'https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&q=80&w=200' 
                },
                { 
                  title: 'Bolt Replacement', 
                  loc: 'Building F', 
                  time: 'Low', 
                  status: 'pass', 
                  img: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&q=80&w=200' 
                },
              ].map((task, i) => (
                <div key={i} className="d-flex align-items-center justify-content-between p-2 rounded-3 hover-bg-light transition-all">
                  <div className="d-flex align-items-center gap-3">
                    <div className={`p-2 rounded-circle ${task.status === 'critical' ? 'bg-danger bg-opacity-10 text-danger' : 'bg-success bg-opacity-10 text-success'}`}>
                      {task.status === 'critical' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
                    </div>
                    <div>
                      <h6 className="fw-bold m-0 small">{task.title}</h6>
                      <div className="d-flex align-items-center gap-1 text-muted small" style={{ fontSize: '0.7rem' }}>
                         <MapPin size={10} /> {task.loc}
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-4">
                    <span className={`badge rounded-pill fw-normal px-3 ${task.time === 'Today' ? 'bg-primary bg-opacity-10 text-primary' : 'bg-warning bg-opacity-10 text-warning'}`}>
                      {task.time}
                    </span>
                    <img src={task.img} alt="Task thumb" className="rounded-3" style={{ width: '80px', height: '45px', objectFit: 'cover' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar Content */}
        <div className="col-12 col-lg-4">
          {/* Recent Trends Card */}
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h6 className="fw-bold m-0 text-dark">Recent Trends</h6>
              <ChevronRight size={18} className="text-muted" />
            </div>
            
            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="small text-secondary">Risk Exposure</span>
                <span className="small fw-bold">12%</span>
              </div>
              <div className="progress" style={{ height: '6px' }}>
                <div className="progress-bar bg-success" style={{ width: '12%' }}></div>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-4">
              <span className="small text-secondary">Compliance</span>
              <span className="small fw-bold text-success">+ 6% <TrendingUp size={12} className="ms-1" /></span>
            </div>

            <div className="d-flex justify-content-between align-items-center">
              <div>
                <span className="small text-secondary d-block">Rework Cost</span>
                <span className="fw-bold">₹ 24L</span>
                <small className="text-muted d-block" style={{ fontSize: '0.65rem' }}>This month</small>
              </div>
              <div className="text-end">
                <span className="small text-secondary d-block">Rework Cost</span>
                <span className="fw-bold">₹ 24L</span>
                <small className="text-muted d-block" style={{ fontSize: '0.65rem' }}>This month</small>
              </div>
            </div>
          </div>

          {/* Live Mission Card */}
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h6 className="fw-bold m-0">Live Mission</h6>
              <ChevronRight size={18} className="text-muted" />
            </div>

            <div className="position-relative rounded-4 overflow-hidden mb-4 border">
              <img 
                src="/images/Construction.jpeg" 
                alt="Map view" 
                className="w-100 object-fit-cover"
                style={{ height: '180px' }}
              />
              <div className="position-absolute top-50 start-50 translate-middle">
                 <div className="bg-success rounded-circle border border-4 border-white shadow shadow-lg" style={{ width: '16px', height: '16px' }}></div>
              </div>
              <div className="position-absolute bottom-0 start-0 w-100 p-2 bg-dark bg-opacity-50 text-white d-flex justify-content-between align-items-center px-3">
                 <div className="d-flex align-items-center gap-2 small">
                    <Plane size={14} className="text-info" />
                    <span>Drone HA-07</span>
                 </div>
                 <ChevronRight size={14} />
              </div>
            </div>

            <div className="p-3 bg-light rounded-4 mb-4 border">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold m-0 small">Live Mission</h6>
                <span className="badge bg-success bg-opacity-10 text-success rounded-pill">Today</span>
              </div>
              <div className="vstack gap-2 small text-secondary">
                <div className="d-flex align-items-center gap-2">
                  <div className="bg-success rounded-circle" style={{ width: '8px', height: '8px' }}></div>
                  <span>HA-07</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <MoreHorizontal size={14} />
                  <span>Inspection <span className="text-success fw-bold ms-2">+ Live</span></span>
                </div>
              </div>
            </div>

            <div className="d-flex gap-2">
              <button className="btn btn-primary rounded-pill flex-grow-1 py-2 fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm">
                <Play size={16} fill="currentColor" /> Start Task
              </button>
              <button className="btn btn-light border rounded-pill p-2 px-3">
                <MoreHorizontal size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverviewDashboard;
