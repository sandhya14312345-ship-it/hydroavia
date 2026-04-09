

import React, { useState, useEffect } from 'react';
import { MoreVertical } from 'lucide-react';
import { useNavigate } from "react-router-dom";

import { useGetMissionsListQuery } from '../../services/missions/missionService';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {

    faCodeCompare

} from "@fortawesome/free-solid-svg-icons";

const TABS = ['Recent', 'Favorites', 'Shared', 'Archived'];

import {
    Home,
    LayoutGrid,
    Plus,
    FolderPlus,
    UserPlus,
    Globe,
    Building2,
    Package,
    Target,
    ClipboardCheck,
    CheckSquare,
    Map as MapIcon,
    BarChart3,
    Bell,
    Settings
} from 'lucide-react';
import { useUserDetails } from '../../app/customHooks/UseUserDetails';
// import CreateMissionForm from '../../components/mission/CreateMissionForm';
const CreateMissionForm = React.lazy(() => import('../../components/mission/CreateMissionForm'));

const MissionList = () => {
    const [activeTab, setActiveTab] = useState('Recent');
    const navigate = useNavigate()
    const { userDetails } = useUserDetails()
    const [createMission, setCreateMission] = useState(false)

    const [missionList, setMissionList] = useState([])
    const { data } = useGetMissionsListQuery()

    useEffect(() => {
        if (data?.status) {
            setMissionList(data?.result)

        }
    }, [data])




    const handlenavigatedashboard = (_id) => {
        navigate(`/project/${_id}`)
    }

    const handlenavigate = (_id) => {
        navigate(`/project/compare/${_id}`)
    }

    const handlenavigatevolume = (_id) => {
        navigate(`/project/volume/${_id}`)
    }
    return (
        <>
            {!createMission ? <div className="container-fluid p-0">
                <div className="d-flex flex-column gap-3 mb-4">
                    <h2 className="h5 fw-bold mb-0 text-dark">All Missions</h2>
                    <div className="tab-pill">
                        {TABS?.map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`btn ${activeTab === tab ? 'active' : 'text-muted'}`}
                            >
                                {tab}
                            </button>
                        ))}
                        {userDetails?.roleDetails?.accessibilitySettings?.tasks?.createTask && <button className="btn  btn-sm shadow-sm float-end" onClick={() => setCreateMission(true)}>
                            <Plus size={20} className="me-1" /> Create Mission
                        </button>}
                    </div>

                </div>

                <div className="row g-4 pb-5">
                    {missionList?.map((folder) => (
                        <div key={folder._id} className="col-12 col-md-6 col-xl-4">
                            <div className="card-folder p-0 border-0 h-100 d-flex flex-column">
                                <div className="position-relative ratio ratio-4x3 rounded-3 overflow-hidden mb-3 border" onClick={() => { handlenavigatedashboard(folder._id) }}>
                                    {/* <Link
                  to={`/project/${folder._id}`}
                // className="text-muted text-decoration-none navlinks nav-link py-2 mx-3  "
                > */}
                                    <img
                                        src={"/images"+folder.missionLogo}
                                        alt={folder.title}
                                        className="w-full h-full object-cover"

                                    />
                                    {/* </Link> */}
                                    <button className="btn btn-white btn-sm position-absolute top-0 end-0 m-2 rounded-circle shadow-sm p-1" style={{ width: '30px', height: '30px', opacity: '0.9' }}>
                                        <MoreVertical size={16} />
                                    </button>
                                </div>

                                <div className="d-flex align-items-start justify-content-between px-2 pb-2">
                                    <div>
                                        <h3 className="small fw-bold text-dark mb-1">{folder.title}</h3>
                                        <div className="d-flex align-items-center gap-2 text-muted" style={{ fontSize: '12px' }}>
                                            <span>{folder?.missionFiles?.length}  images</span>
                                            <span className="rounded-circle bg-secondary opacity-25" style={{ width: '3px', height: '3px' }}></span>
                                            <span>{folder.size}</span>
                                        </div>
                                    </div>


                                    <div className="avatar-group d-flex">
                                        <div className='d-flex mx-3'>  <span className='mx-1 actionIcon' onClick={() => { handlenavigate(folder._id) }}>   <FontAwesomeIcon icon={faCodeCompare} className="pe-1" />  </span>

                                            <span className="mx-1 actionIcon" onClick={() => { handlenavigatevolume(folder._id) }}>  <Package size={18} /></span>
                                        </div>
                                        {folder.avatars?.map((avatar, idx) => (
                                            <img
                                                key={idx}
                                                src={avatar}
                                                alt="User"
                                            />
                                        ))}
                                        {folder.itemCount > 20 && (
                                            <div className="rounded-circle border-2 border-white bg-light d-flex align-items-center justify-content-center fw-bold text-muted"
                                                style={{ width: '24px', height: '24px', fontSize: '10px', marginLeft: '-8px' }}>
                                                +8
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
                : <React.Suspense><CreateMissionForm setCreateMission={setCreateMission} /></React.Suspense>}
        </>
    );
};

export default MissionList;