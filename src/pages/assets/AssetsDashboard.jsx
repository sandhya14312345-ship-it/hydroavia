

import React, { useState } from 'react';
import { MoreVertical } from 'lucide-react';
import { useNavigate } from "react-router-dom";


const TABS = ['Recent', 'Favorites', 'Shared', 'Archived'];

import {

    Plus

} from 'lucide-react';
import { useUserDetails } from '../../app/customHooks/UseUserDetails';
import { useGetAssetsListQuery } from '../../services/asset/assetService';
const CreateAsset = React.lazy(() => import('../../components/assets/CreateAsset'));

const AssetsDashboard = () => {
    const [activeTab, setActiveTab] = useState('Recent');
    const { data, error } = useGetAssetsListQuery()
    const navigate = useNavigate()
    const { userDetails } = useUserDetails()
    const [createAsset, setCreateAsset] = useState(false)

    const handlenavigatedashboard = (_id) => {
        navigate(`/asset/${_id}`)
    }

    return (
        <>
            {!createAsset ? <div className="container-fluid p-0">
                <div className="d-flex flex-column gap-3 mb-4">
                    <h2 className="h5 fw-bold mb-0 text-dark">All Missions</h2>
                    <div className="tab-pill">
                        {TABS.map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`btn ${activeTab === tab ? 'active' : 'text-muted'}`}
                            >
                                {tab}
                            </button>
                        ))}
                        {userDetails?.roleDetails?.accessibilitySettings?.tasks?.createTask && <button className="btn  btn-sm shadow-sm float-end" onClick={() => setCreateAsset(true)}>
                            <Plus size={20} className="me-1" /> Create Mission
                        </button>}
                    </div>

                </div>

                <div className="row g-4 pb-5">
                    {data?.result?.map((asset) => (
                        <div key={asset?._id} className="col-12 col-md-6 col-xl-4 ">
                            <div className="card-folder p-0 border-0 h-100 d-flex flex-column shadow-sm p-1">
                                <div className="position-relative ratio ratio-4x3 rounded-3 overflow-hidden mb-3 border" onClick={() => { handlenavigatedashboard(asset?._id) }}>
                                    {/* <Link
                  to={`/project/${asset?._id}`}
                // className="text-muted text-decoration-none navlinks nav-link py-2 mx-3  "
                > */}
                                    <img
                                        src={"/images" + asset?.assetLogo}
                                        alt={asset?.name}
                                        className="w-full h-full object-cover"

                                    />
                                    {/* </Link> */}
                                    <button className="btn btn-white btn-sm position-absolute top-0 end-0 m-2 rounded-circle shadow-sm p-1" style={{ width: '30px', height: '30px', opacity: '0.9' }}>
                                        <MoreVertical size={16} />
                                    </button>
                                </div>

                                <div className="d-flex align-items-start justify-content-between px-2 pb-2">
                                    <div>
                                        <h3 className="small fw-bold text-dark mb-1">{asset?.name}</h3>
                                        <div className="d-flex align-items-center gap-2 text-muted" style={{ fontSize: '12px' }}>
                                            {/* <span>{asset?.itemCount} {asset?.itemCount === 1 ? 'file' : 'images'}</span> */}
                                            <span className="rounded-circle bg-secondary opacity-25" style={{ width: '3px', height: '3px' }}></span>
                                            <span>{asset?.size}</span>
                                        </div>
                                    </div>


                                    <div className="avatar-group d-flex">

                                        {asset?.members?.map((avatar, idx) => (
                                            <img
                                                key={idx}
                                                src={avatar}
                                                alt="User"
                                            />
                                        ))}
                                        {asset?.members > 20 && (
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
                : <React.Suspense><CreateAsset setCreateAsset={setCreateAsset} /></React.Suspense>}
        </>
    );
};

export default AssetsDashboard;
