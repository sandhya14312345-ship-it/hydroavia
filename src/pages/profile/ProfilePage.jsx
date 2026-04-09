
import React, { useState } from 'react';
import {
  User as UserIcon,
  Mail,
  Phone,
  Hash,
  Globe,
  Languages,
  Building2, Shield
} from 'lucide-react';
import { motion } from 'motion/react';
import "./profilePageCss.css"
import { Outlet, NavLink, useParams } from 'react-router-dom';
import UserDetailsContext from '../../app/contextapi/UserDetailsContext';
import { usePageUserDetails } from '../../app/customHooks/UsePageUserDetails';
import { useUserDetails } from '../../app/customHooks/UseUserDetails';


export default function App() {
  const [activeTab, setActiveTab] = useState('personal');

  const { userDetails } = useUserDetails()
  const { userID } = useParams()

  const { pageUserDetails, isLoading } = usePageUserDetails(userID ?? userDetails?._id)

  const getInitials = (name) => {
    const parts = name?.split(' ');
    if (parts?.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name?.slice(0, 2)?.toUpperCase();
  };

  return (
    <UserDetailsContext.Provider value={{ pageUserDetails, isLoading }}>
      <div className="container-fluid py-5 px-md-5 card border-0 shadow-sm">
        <div className="container-xl">

          {/* Header Section */}
          <header className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between mb-5 gap-4">
            <div className="d-flex align-items-center gap-4">
              <div className="position-relative">

                {pageUserDetails?.profileImage ? (
                  <img
                    src={"/images" + pageUserDetails?.profileImage}
                    alt="Profile"
                    className="profile-img shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div
                    className="profile-img shadow-sm d-flex align-items-center justify-content-center text-white fw-bold fs-3"
                    style={{ backgroundColor: pageUserDetails.userColor }}
                  >
                    {getInitials(pageUserDetails.name)}
                  </div>
                )}

                <div className="status-indicator"></div>
              </div>
              <div>
                <h1 className="display-6 fw-bold mb-1 text-dark">{pageUserDetails?.name?.toLowerCase()}</h1>
                <div className="d-flex align-items-center gap-2">
                  <span className="role-badge">
                    {pageUserDetails?.role}
                  </span>
                  <span className="text-muted">•</span>
                </div>
              </div>
            </div>

          </header>

          <div className="row g-5">

            {/* Sidebar Navigation */}
            <aside className="col-12 col-md-3">
              <div className="nav flex-column nav-pills gap-2">


                <NavLink to={"basic"} className="mx-2">
                  <div className={` mb-1  justify-content-center px-0 `} >
                    <div
                      onClick={() => setActiveTab('personal')}
                      className={`nav-link ${activeTab === 'personal' ? 'active' : ''}`}
                    >
                      <UserIcon size={18} />
                      Personal Details
                    </div>
                  </div>
                </NavLink>

                <NavLink to={"employment"} className="mx-2">
                  <div className={` mb-1 justify-content-center px-0 `} >
                    <div
                      onClick={() => setActiveTab('employment')}
                      className={`nav-link ${activeTab === 'employment' ? 'active' : ''}`}
                    >
                      <Building2 size={18} />
                      Employment Info
                    </div>
                  </div>
                </NavLink>

                {userID ? <>
                 

                  <NavLink to={"account"} className="  mx-2">
                    <div className={` mb-1 justify-content-center px-0 `} >
                      <div
                        onClick={() => setActiveTab('account')}
                        className={`nav-link ${activeTab === 'account' ? 'active' : ''}`}

                      >
                        <Shield size={18} />
                        Account Status
                      </div>
                    </div>
                  </NavLink>

                </> : <NavLink to={"changepassword"} className="  mx-2">
                  <div className={` mb-1 justify-content-center px-0 `} >
                    <div
                      onClick={() => setActiveTab('changepassword')}
                      className={`nav-link ${activeTab === 'changepassword' ? 'active' : ''}`}

                    >
                      <Building2 size={18} />
                      Change Password
                    </div>
                  </div>
                </NavLink>}

              </div>
            </aside>

            {/* Main Content Area */}
            <main className="col-12 col-md-9">

              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </UserDetailsContext.Provider>
  );
}

function DetailRow({ icon, label, value }) {
  return (
    <div className="detail-row">
      <div className="d-flex align-items-center gap-3">
        <div className="text-secondary">
          {icon}
        </div>
        <span className="detail-label">
          {label}
        </span>
      </div>
      <span className="detail-value">
        {value || "—"}
      </span>
    </div>
  );
}
