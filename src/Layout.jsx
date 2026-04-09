import { Outlet } from "react-router-dom";
// import NavBar from "./NavBar";
// import SideNav from "./LeftNavBar";

// function Layout() {
//     return (
//         <>
//             <NavBar />

//             <div className=" mainContentParent">
//                 <div className="lefticonbar shadow-sm">
//                     <SideNav />
//                 </div>

//                 <div className="mainContent">

//                     <Outlet />
//                 </div>
//             </div>
//         </>
//     );
// }

// export default Layout;

import React, { useEffect } from 'react';
import Sidebar from './maincompoents/Sidebar';
import Header from './maincompoents/Header';
import QuickActions from './maincompoents/QuickActions';
import FolderGrid from './maincompoents/FolderGrid';

const Layout = () => {
    useEffect(() => {
        if (window.location.pathname.includes('/profile/basic')) {
            document.title = "Profile | Basic Details"
        } else if (window.location.pathname.includes('/task')) {
            document.title = "Task"
        }
    }, [window.location.pathname])
    return (
        <div className="d-flex">
            <Sidebar />

            <main className="main-content flex-grow-1 " style={{ backgroundColor: "#F8FAFC", minHeight: "100vh" }}>
                <div>
                    {/* <div className="container-xl"> */}
                    <Header />
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout