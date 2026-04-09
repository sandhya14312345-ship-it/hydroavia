
import React, { useState, useMemo, useEffect } from 'react';
import {
    Plus, ChevronLeft, MapPin, Layers, Timer, Calendar,
    Trash2, FileText, History, CheckCircle2, Paperclip,
    Bold, Italic, Volume2, Video, ImageIcon, Info, User, List, Activity,
    ShieldCheck, Briefcase, UserCheck, Eye, ArrowRight
} from 'lucide-react';
const TaskFormPage = React.lazy(() => import('../../components/tasks/CreateTaskForm'));
import { useGetTasklistQuery } from '../../services/tasks/taskService';
import { useMissionsList } from '../../app/customHooks/UseMissionsList';
import { useProjectsList } from '../../app/customHooks/UseProjectsList';
import { useUserRoleList } from '../../app/customHooks/UseUserRoleList';
const TaskListTable = React.lazy(() => import('../../components/tasks/TaskListTable'));
import { Pagination } from 'rsuite';
import { useNavigate } from 'react-router-dom';
import { useUserDetails } from '../../app/customHooks/UseUserDetails';
const TaskView = React.lazy(() => import('../../components/tasks/TaskView'));
import "../../components/tasks/taskviewStyle.css"


function getDuration(startDate, endDate) {
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();

    if (isNaN(start) || isNaN(end) || end < start) {
        return "0h";
    }

    const diffMs = end - start;

    const MS_IN_HOUR = 1000 * 60 * 60;
    const MS_IN_DAY = MS_IN_HOUR * 24;

    const days = Math.floor(diffMs / MS_IN_DAY);
    const hours = Math.floor((diffMs % MS_IN_DAY) / MS_IN_HOUR);

    let result = [];
    if (days > 0) result.push(`${days}d`);
    if (hours > 0) result.push(`${hours}h`);

    return result.join(" ") || "0h";
}

