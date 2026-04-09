import React from 'react';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faUserTie, faMobileAlt, faUserCog, faLock, faSignOut, faCog

} from "@fortawesome/free-solid-svg-icons";
import { Popover, Whisper, Avatar } from 'rsuite';
import { Navigate, NavLink, useNavigate } from "react-router-dom";
import Nav from "react-bootstrap/Nav";
import { Trans } from "react-i18next";
import { useUserDetails } from './app/customHooks/UseUserDetails';
import axiosConfig from "./utilities/axiosConfig"


function UserProfile() {

    const { userDetails } = useUserDetails();
    const navigateTo = useNavigate();

    const handleLogout = () => {
        axiosConfig.post("/logout", {}).then(res => {
            if (res?.data?.status) {
                navigateTo("/login")
            }
        }).catch(err => {
            console.log(err.message)
        })
    }

    console.log(userDetails)
    return (
        <>
            <Whisper
                placement="bottom"
                trigger="click"
                //  ref={popoverRef}
                speaker={
                    <Popover arrow={false} style={{ width: "250px" }}>

                        <div>

                            <Nav className="bg-white flex-column text-muted py-2 ps-2 ">
                                <Nav.Item className="d-flex justify-content-center align-items-center">
                                    <Nav.Link
                                        className="text-muted text-decoration-none"
                                        title="My Account"
                                        as={NavLink}
                                        to="/myaccount//basicdetails"
                                    >
                                        {userDetails?.profileImage &&
                                            userDetails?.profileImage != "" ? (
                                            <Avatar circle src={userDetails?.profileImage} size="sm" />
                                        ) : (
                                            <Avatar circle className="bg-muted">
                                                {userDetails?.name.charAt(0).toUpperCase() &&
                                                    userDetails?.name.charAt(0).toUpperCase() != ""
                                                    ? userDetails?.name.charAt(0).toUpperCase()
                                                    : "NA"}
                                            </Avatar>
                                        )}
                                    </Nav.Link>
                                </Nav.Item>
                                <Nav.Item className="d-flex justify-content-center align-items-center">
                                    <Nav.Link
                                        className="text-muted text-decoration-none profilecursor"
                                        title="My Account"
                                    >
                                        {userDetails?.name && userDetails?.name != ""
                                            ? userDetails?.name
                                            : "NA"}
                                    </Nav.Link>
                                </Nav.Item>
                                <Nav.Item className="d-flex justify-content-center align-items-center">
                                    <Nav.Link
                                        className="text-muted  text-decoration-none profilecursor"
                                        title="My Profile"
                                    >
                                        {userDetails?.email && userDetails?.email != ""
                                            ? userDetails?.email
                                            : "NA"}
                                    </Nav.Link>
                                </Nav.Item>
                                <div className="border-bottom"></div>
                                <Nav.Item className="px-2">
                                    <Nav.Link
                                        className="text-muted  text-decoration-none profilecursor"
                                        title="My Profile"
                                    >
                                        <FontAwesomeIcon icon={faUserTie} className="pe-1" />
                                        {userDetails?.role && userDetails?.role != ""
                                            ? userDetails?.role
                                            : "NA"}
                                    </Nav.Link>
                                </Nav.Item>
                                <Nav.Item className="px-2">
                                    <Nav.Link
                                        className="text-muted  text-decoration-none profilecursor"
                                        title="My Profile"
                                    >
                                        <FontAwesomeIcon icon={faMobileAlt} className="pe-1" />
                                        {userDetails?.mobileno && userDetails?.mobileno != ""
                                            ? userDetails?.mobileno
                                            : "NA"}
                                    </Nav.Link>
                                </Nav.Item>
                                <div className="border-bottom"></div>
                                <Nav.Item className="px-2 py-1 d-flex">
                                    <Nav.Link
                                        className="text-muted navlinks text-decoration-none d-flex align-items-center myAccountButton"
                                        title="My Account"
                                        as={NavLink}
                                        to="profile/basic"
                                    >
                                        <FontAwesomeIcon icon={faUserCog} className="pe-1" />
                                        <span className="d-flex align-items-center">
                                            <Trans i18nKey="myAccount" defaults="My Account" />

                                        </span>
                                    </Nav.Link>
                                </Nav.Item>


                                <Nav.Item className="px-2 py-1">
                                    <Nav.Link
                                        className="text-muted navlinks text-decoration-none"
                                        title="Change Password"
                                        as={NavLink}
                                        to="profile/changepassword"
                                    >
                                        <FontAwesomeIcon icon={faLock} className="pe-1" />
                                        <span>
                                            <Trans
                                                i18nKey="changePassword"
                                                defaults="Change Password"
                                            />
                                        </span>
                                    </Nav.Link>
                                </Nav.Item>


                                <Nav.Item className="px-2 py-1">
                                    <Nav.Link
                                        className="text-muted navlinks text-decoration-none"
                                        title="Change Password"
                                        as={NavLink}
                                        to="productadmin"
                                    >
                                        <FontAwesomeIcon icon={faLock} className="pe-1" />
                                        <span>
                                            <Trans
                                                i18nKey="productadmin"
                                                defaults="Product Admin"
                                            />
                                        </span>
                                    </Nav.Link>
                                </Nav.Item>


                                <Nav.Item className="px-2 py-1">
                                    <Nav.Link
                                        className="text-muted navlinks text-decoration-none"
                                        onClick={handleLogout}
                                        title="Logout"
                                    >
                                        <FontAwesomeIcon icon={faSignOut} className="pe-1" />
                                        <Trans i18nKey="logout" defaults="Logout" />
                                    </Nav.Link>
                                </Nav.Item>
                            </Nav>
                        </div>

                    </Popover>
                }
            >
                <img
                    src="/images/Haindhavi.jpg"
                    alt="Profile"
                    className="rounded-circle border"
                    style={{ width: '36px', height: '36px' }}
                />

                {/* <Avatar src="https://i.pravatar.cc/150?u=2" circle size="sm" className=" me-4"   style={{ width: '36px', height: '36px' }} /> */}

            </Whisper>

        </>
    );
}

export default UserProfile;



