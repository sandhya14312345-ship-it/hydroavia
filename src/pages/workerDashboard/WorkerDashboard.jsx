// import React, { useState } from 'react';

// // function WorkerDashboard() {
// //     return (
// //         <div>

// //         </div>
// //     );
// // }

// // export default WorkerDashboard;




// // import TaskCard from './TaskCard';
// import ProgressCard from '../../components/workerDashboard/ProgressCard';
// import CurrentTaskCard from '../../components/workerDashboard/CurrentTaskCard';
// import NextMissionCard from '../../components/workerDashboard/NextMissionCard';
// import TaskCard from '../../components/workerDashboard/TaskCard';
// import RecentProgressCard from '../../components/workerDashboard/RecentProgressCard';

// const INITIAL_TASKS = [
//     {
//         id: '1',
//         title: 'Repair Beam Crack',
//         building: 'Building F',
//         floor: 'Floor 13',
//         beam: 'Beam B3',
//         priority: 'Critical',
//         due: 'Today',
//         status: 'in-progress',
//         instructions: ['Clean surface', 'Apply reinforcement', 'Seal crack'],
//         image: 'https://images.unsplash.com/photo-1590479773265-7464e5d48118?auto=format&fit=crop&q=80&w=400'
//     },
//     {
//         id: '2',
//         title: 'Fix Pipe Leak',
//         building: 'Building F',
//         floor: 'Floor 24',
//         priority: 'High',
//         due: 'Today',
//         status: 'pending'
//     },
//     {
//         id: '3',
//         title: 'Bolt Replacement',
//         building: 'Building F',
//         floor: 'Floor 2',
//         priority: 'Medium',
//         due: 'Friday',
//         status: 'pending'
//     }
// ];





// const WorkerDashboard = () => {

//     const [tasks] = useState(INITIAL_TASKS);
//     const [activeTab, setActiveTab] = useState('Tasks');

//     const currentTask = tasks.find(t => t.status === 'in-progress') || tasks[0];
//     const nextTask = tasks.find(t => t.status === 'pending');

//     return (
//         <div className="container-fluid p-0">
//             <div className="row g-4">

//                 {/* Left Column: Tasks and Progress */}
//                 <div className="col-12 col-xl-7">
//                     <div className='bg-white p-3 shadow-sm mb-3'><div className="mb-2">

//                         <p className="text-muted small">You have <span className="text-dark fw-bold">{tasks.length} tasks</span> today</p>
//                     </div>

//                         <div className="d-grid gap-3 mb-3 ">
//                             {tasks.map(task => (
//                                 <TaskCard key={task.id} task={task} />
//                             ))}
//                         </div>
//                     </div>


//                     <div className="d-grid gap-4 card border-0 shadow-sm p-3 mb-3">
//                         <ProgressCard
//                             title="Recent Progress"
//                             stats={{ tasksCompleted: 1, totalTasks: 3, photosUploaded: 2 }}
//                             showImages
//                         />
//                         <ProgressCard
//                             title="Daily Overview"
//                             stats={{ tasksCompleted: 1, totalTasks: 3, photosUploaded: 1 }}
//                         />
//                     </div>

//                     <div className="d-grid gap-4  card border-0 shadow-sm p-3">  <RecentProgressCard /></div>


//                 </div>

//                 {/* Right Column: Active Monitoring */}
//                 <div className="col-12 col-xl-5">
//                     <div className="d-grid gap-4">
//                         <CurrentTaskCard task={currentTask} />
//                         {nextTask && <NextMissionCard task={nextTask} />}
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default WorkerDashboard;

import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';