const INITIAL_TASKS = [
    // {
    //     taskID: "TSK-1024",
    //     taskName: "Foundation Stability Audit",
    //     mission: "Structural Audit 2025",
    //     project: "Tower Foundation A",
    //     assignedTo: ["John Smith", "Jane Doe"],
    //     location: "Sector 7G - Main Support",
    //     description: "Perform deep ultrasonic scans of the primary footings. Report any micro-fractures in the concrete density.",
    //     status: "In Progress",
    //     priority: "Critical",
    //     startDate: "2024-05-01T08:00",
    //     endDate: "2024-05-05T17:00",
    //     duration: "4d 9h",
    //     reviewer: "Senior Expert A",
    //     accountable: "Operations Director",
    //     assignedBy: "Admin CEO",
    //     activities: [{ user: "Admin CEO", action: "Initialized mission node", time: "08:00 AM" }]
    // },
    // {
    //     taskID: "TSK-1025",
    //     taskName: "Thermal Valve Calibration",
    //     mission: "Hydro-Thermal Mission",
    //     project: "Cooling Valve Check",
    //     assignedTo: ["Alex Jones"],
    //     location: "Mechanical Room 4",
    //     description: "Reset the pressure thresholds on valves V-102 through V-109. Ensure hydraulic fluid levels are optimal.",
    //     status: "Done",
    //     priority: "High",
    //     startDate: "2024-04-28T10:00",
    //     endDate: "2024-04-29T14:00",
    //     duration: "1d 4h",
    //     reviewer: "Safety Officer Alpha",
    //     accountable: "Asset Manager B",
    //     assignedBy: "Admin CEO",
    //     activities: [{ user: "Admin CEO", action: "Initialized mission node", time: "10:15 AM" }]
    // },
    // {
    //     taskID: "TSK-1026",
    //     taskName: "Flood System Stress Test",
    //     mission: "Emergency Response",
    //     project: "Flood Deluge System",
    //     assignedTo: ["Sarah Wilson", "Mike Ross"],
    //     location: "Perimeter Wall South",
    //     description: "Simulate a Level 3 flood event. Monitor deluge response times and pump throughput.",
    //     status: "In Review",
    //     priority: "Normal",
    //     startDate: "2024-05-10T09:00",
    //     endDate: "2024-05-11T12:00",
    //     duration: "1d 3h",
    //     reviewer: "Regulatory Lead 1",
    //     accountable: "Site General Manager",
    //     assignedBy: "Admin CEO",
    //     activities: [{ user: "Admin CEO", action: "Initialized mission node", time: "11:30 AM" }]
    // },
    // {
    //     taskID: "TSK-1027",
    //     taskName: "Primary Pipe Insulation Repair",
    //     mission: "Hydro-Thermal Mission",
    //     project: "Primary Pipe Insulation",
    //     assignedTo: ["John Smith"],
    //     location: "Main Pipeline Junction B",
    //     description: "Replace degraded fiberglass wrap on the 48-inch main return line. Check for condensation buildup.",
    //     status: "New",
    //     priority: "Medium",
    //     startDate: "2024-05-15T08:00",
    //     endDate: "2024-05-16T17:00",
    //     duration: "1d 9h",
    //     reviewer: "Senior Expert A",
    //     accountable: "Operations Director",
    //     assignedBy: "Admin CEO",
    //     activities: [{ user: "Admin CEO", action: "Initialized mission node", time: "09:00 AM" }]
    // },
    // {
    //     taskID: "TSK-1028",
    //     taskName: "Backup Generator Mesh Update",
    //     mission: "Emergency Response",
    //     project: "Backup Generator Mesh",
    //     assignedTo: ["Jane Doe", "Sarah Wilson"],
    //     location: "Power Substation 2",
    //     description: "Update the digital control mesh for generators G-01 and G-02. Verify automatic failover protocols.",
    //     status: "In Progress",
    //     priority: "Critical",
    //     startDate: "2024-05-02T13:00",
    //     endDate: "2024-05-03T18:00",
    //     duration: "1d 5h",
    //     reviewer: "Safety Officer Alpha",
    //     accountable: "Site General Manager",
    //     assignedBy: "Admin CEO",
    //     activities: [{ user: "Admin CEO", action: "Initialized mission node", time: "01:45 PM" }]
    // },
    // {
    //     taskID: "TSK-1029",
    //     taskName: "Block B Facade Inspection",
    //     mission: "Structural Audit 2025",
    //     project: "External Facade Block B",
    //     assignedTo: ["Alex Jones"],
    //     location: "Block B North Face",
    //     description: "Use high-resolution drone imagery to inspect structural integrity of glass panel mounts.",
    //     status: "New",
    //     priority: "Normal",
    //     startDate: "2024-05-20T07:00",
    //     endDate: "2024-05-20T19:00",
    //     duration: "0d 12h",
    //     reviewer: "Regulatory Lead 1",
    //     accountable: "Asset Manager B",
    //     assignedBy: "Admin CEO",
    //     activities: [{ user: "Admin CEO", action: "Initialized mission node", time: "03:20 PM" }]
    // },
    // {
    //     taskID: "TSK-1030",
    //     taskName: "Thermal Sensor Calibration",
    //     mission: "Hydro-Thermal Mission",
    //     project: "Sensor Calibration",
    //     assignedTo: ["John Smith", "Mike Ross"],
    //     location: "Thermal Exchange Unit 9",
    //     description: "Recalibrate the infrared sensors following the coolant leak repair. Ensure variance is within +/- 0.5 degrees.",
    //     status: "Rejected",
    //     priority: "High",
    //     startDate: "2024-04-25T08:00",
    //     endDate: "2024-04-25T16:00",
    //     duration: "0d 8h",
    //     reviewer: "Senior Expert A",
    //     accountable: "Operations Director",
    //     assignedBy: "Admin CEO",
    //     activities: [{ user: "Admin CEO", action: "Initialized mission node", time: "08:15 AM" }]
    // },
    // {
    //     taskID: "TSK-1031",
    //     taskName: "Gutter Clearance Phase 1",
    //     mission: "Structural Audit 2025",
    //     project: "Roof Guttering Phase 1",
    //     assignedTo: ["Mike Ross"],
    //     location: "Admin Block Roof - East",
    //     description: "Remove debris from main drainage channels to prevent water ingress during monsoon season.",
    //     status: "Closed",
    //     priority: "Low",
    //     startDate: "2024-04-20T09:00",
    //     endDate: "2024-04-20T17:00",
    //     duration: "0d 8h",
    //     reviewer: "Safety Officer Alpha",
    //     accountable: "Site General Manager",
    //     assignedBy: "Admin CEO",
    //     activities: [{ user: "Admin CEO", action: "Initialized mission node", time: "10:00 AM" }]
    // }
];

