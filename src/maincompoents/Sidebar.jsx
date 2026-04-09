
// import React from 'react';
// import { 
//   ChevronDown, 
//   Minus, 
//   Grid, 
//   Users, 
//   Palette, 
//   ExternalLink, 
//   HelpCircle, 
//   Settings
// } from 'lucide-react';
// import { SIDEBAR_PRIMARY_NAV, FOLDER_NAV } from '../constants';

// const Sidebar = () => {
//   return (
//     <aside className="sidebar position-fixed h-100 d-flex flex-column">
//       {/* Workspace Switcher */}
//       <div className="p-4 border-bottom">
//         <div className="d-flex align-items-center justify-content-between p-2 border rounded-3 bg-white shadow-sm cursor-pointer">
//           <div className="d-flex align-items-center gap-2">
//             <div className="rounded d-flex align-items-center justify-content-center text-white fw-bold" 
//                  style={{ width: '32px', height: '32px', fontSize: '12px', background: 'linear-gradient(45deg, #a855f7, #ec4899)' }}>

//             </div>
//             <div className="d-flex flex-column" style={{ lineHeight: '1.2' }}>
//               <span className="small fw-bold text-dark d-block">Untitled UI Team</span>
//               <span className="text-muted" style={{ fontSize: '11px' }}>hello@untitledui.com</span>
//             </div>
//           </div>
//           <div className="d-flex flex-column text-muted" style={{ marginTop: '-4px' }}>
//             <ChevronDown size={12} className="opacity-50" style={{ transform: 'rotate(180deg)' }} />
//             <ChevronDown size={12} className="opacity-50" />
//           </div>
//         </div>
//       </div>

//       {/* Main Nav */}
//       <div className="flex-grow-1 overflow-auto px-3 py-4">
//         <nav className="mb-4">
//           {SIDEBAR_PRIMARY_NAV.map((item) => (
//             <button
//               key={item.id}
//               className={`btn-nav mb-1 ${item.active ? 'btn-nav-active' : ''}`}
//             >
//               <span className={item.active ? 'text-dark' : 'text-muted'}>{item.icon}</span>
//               {item.label}
//             </button>
//           ))}
//         </nav>

//         {/* Folders Section */}
//         <div className="mb-4">
//           <div className="px-2 py-2 d-flex align-items-center justify-content-between text-uppercase fw-bold text-muted mb-1" style={{ fontSize: '11px', letterSpacing: '0.05em' }}>
//             <div className="d-flex align-items-center gap-2">
//               <Grid size={16} />
//               Folders
//             </div>
//             <Minus size={14} className="cursor-pointer" />
//           </div>
//           {FOLDER_NAV.map((item) => (
//             <button
//               key={item.id}
//               className="btn-nav mb-1 justify-content-between"
//             >
//               <div className="d-flex align-items-center gap-3 ps-4">
//                 {item.label}
//               </div>
//               {item.count !== undefined && (
//                 <span className="text-muted fw-normal" style={{ fontSize: '12px' }}>{item.count}</span>
//               )}
//             </button>
//           ))}
//         </div>

//         {/* Other Sections */}
//         <nav className="mb-4">
//           <button className="btn-nav mb-1">
//             <span className="text-muted"><Grid size={18} /></span>
//             All files
//           </button>
//           <button className="btn-nav mb-1">
//             <span className="text-muted"><Users size={18} /></span>
//             Team members
//           </button>
//           <button className="btn-nav mb-1">
//             <span className="text-muted"><Palette size={18} /></span>
//             Appearance
//           </button>
//         </nav>


//       </div>

//       {/* Footer Nav */}
//       <div className="p-4 border-top">
//         <button className="btn-nav mb-1">
//           <HelpCircle size={18} className="text-muted" />
//           Support
//         </button>
//         <button className="btn-nav mb-1">
//           <Settings size={18} className="text-muted" />
//           Settings
//         </button>
//       </div>
//     </aside>
//   );
// };



