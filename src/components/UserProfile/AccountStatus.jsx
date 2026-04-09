import React, { useContext, useState } from 'react';
import { motion } from 'motion/react';
import {

    Shield,
    Settings as SettingsIcon,
    UserX,
    CheckCircle2
} from 'lucide-react';
import UserDetailsContext from '../../app/contextapi/UserDetailsContext';
const AccountStatusEdit = React.lazy(() => import('./AccountStatusEdit'));

function AccountStatus() {

    const { pageUserDetails, isLoading } = useContext(UserDetailsContext)

    const [isEditing, setIsEditing] = useState(false)

    return (
        <>
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
            >
               {!isEditing && <>
                <div className='row'>
                    <div className='col-6 '>
                        <div className="d-flex align-items-center gap-3 mb-5">
                            <div className="blue-accent"></div>
                            <h2 className="h3 fw-bold mb-0">Account Status</h2>

                        </div>
                    </div>
                    <div className='col-6 float-end'><button className='btn btn-primary btn-sm shadow-smm float-end' onClick={()=>setIsEditing(true)}>Edit</button></div>
                </div>
                <div className=" border-0  rounded-4 overflow-hidden mb-4">

                    <div className="card-body p-4">

                        <div className="row g-4">
                            <div className="col-md-6">
                                <div className="d-flex align-items-center gap-3 p-3 bg-light rounded-3">
                                    <div className={!pageUserDetails?.deactivated ? "text-danger" : "text-success"}>
                                        {!pageUserDetails?.deactivated ? <UserX size={24} /> : <CheckCircle2 size={24} />}
                                    </div>
                                    <div>
                                        <span className="detail-label d-block mb-1">User Status</span>
                                        <span className={`fw-bold ${!pageUserDetails?.deactivated ? "text-danger" : "text-success"}`}>
                                            {!pageUserDetails?.deactivated ? "Deactivated" : "Active"}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="d-flex align-items-center gap-3 p-3 bg-light rounded-3">
                                    <div className="text-secondary">
                                        <Shield size={24} />
                                    </div>
                                    <div>
                                        <span className="detail-label d-block mb-1">Block Status</span>
                                        {pageUserDetails?.loginAttempts <=5 ? <span className="fw-bold text-dark">Blocked</span>:<span className="fw-bold text-dark">Unblocked</span>}
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
</>}
                {isEditing && <React.Suspense ><AccountStatusEdit setIsEditing={setIsEditing} pageUserDetails={pageUserDetails}/> </React.Suspense>}
            </motion.div>

        </>
    );
}

export default AccountStatus;