const TasksPage = ({ role }) => {
    const [view, setView] = useState('card');
    // const [tasks, setTasks] = useState(INITIAL_TASKS);
    const [selectedTask, setSelectedTask] = useState(null);
    const [viewMode, setViewMode] = useState('card');
    const [activeTab, setActiveTab] = useState("All");
    const {userDetails}=useUserDetails()
    const { missionsObj } = useMissionsList()
    const { projectNameObj } = useProjectsList()
    const navigate = useNavigate()

    const { userListObj } = useUserRoleList()
    const [totalTasks, setTotalTasks] = useState(0)
    const [tasks, setTasks] = useState([])
    const [searchdata, setsearchdata] = useState("");
    const [limit, setLimit] = React.useState(12);
    const [page, setPage] = React.useState(1);
    const [skip, setskip] = useState(limit * (page - 1));
    const [reqData, setReqData] = useState({})

    const { data } = useGetTasklistQuery(reqData, { skip: Object.keys(reqData).length == 0 })
    useEffect(() => {
        if (data?.status) {
            console.log(data)
            setTasks(data?.result)
            setTotalTasks(data?.totalTasks)
            // totalTasks

        }
    }, [data])

    useEffect(() => {

        setReqData({
            skip: skip,
            limit: limit,
            search: searchdata,
            page: page,
            status: activeTab
        });

    }, [page, skip, limit, searchdata, activeTab]);

    const handleChangeLimit = (val) => {
        setskip(0);
        setLimit(val);
        setPage(1);
    };

    const setPagelimit = (i) => {
        setskip(limit * (i - 1));
        setPage(i);
    };

    useEffect(() => {
        setActiveTab("All");
    }, [viewMode])

    console.log(activeTab)

    const openTaskview = (taskID) => {
        navigate(taskID)
    }

    const closeTaskForm=()=>{
    setView("LIST");
    }

    const StatusBadge = ({ status }) => {
        const colorMap = {
            'New': 'bg-primary-subtle text-primary',
            'In Progress': 'bg-info-subtle text-info',
            'In Review': 'bg-warning-subtle text-warning',
            'Reviewed': 'bg-success-subtle text-success',
            'Done': 'bg-success text-white',
            'Closed': 'bg-secondary text-white',
            'Rejected': 'bg-danger-subtle text-danger'
        };
        return <span className={`badge rounded-pill fw-bold text-uppercase px-2 ${colorMap[status] || 'bg-light text-dark'}`} style={{ fontSize: '0.65rem' }}>{status}</span>;
    };

    const PriorityBadge = ({ priority }) => {
        const colorMap = {
            'critical': 'bg-danger',
            'high': 'bg-warning',
            'normal': 'bg-primary',
            'low': 'bg-secondary',
            'issue': 'bg-dark'
        };
        return <span className={`badge rounded-pill fw-black px-2 ${colorMap[priority] || 'bg-light'}`} style={{ fontSize: '0.65rem', padding: "5px", textTransform: "capitalize" }}>{priority}</span>;
    };

    if (view === 'CREATE') return <React.Suspense><TaskFormPage closeTaskForm={closeTaskForm} /></React.Suspense>;


    if (view === 'DETAIL' && selectedTask) {
        return <TaskView setView={setView} />
        // return (
        //     <div className="container-fluid pb-5">
        //         <div className="d-flex align-items-center gap-3 mb-5">
        //             <button onClick={() => setView('LIST')} className="btn btn-light rounded-circle shadow-sm"><ChevronLeft size={20} /></button>
        //             <div className="d-flex align-items-center gap-3">
        //                 <StatusBadge status={selectedTask.status} />
        //                 <h1 className="fw-black text-dark mb-0 tracking-tighter">{selectedTask.taskID}: {selectedTask.taskName}</h1>
        //             </div>
        //         </div>

        //         <div className="row g-5">
        //             <div className="col-lg-8">
        //                 <section className="mb-5">
        //                     <h5 className="fw-black text-uppercase tracking-widest text-primary mb-4 d-flex align-items-center gap-2">
        //                         <FileText size={20} /> Technical Directive
        //                     </h5>
        //                     <div className="card border-0 bg-white p-4 shadow-sm rounded-4">
        //                         <p className="lead fw-medium mb-0">{selectedTask.description || 'No directive text provided.'}</p>
        //                     </div>
        //                 </section>

        //                 <section>
        //                     <h5 className="fw-black text-uppercase tracking-widest text-primary mb-4 d-flex align-items-center gap-2">
        //                         <History size={20} /> Task Registry / Activities
        //                     </h5>
        //                     <div className="list-group list-group-flush border rounded-4 bg-white shadow-sm overflow-hidden">
        //                         {selectedTask.activities.map((act, i) => (
        //                             <div className="list-group-item p-4" key={i}>
        //                                 <div className="d-flex justify-content-between align-items-center mb-2">
        //                                     <div className="d-flex align-items-center gap-2">
        //                                         <div className="bg-light p-2 rounded-circle"><User size={16} /></div>
        //                                         <span className="fw-black text-uppercase small">{act.user}</span>
        //                                     </div>
        //                                     <span className="small text-muted fw-bold">{act.time}</span>
        //                                 </div>
        //                                 <p className="mb-0 text-muted">{act.action}</p>
        //                             </div>
        //                         ))}
        //                     </div>
        //                 </section>
        //             </div>

        //             <div className="col-lg-4">
        //                 <div className="card shadow-sm border-0 mb-4 rounded-4">
        //                     <div className="card-body p-4">
        //                         <h6 className="fw-black text-uppercase opacity-50 mb-4 tracking-widest">Metadata Terminal</h6>
        //                         <div className="mb-3">
        //                             <label className="small fw-bold text-muted d-block">Mission Node</label>
        //                             <span className="fw-bold">{selectedTask.mission}</span>
        //                         </div>
        //                         <div className="mb-3">
        //                             <label className="small fw-bold text-muted d-block">Project Context</label>
        //                             <span className="fw-bold">{selectedTask.project}</span>
        //                         </div>
        //                         <div className="mb-3">
        //                             <label className="small fw-bold text-muted d-block">Asset Location</label>
        //                             <div className="d-flex align-items-center gap-2 text-primary">
        //                                 <MapPin size={16} /> <span className="fw-bold">{selectedTask.location || 'Central Facility'}</span>
        //                             </div>
        //                         </div>
        //                         <div className="mb-3">
        //                             <label className="small fw-bold text-muted d-block mb-1">assignedTo</label>
        //                             <div className="avatar-stack">
        //                                 {selectedTask?.assignedTo?.map(a => (
        //                                     <div className="avatar" title={a} key={a}>{a[0]}</div>
        //                                 ))}
        //                             </div>
        //                         </div>
        //                         <hr />
        //                         <div className="row g-2">
        //                             <div className="col-6 text-center border-end">
        //                                 <label className="small fw-bold text-muted d-block">Priority</label>
        //                                 <PriorityBadge priority={selectedTask.priority} />
        //                             </div>
        //                             <div className="col-6 text-center">
        //                                 <label className="small fw-bold text-muted d-block">Est. Duration</label>
        //                                 <span className="badge bg-light text-dark fw-black">{selectedTask.duration}</span>
        //                             </div>
        //                         </div>
        //                     </div>
        //                 </div>

        //                 <div className="card shadow-sm border-0 rounded-4 bg-dark text-white p-4">
        //                     <h6 className="fw-black text-uppercase text-primary mb-3">Resource Attachments</h6>
        //                     {selectedTask.attachment ? (
        //                         <div className="bg-white bg-opacity-10 rounded-3 p-3 text-center border border-white border-opacity-20">
        //                             {selectedTask.attachmentType === 'Image' && <ImageIcon size={48} className="mb-2 text-primary" />}
        //                             {selectedTask.attachmentType === 'Video' && <Video size={48} className="mb-2 text-info" />}
        //                             {selectedTask.attachmentType === 'Audio' && <Volume2 size={48} className="mb-2 text-warning" />}
        //                             <p className="mb-0 small fw-bold">{selectedTask.attachment.name}</p>
        //                         </div>
        //                     ) : (
        //                         <div className="text-center py-4 opacity-50">
        //                             <Paperclip size={32} className="mb-2" />
        //                             <p className="small fw-bold mb-0">No Resources Attached</p>
        //                         </div>
        //                     )}
        //                 </div>
        //             </div>
        //         </div>
        //     </div>
        // );
    }

    // LIST VIEW
    return (
        <div className="container-fluid pb-3">
            <div className="row mb-3 g-4 align-items-center">
                <div className="col-md-7">
                    <div className="tab-pill">
                        {['All', 'New', 'In Progress', 'In Review', 'Done', 'Closed', 'Rejected'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`btn btn-sm m-1 ${activeTab === tab ? 'active text-primary' : 'text-muted'}`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="col-md-5 d-flex justify-content-md-end gap-3">
                    <div className="btn-group shadow-sm bg-white p-1 rounded-3 border">
                        <button
                            onClick={() => setViewMode('card')}
                            className={`btn btn-sm d-flex align-items-center gap-2 px-3 ${viewMode === 'card' ? 'btn-primary' : ' border-0'}`}
                            title="Card View"
                        >
                            <Layers size={16} /> <span className="d-none d-lg-inline small fw-bold">Cards</span>
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`btn btn-sm d-flex align-items-center gap-2 px-3 ${viewMode === 'list' ? 'btn-primary' : ' border-0'}`}
                            title="Table View"
                        >
                            <List size={16} /> <span className="d-none d-lg-inline small fw-bold">Table</span>
                        </button>


                    </div>

                    {userDetails?.roleDetails?.accessibilitySettings?.tasks?.createTask && <button onClick={() => setView('CREATE')} className="btn bg-white btn-sm shadow-sm">
                        <Plus size={20} className="me-1" /> Create Task
                    </button>}

                </div>
            </div>

            {tasks.length == 0 ? (
                <div className="text-center py-5">
                    <div className="p-5 border-2 border-dashed rounded-5 bg-white shadow-sm opacity-50 d-inline-block w-100 max-w-lg mx-auto">
                        <Activity size={64} className="mb-4 text-muted" />
                        <h3 className="fw-black text-uppercase">Tasks Empty</h3>
                        <p className="fw-bold text-muted mb-4">No active task. Initialize a new task to begin tracking.</p>
                        <button onClick={() => setView('CREATE')} className="btn btn-primary px-4 py-2 rounded-3 fw-bold">Add Task</button>
                    </div>
                </div>
            ) : (
                <>
                    {viewMode === 'card' ? (
                        <div className="row g-4">
                            {tasks.map(task => (
                                <div key={task.taskID} className="col-md-6 col-lg-3">
                                    <div
                                        className="card h-100 border-0 shadow-sm p-4 cursor-pointer hover-shadow"
                                        onClick={() => {
                                            openTaskview(task._id);
                                            // setSelectedTask(task);
                                            //  setView('DETAIL');
                                        }}
                                        style={{ transition: 'all 0.2s ease' }}
                                    >
                                        <div className="d-flex justify-content-between mb-4">
                                            <span className="small fw-black text-primary text-uppercase tracking-widest">{task.taskID}</span>
                                            <PriorityBadge priority={task.priority} />
                                        </div>
                                        <h5 className="fw-black text-dark mb-2">{task.taskName}</h5>
                                        <p className="text-muted small fw-medium text-truncate mb-4">{task.description || 'No directives.'}</p>
                                        <div className="d-flex align-items-center gap-2 mb-4">
                                            <StatusBadge status={task.status} />
                                            <span className="small fw-bold text-muted ms-auto">{projectNameObj[task.project]}  </span>
                                        </div>
                                        <div className="pt-3 border-top d-flex justify-content-between align-items-center">
                                            <div className="avatar-stack">
                                                {task?.assignedTo?.slice(0, 3).map(a => (
                                                    <div className="avatar" style={{ backgroundColor: userListObj[a]?.color }} key={a}>{userListObj[a]?.name?.charAt(0)}</div>
                                                ))}
                                                {task?.assignedTo?.length > 3 && <div className="avatar">+{task?.assignedTo?.length - 3}</div>}
                                            </div>
                                            <div className="d-flex align-items-center gap-1 text-muted small fw-bold">
                                                <Timer size={14} /> {task.duration} {getDuration(task?.startDate, task?.endDate)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            <div className='bg-white shadow-sm p-2 border-0 d-no'>
                                <Pagination
                                    prev
                                    next
                                    first
                                    last
                                    ellipsis
                                    boundaryLinks
                                    maxButtons={5}
                                    size="xs"
                                    layout={['total', '-', 'limit', '|', 'pager', 'skip']}
                                    total={totalTasks}
                                    limitOptions={[12, 30, 50]}
                                    limit={limit}
                                    activePage={page}
                                    onChangePage={setPagelimit}
                                    onChangeLimit={handleChangeLimit}
                                />
                            </div>
                        </div>
                    ) : (

                        <React.Suspense fallback={<div>Loading...</div>}><TaskListTable tasks={tasks} activeTab={activeTab} /> </React.Suspense>
                        // <div className="card border-0 shadow-sm overflow-hidden rounded-4">
                        //     <div className="table-responsive">
                        //         <table className="table table-hover align-middle mb-0">
                        //             <thead className="bg-dark text-white">
                        //                 <tr>
                        //                     <th className="px-4 py-3 fw-black text-uppercase small tracking-widest">Node ID</th>
                        //                     <th className="py-3 fw-black text-uppercase small tracking-widest">Task Designation</th>
                        //                     <th className="py-3 fw-black text-uppercase small tracking-widest">Status</th>
                        //                     <th className="py-3 fw-black text-uppercase small tracking-widest">Priority</th>
                        //                     <th className="py-3 fw-black text-uppercase small tracking-widest">Mission</th>
                        //                     <th className="py-3 fw-black text-uppercase small tracking-widest text-center">assignedTo</th>
                        //                     <th className="py-3 fw-black text-uppercase small tracking-widest">Est. Duration</th>
                        //                     <th className="py-3 px-4 fw-black text-uppercase small tracking-widest text-end">Action</th>
                        //                 </tr>
                        //             </thead>
                        //             <tbody className="bg-white">
                        //                 {tasks.map(task => (
                        //                     <tr
                        //                         key={task.taskID}
                        //                         className="cursor-pointer"
                        //                         onClick={() => { setSelectedTask(task); setView('DETAIL'); }}
                        //                     >
                        //                         <td className="px-4 py-3">
                        //                             <span className="fw-black text-primary small tracking-tighter">{task.taskID}</span>
                        //                         </td>
                        //                         <td className="py-3">
                        //                             <div className="d-flex flex-column">
                        //                                 <span className="fw-bold text-dark">{task.taskName}</span>
                        //                                 <span className="small text-muted text-truncate" style={{ maxWidth: '200px' }}>{task.location || 'N/A'}</span>
                        //                             </div>
                        //                         </td>
                        //                         <td className="py-3">
                        //                             <StatusBadge status={task.status} />
                        //                         </td>
                        //                         <td className="py-3">
                        //                             <PriorityBadge priority={task.priority} />
                        //                         </td>
                        //                         <td className="py-3">
                        //                             <span className="small fw-bold text-muted">{task.mission}  oooo  { } </span>
                        //                         </td>
                        //                         <td className="py-3 text-center">
                        //                             <div className="d-flex justify-content-center">
                        //                                 <div className="avatar-stack">
                        //                                     {task?.assignedTo?.slice(0, 3)?.map(a => (
                        //                                         <div className="avatar" key={a} title={a}>{userListObj[a]?.name?.charAt(0)}</div>

                        //                                     ))}
                        //                                     {task?.assignedTo?.length > 3 && <div className="avatar">+{task?.assignedTo?.length - 3}</div>}
                        //                                 </div>
                        //                             </div>
                        //                         </td>
                        //                         <td className="py-3">
                        //                             <div className="d-flex align-items-center gap-1 text-muted small fw-bold">
                        //                                 <Timer size={14} /> {task.duration} 
                        //                             </div>
                        //                         </td>
                        //                         <td className="py-3 px-4 text-end">
                        //                             <button className="btn btn-sm btn-light rounded-pill px-3 fw-black text-uppercase d-inline-flex align-items-center gap-2" style={{ fontSize: '0.6rem' }}>
                        //                                 Inspect <ArrowRight size={12} />
                        //                             </button>
                        //                         </td>
                        //                     </tr>
                        //                 ))}
                        //             </tbody>
                        //         </table>
                        //     </div>
                        // </div>
                    )}
                </>
            )}
        </div>
    );
};

export default TasksPage;