import React, { useState, useEffect } from 'react';
import {
  ChevronDown,
  Minus,
  Grid,
  User,
  Palette,
  HelpCircle,
  Settings,
  Menu,
  X,
  Folder,

  LayoutGrid,
  Home,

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

} from 'lucide-react';
import { SIDEBAR_PRIMARY_NAV, menuItems, FOLDER_NAV } from '../constants';
import { NavLink } from 'react-router-dom';
import { useUserDetails } from '../app/customHooks/UseUserDetails';

const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const { userDetails } = useUserDetails()
  console.log(userDetails)
  useEffect(() => {
    const handleOpenSidebar = () => setIsMobileOpen(true);
    window.addEventListener('open-sidebar', handleOpenSidebar);
    return () => window.removeEventListener('open-sidebar', handleOpenSidebar);
  }, []);

  const toggleSidebar = () => {
    // if (window.innerWidth < 992) {
    //   setIsMobileOpen(!isMobileOpen);
    // } else {
    setIsCollapsed(!isCollapsed);
    // We also update the main content margin by toggling class on the main element
    const main = document.querySelector('.main-content');
    if (main) {
      main.classList.toggle('main-content-collapsed');
      main.classList.toggle('main-content-min');
      main.style.removeProperty('margin-left');
    }
    //main-content-min 
    // }
  };

  const isActuallyCollapsed = isCollapsed && !isMobileOpen;


  useEffect(() => {

    const el = document.getElementById("lockicon");
    if (el) {
      if (isCollapsed) {
        //  el.style.setProperty("right", "-50.5%", "important");
      } else {
        //  el.style.setProperty("right", "-56%", "important");

      }
    }

  }, [isCollapsed])

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="mobile-overlay lg-d-none"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        className={` position-fixed h-100 d-flex flex-column ${isActuallyCollapsed ? 'sidebar-collapsed sidebarmin' : 'sidebar'} ${isMobileOpen ? 'sidebar-mobile-open' : ''}`}
      >
        {/* Workspace Switcher Header */}
        <div className={`p-3 border-bottom ${isActuallyCollapsed ? 'px-2' : ''}`}>
          <div className={`d-flex align-items-center ${isActuallyCollapsed ? 'flex-column' : 'justify-content-between'} p-2 `}>
            <button
              onClick={toggleSidebar}
              className="btn btn-sm btn-light border-0 p-1"
            >
              {isActuallyCollapsed ? <Menu size={18} /> : <Menu size={18} />}
            </button>
            {!isActuallyCollapsed ? (
              <div className="d-flex align-items-center gap-2 overflow-hidden">

                <div className="d-flex flex-column overflow-hidden" style={{ lineHeight: '1.2' }}>
                  <img src="/images/1000426772.jpg" />
                  {/* <span className="small fw-bold text-dark text-truncate">Untitled UI Team</span>
                  <span className="text-muted text-truncate" style={{ fontSize: '10px' }}>hello@untitledui.com</span> */}
                </div>
              </div>
            ) : (
              <div
                className="rounded"

              >     <img src="/images/HydroAviaMin.png" className='pt-1' style={{ height: "30px", width: "30px" }} /> </div>
            )}


          </div>
        </div>

        {/* Main Navigation */}
        <div className="flex-grow-1 overflow-auto px-2 py-4 no-scrollbar">
          <nav className="mb-4 mx-2">


            <>
              {userDetails?.roleDetails?.accessibilitySettings?.buildings?.visible && (
                <NavLink to={"home"} className="mx-2">
                  <div
                    title={isActuallyCollapsed ? 'Buildings' : undefined}
                    className={`btn-nav mb-1 ${isActuallyCollapsed ? 'justify-content-center px-0' : ''}`}
                  >
                    <span className="d-flex"><Building2 size={18} /></span>
                    {!isActuallyCollapsed && <span>Buildings</span>}
                  </div>
                </NavLink>
              )}

              {userDetails?.roleDetails?.accessibilitySettings?.assets?.visible && (
                <NavLink to={"assets"} className="mx-2">
                  <div
                    title={isActuallyCollapsed ? 'Assets' : undefined}
                    className={`btn-nav mb-1 ${isActuallyCollapsed ? 'justify-content-center px-0' : ''}`}
                  >
                    <span className="d-flex"><Package size={18} /></span>
                    {!isActuallyCollapsed && <span>Assets</span>}
                  </div>
                </NavLink>
              )}

              {userDetails?.roleDetails?.accessibilitySettings?.missions?.visible && (
                <NavLink to={"mission"} className="mx-2">
                  <div
                    title={isActuallyCollapsed ? 'Missions' : undefined}
                    className={`btn-nav mb-1 ${isActuallyCollapsed ? 'justify-content-center px-0' : ''}`}
                  >
                    <span className="d-flex"><Target size={18} /></span>
                    {!isActuallyCollapsed && <span>Missions</span>}
                  </div>
                </NavLink>
              )}

              {userDetails?.roleDetails?.accessibilitySettings?.inspections?.visible && (
                <NavLink to={"dashboard"} className="mx-2">
                  <div
                    title={isActuallyCollapsed ? 'Inspections' : undefined}
                    className={`btn-nav mb-1 ${isActuallyCollapsed ? 'justify-content-center px-0' : ''}`}
                  >
                    <span className="d-flex"><ClipboardCheck size={18} /></span>
                    {!isActuallyCollapsed && <span>Inspections</span>}
                  </div>
                </NavLink>
              )}

              {userDetails?.roleDetails?.accessibilitySettings?.tasks?.visible && (
                <NavLink to={"task"} className="mx-2">
                  <div
                    title={isActuallyCollapsed ? 'Tasks' : undefined}
                    className={`btn-nav mb-1 ${isActuallyCollapsed ? 'justify-content-center px-0' : ''}`}
                  >
                    <span className="d-flex"><CheckSquare size={18} /></span>
                    {!isActuallyCollapsed && <span>Tasks</span>}
                  </div>
                </NavLink>
              )}

              {userDetails?.roleDetails?.accessibilitySettings?.map?.visible && (
                <NavLink to={"map"} className="mx-2">
                  <div
                    title={isActuallyCollapsed ? 'Map' : undefined}
                    className={`btn-nav mb-1 ${isActuallyCollapsed ? 'justify-content-center px-0' : ''}`}
                  >
                    <span className="d-flex"><MapIcon size={18} /></span>
                    {!isActuallyCollapsed && <span>Map</span>}
                  </div>
                </NavLink>
              )}

              {userDetails?.roleDetails?.accessibilitySettings?.reports?.visible && (
                <NavLink to={"report"} className="mx-2">
                  <div
                    title={isActuallyCollapsed ? 'Reports' : undefined}
                    className={`btn-nav mb-1 ${isActuallyCollapsed ? 'justify-content-center px-0' : ''}`}
                  >
                    <span className="d-flex"><BarChart3 size={18} /></span>
                    {!isActuallyCollapsed && <span>Reports</span>}
                  </div>
                </NavLink>
              )}

              {userDetails?.roleDetails?.accessibilitySettings?.alerts?.visible && (
                <NavLink to={"dashboard"} className="mx-2">
                  <div
                    title={isActuallyCollapsed ? 'Alerts' : undefined}
                    className={`btn-nav mb-1 ${isActuallyCollapsed ? 'justify-content-center px-0' : ''}`}
                  >
                    <span className="d-flex"><Bell size={18} /></span>
                    {!isActuallyCollapsed && <span>Alerts</span>}
                  </div>
                </NavLink>
              )}

              {userDetails?.roleDetails?.accessibilitySettings?.settings?.visible && (
                <NavLink to={"settings/users"} className="mx-2">
                  <div
                    title={isActuallyCollapsed ? 'Settings' : undefined}
                    className={`btn-nav mb-1 ${isActuallyCollapsed ? 'justify-content-center px-0' : ''}`}
                  >
                    <span className="d-flex"><Settings size={18} /></span>
                    {!isActuallyCollapsed && <span>Settings</span>}
                  </div>
                </NavLink>
              )}


              <NavLink to={"profile/basic"} className="mx-2">
                <div
                  title={isActuallyCollapsed ? 'Settings' : undefined}
                  className={`btn-nav mb-1 ${isActuallyCollapsed ? 'justify-content-center px-0' : ''}`}
                >
                  <span className="d-flex"><User size={18} /></span>
                  {!isActuallyCollapsed && <span>Profile</span>}
                </div>
              </NavLink>

            </>

            {/* <NavLink to={`/dashboard`}>
              <div
                title={isActuallyCollapsed ? 'Home' : undefined}
                className={`btn-nav mb-1 ${isActuallyCollapsed ? 'justify-content-center px-0' : ''}`}
              >
                <span className="d-flex"><Home size={18} /></span>
                {!isActuallyCollapsed && <span>Home</span>}
              </div>
            </NavLink>
            <NavLink to={`/settings/users`}>
              <div

                title={isActuallyCollapsed ? 'home' : undefined}
                className={`btn-nav mb-1  ${isActuallyCollapsed ? 'justify-content-center px-0' : ''}`}
              >
                <span className="d-flex"><LayoutGrid size={18} /> </span>
                {!isActuallyCollapsed && <span>Projects</span>}
              </div>
            </NavLink>
             */}



          </nav>

          {/* Folders Section */}
          <div className="mb-4 d-none">
            {!isActuallyCollapsed && (
              <div className="px-3 py-2 d-flex align-items-center justify-content-between text-uppercase fw-bold text-muted mb-2" style={{ fontSize: '10px', letterSpacing: '0.05em' }}>
                <div className="d-flex align-items-center gap-2">
                  <Grid size={14} />
                  MISSIONS
                </div>
                <Minus size={14} className="cursor-pointer" />
              </div>
            )}
            <div className="d-flex flex-column gap-1">
              {FOLDER_NAV.map((item) => (
                <button
                  key={item.id}
                  title={isActuallyCollapsed ? item.label : undefined}
                  className={`btn-nav ${isActuallyCollapsed ? 'justify-content-center px-0' : 'justify-content-between ps-4'}`}
                >
                  <div className="d-flex align-items-center gap-3">
                    {isActuallyCollapsed && <Folder size={18} />}
                    {!isActuallyCollapsed && <span>{item.label}</span>}
                  </div>
                  {(!isActuallyCollapsed && item.count !== undefined) && (
                    <span className="text-muted fw-normal" style={{ fontSize: '12px' }}>{item.count}</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Additional Links */}
          {/* <nav className="d-flex flex-column gap-1">
            <button title={isActuallyCollapsed ? 'All files' : undefined} className={`btn-nav ${isActuallyCollapsed ? 'justify-content-center px-0' : ''}`}>
              <Grid size={18} />
              {!isActuallyCollapsed && <span>All files</span>}
            </button>
            <button title={isActuallyCollapsed ? 'Team members' : undefined} className={`btn-nav ${isActuallyCollapsed ? 'justify-content-center px-0' : ''}`}>
              <Users size={18} />
              {!isActuallyCollapsed && <span>Team members</span>}
            </button>
            <button title={isActuallyCollapsed ? 'Appearance' : undefined} className={`btn-nav ${isActuallyCollapsed ? 'justify-content-center px-0' : ''}`}>
              <Palette size={18} />
              {!isActuallyCollapsed && <span>Appearance</span>}
            </button>
          </nav> */}
        </div>

        {/* Footer Navigation */}
        {/* <div className={`p-3 border-top ${isActuallyCollapsed ? 'px-2' : ''}`}>
          <button title={isActuallyCollapsed ? 'Support' : undefined} className={`btn-nav mb-1 ${isActuallyCollapsed ? 'justify-content-center px-0' : ''}`}>
            <HelpCircle size={18} />
            {!isActuallyCollapsed && <span>Support</span>}
          </button>
          <NavLink to={`/settings/users`}>
            <button title={isActuallyCollapsed ? 'Settings' : undefined} className={`btn-nav ${isActuallyCollapsed ? 'justify-content-center px-0' : ''}`}>
              <Settings size={18} />
              {!isActuallyCollapsed && <span>Settings</span>}
            </button>
          </NavLink>
        </div> */}
      </aside>
    </>
  );
};

export default Sidebar;

