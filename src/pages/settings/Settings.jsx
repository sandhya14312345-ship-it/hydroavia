import { NavLink, Outlet } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faUserShield, faUser,
   
    faPalette,
    faHome,
    faBuilding,
    

} from "@fortawesome/free-solid-svg-icons";

const menuItems = [
    { path: "company", icon: faBuilding, title: "Company" },
    { path: "roles", icon: faUserShield, title: "Roles" },
    { path: "users", icon: faUser, title: "Users" },
    { path: "theme", icon: faPalette, title: "Theme" },
    { path: "homepageview", icon: faHome, title: "Home Page" },


];

function Settings() {

    return (
        <div className='row shadow-sm' style={{ backgroundColor: "white" }} >
            <div className='col-2  px-2' style={{ borderRight: "1px solid #80808063" }}>
                <div className=' py-2 mt-4'>
                    {menuItems.map((item, index) => (
                        <div key={index} className="py-2 px-3 nav-item">
                            <NavLink
                                to={item.path}
                                className="text-muted text-decoration-none navlinks nav-link py-2 mx-3 px-3 "
                            >
                                <FontAwesomeIcon icon={item.icon} className="" />
                                <span className="ms-2">
                                    {item.title}
                                </span>
                            </NavLink>
                        </div>

                    ))}

                </div>

            </div>

            <div className='col-10 card px-2' style={{ border: "none", borderRadius: 0 }}>

                <div className="  " style={{ minHeight: "100%", maxHeight: "100%" }}>
                    <Outlet />
                </div>
            </div>

        </div>
    );
}

export default Settings;