// --- Data ---
const RAW_DATA = [
  {
    "_id": "69802690bbf7b66819405001",
    "mission": "45",
    "project": "65cfa12e8a1f9b0012ab3456",
    "taskName": "Repair Beam Crack",
    "taskID": "HYD-0001",
    "assignedID": "695e3ea6c5e986fcd7a9731b",
    "location": "Building F | Floor 13 | Beam B3",
    "floor": "13",
    "instructions": ["Clean surface", "Apply reinforcement", "Seal crack"],
    "attachments": [
      {
        "id": "att-1",
        "type": "image",
        "url": "https://picsum.photos/seed/crack/600/400",
        "thumbnailUrl": "https://picsum.photos/seed/crack/150/100",
        "fileName": "beam_crack_close_up.jpg",
        "comment": "Close-up of the hairline fracture showing moisture penetration.",
        "date": "2026-02-02T05:10:00.000Z",
        "size": "1.2 MB"
      }
    ],
    "status": "In Progress",
    "priority": "Critical",
    "workProgress": 5.0,
    "totalHours": 10.0,
    "spentHours": 1.0,
    "startDate": "2026-02-01T18:30:00.000Z",
    "endDate": "2026-02-05T18:30:00.000Z",
    "createdAt": "2026-02-01T04:00:00.000Z"
  },
  {
    "_id": "69802690bbf7b66819405002",
    "mission": "42",
    "project": "65cfa12e8a1f9b0012ab3456",
    "taskName": "Foundation inspection",
    "taskID": "HYD-0002",
    "assignedID": "695e3ea6c5e986fcd7a9731b",
    "location": "Building A | Floor 01 | Section Z",
    "floor": "01",
    "instructions": ["Survey perimeter", "Check pile integrity", "Log findings"],
    "attachments": [
      {
        "id": "att-1",
        "type": "image",
        "url": "https://images.unsplash.com/photo-1541888946425-d81bb19480c5?auto=format&fit=crop&q=80&w=800",
        "thumbnailUrl": "https://picsum.photos/seed/foundation/150/100",
        "fileName": "inspection_01.jpg",
        "comment": "Verification of load-bearing piles.",
        "date": "2026-02-02T05:10:00.000Z",
        "size": "1.2 MB"
      }
    ],
    "status": "New",
    "priority": "Normal",
    "workProgress": 0.0,
    "totalHours": 12.0,
    "spentHours": 0.0,
    "startDate": "2026-02-02T18:30:00.000Z",
    "endDate": "2026-02-06T18:30:00.000Z",
    "createdAt": "2026-02-01T05:00:00.000Z"
  }
];

// --- Sub-Components ---

const Badge = ({ priority }) => {
  const p = priority?.toLowerCase() || 'normal';
  const bg = p === 'critical' ? "bg-danger" : p === 'normal' ? "bg-primary" : "bg-secondary";
  return (
    <span className={`badge badge-priority rounded-1 ${bg}`}>
      <span className="me-1">•</span> {priority}
    </span>
  );
};

const TaskItem = ({ task, onStart }) => (
  <div className="card shadow-sm border-0 mb-3">
    <div className="card-body d-flex justify-content-between align-items-start">
      <div>
        <Badge priority={task.priority} />
        <h5 className="card-title fw-bold mt-2 mb-1 text-dark">{task.taskName}</h5>
        <p className="card-subtitle mb-1 text-muted small fw-medium">ID: {task.taskID} | {task.status}</p>
        <small className="text-muted" style={{ fontSize: '0.75rem' }}>Progress: {task.workProgress}%</small>
      </div>
      <button 
        onClick={() => onStart(task._id)}
        className="btn btn-primary-custom align-self-end mt-4"
        style={{ fontSize: '0.85rem' }}
      >
        {task.status === 'In Progress' ? 'Continue' : 'Start Task'}
      </button>
    </div>
  </div>
);

const ProgressCard = ({ stats }) => {
  const percentage = stats.totalToday > 0 ? (stats.completedToday / stats.totalToday) * 100 : 0;
  return (
    <div className="card shadow-sm border-0 mb-3">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="text-muted fw-bold mb-0 small">Recent Progress</h6>
          <span className="text-muted small">→</span>
        </div>
        <div className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div className="d-flex align-items-center gap-2">
              <div className="rounded-circle bg-danger-subtle text-danger d-flex align-items-center justify-content-center" style={{ width: '20px', height: '20px', fontSize: '10px' }}>✕</div>
              <span className="small fw-semibold text-secondary">Tasks Completed Today</span>
            </div>
            <span className="small fw-bold text-dark">{stats.completedToday} / {stats.totalToday}</span>
          </div>
          <div className="progress bg-light">
            <div className="progress-bar" role="progressbar" style={{ width: `${percentage}%` }} />
          </div>
        </div>
        <div>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div className="d-flex align-items-center gap-2">
              <div className="rounded-circle bg-warning-subtle text-warning d-flex align-items-center justify-content-center" style={{ width: '20px', height: '20px', fontSize: '10px' }}>✓</div>
              <span className="small fw-semibold text-secondary">Photos Uploaded Today</span>
            </div>
            <span className="small fw-bold text-dark">{stats.photosUploaded}</span>
          </div>
          <div className="row g-2">
            {stats.thumbnails.map((url, i) => (
              <div key={i} className="col-6">
                <div className="img-container border" style={{ aspectRatio: '16/9' }}>
                  <img src={url} alt={`Thumb ${i}`} className="w-100 h-100 object-fit-cover" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const CurrentTask = ({ task }) => {
  const mainImage = '/images/Construction.jpeg';
  
  return (
    <div className="card shadow-sm border-0 overflow-hidden mb-3">
      {/* Header */}
      <div className="card-header bg-white border-bottom-0 p-3 d-flex justify-content-between align-items-center">
        <h6 className="mb-0 fw-bold text-dark" style={{ fontSize: '1.1rem' }}>Current Task</h6>
        <span className="text-muted" style={{ fontSize: '0.9rem' }}>&gt;</span>
      </div>

      {/* Main Image with Annotation */}
      <div className="img-container rounded-0 p-3" style={{ aspectRatio: '16/9' }}>
        <img src={mainImage} alt="Task site" className="w-100 h-100 object-fit-cover" />
        <div className="annotation-dot" style={{ top: '45%', left: '70%', background: '#ff3b30' }}></div>
      </div>

      {/* Nav Strip */}
      <div className="d-flex justify-content-between align-items-center px-3 py-2 border-bottom" style={{ backgroundColor: '#f9fafb', fontSize: '12px' }}>
        <div className="d-flex align-items-center gap-2">
          <span className="text-secondary opacity-75">🏗️</span>
          <span className="text-secondary fw-bold">Mission {task.mission}</span>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="text-secondary opacity-75">📐</span>
          <span className="text-secondary fw-bold">Floor {task.floor || '13'}</span>
        </div>
        <span className="text-muted">&gt;</span>
      </div>

      {/* Content Body */}
      <div className="card-body py-4 px-3">
        <h3 className="fw-bold text-dark mb-2" style={{ letterSpacing: '-0.01em' }}>{task.taskName}</h3>
        <p className="text-muted mb-2 fw-medium" style={{ fontSize: '14px' }}>{task.location}</p>
        <p className={`fw-bold mb-4 ${task.priority === 'Critical' ? 'text-danger' : 'text-primary'}`} style={{ fontSize: '14px' }}>{task.priority}</p>
        
        <div className="instructions-section">
          <h6 className="fw-bold text-dark mb-3">Instructions:</h6>
          <ol className="ps-3 text-secondary fw-medium" style={{ fontSize: '14px' }}>
            {task.instructions?.map((inst, idx) => (
              <li key={idx} className="mb-2">{inst}</li>
            )) || <li>No instructions provided</li>}
          </ol>
        </div>
      </div>

      {/* Footer Buttons */}
      <div className="d-flex border-top">
        <button className="btn w-50 rounded-0 py-3 fw-bold text-white border-end" style={{ backgroundColor: '#6c8edb', fontSize: '13px' }}>
          Mark as Completed
        </button>
        <button className="btn w-50 rounded-0 py-3 fw-bold text-white" style={{ backgroundColor: '#89a7e6', fontSize: '13px' }}>
          Upload Photo
        </button>
      </div>
    </div>
  );
};

const NextMission = ({ task }) => {
  const missionImage = '/images/Construction.jpeg';
  return (
    <div className="card shadow-sm border-0 mb-3 overflow-hidden">
      <div className="card-header bg-white border-bottom-0 p-3 d-flex justify-content-between align-items-center pb-0">
        <h6 className="mb-0 fw-bold text-dark" style={{ opacity: 0.8, fontSize: '1.1rem' }}>Next Mission</h6>
        <span className="text-muted" style={{ fontSize: '0.8rem' }}>&gt;</span>
      </div>
      <div className="px-3 py-2">
        <p className="text-muted mb-2 fw-medium" style={{ fontSize: '14px' }}>Building F | Floor 25</p>
        <div className="d-flex justify-content-between align-items-center">
           <div className="d-flex align-items-center gap-2 text-primary fw-bold" style={{ fontSize: '13px' }}>
              <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: '18px', height: '18px', fontSize: '10px' }}>+</div>
              Today
           </div>
           <div className="text-muted fw-bold" style={{ fontSize: '12px' }}>
              <span style={{ fontSize: '10px', display: 'inline-block', marginRight: '4px' }}>≽</span> Today
           </div>
        </div>
      </div>
      <div className="px-3 pb-3">
        <div className="img-container border" style={{ height: '180px' }}>
           <img src={missionImage} alt="Next" className="w-100 h-100 object-fit-cover" />
        </div>
      </div>
      <div className="px-3 py-2 bg-light d-flex justify-content-between align-items-center border-top">
        <div className="d-flex align-items-center gap-2">
           <span style={{ fontSize: '16px' }}>🏗️</span>
           <span className="text-secondary fw-bold" style={{ fontSize: '12px' }}>Building F | Floor 25</span>
        </div>
        <span className="text-muted" style={{ fontSize: '12px' }}>&gt;</span>
      </div>
    </div>
  );
};

// --- Main App Component ---

const WorkerDashboard = () => {
  const [tasks] = useState(RAW_DATA);
  const [activeTask, setActiveTask] = useState(
    RAW_DATA.find(t => t.status === 'In Progress') || RAW_DATA[0]
  );

  const handleStartTask = (id) => {
    const selected = tasks.find(t => t._id === id);
    if (selected) setActiveTask(selected);
  };

  const stats = {
    completedToday: tasks.filter(t => t.workProgress === 100).length,
    totalToday: tasks.length,
    photosUploaded: tasks.reduce((acc, t) => acc + t.attachments.filter(a => a.type === 'image').length, 0),
    thumbnails: tasks.flatMap(t => t.attachments.filter(a => a.type === 'image').map(a => a.url)).slice(0, 4)
  };

  const nextTaskCandidate = tasks.find(t => t._id !== activeTask._id) || tasks[0];

  return (
    <div className=" ">
     

      <div className="row g-4">
        {/* Left Column */}
        <div className="col-12 col-md-6 card shadow-sm border-0 p-3">
             <header className="mb-4">
        <h5 className="text-muted fw-normal">
          Field Operations: <span className="text-dark fw-bold">{tasks.length} tasks</span> assigned
        </h5>
      </header>
          <section>
            <h6 className="text-muted small fw-bold text-uppercase mb-3">Pending Work</h6>
            {tasks.map(task => (
              <TaskItem key={task._id} task={task} onStart={handleStartTask} />
            ))}
            <ProgressCard stats={stats} />
          </section>
        </div>

        {/* Right Column */}
        <div className="col-12 col-md-6">
          <section>
            <CurrentTask task={activeTask} />
            <NextMission task={nextTaskCandidate} />
            
            <div className="card shadow-sm border-0">
              <div className="card-body d-flex align-items-center gap-3">
                 <div className="bg-primary-subtle p-3 rounded-3 text-primary" style={{ fontSize: '20px' }}>🏗️</div>
                 <div>
                    <h6 className="mb-0 fw-bold">Project Ref: {activeTask.project.substring(0, 8)}</h6>
                    <small className="text-muted">Active Session</small>
                 </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};


export default WorkerDashboard;