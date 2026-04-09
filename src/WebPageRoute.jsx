import { Routes, Route, BrowserRouter, Navigate } from "react-router-dom";
import React from "react";
import CreateMissionForm from "./components/mission/CreateMissionForm";
import CompanyInformation from "./pages/settings/company/CompanyInformation";
const AssetsDashboard = React.lazy(() => import( "./pages/assets/AssetsDashboard"));
const ProductAdminSettings = React.lazy(() => import("./pages/productadmin/ProductAdminSettings"));
const AccountStatus = React.lazy(() => import("./components/UserProfile/AccountStatus"));
const ChangePassword = React.lazy(() => import("./components/UserProfile/ChangePassword"));
const SettingsCustomField = React.lazy(() => import("./pages/settings/customFields/SettingsCustomField"));
const ThemeSettingsPage = React.lazy(() => import("./pages/settings/theme/ThemeSettings"));
const BasicDetails = React.lazy(() => import("./components/UserProfile/BasicDetails"));
const EmploymentInfo = React.lazy(() => import("./components/UserProfile/EmploymentInfo"));
const MissionDashboard = React.lazy(() => import("./pages/mission/MissionDashboard"));
const ManagerDashboard = React.lazy(() => import("./pages/managerDashbaord/ManagerDashboard"));
const HomePageSettings = React.lazy(() => import("./pages/settings/homePageView/HomePageSettings"));
const ProfilePage = React.lazy(() => import("./pages/profile/ProfilePage"));
const Reports = React.lazy(() => import("./pages/reports/Reports"));
const WorkerDashboard = React.lazy(() => import("./pages/workerDashboard/WorkerDashboard"));
const Layout = React.lazy(() => import("./Layout"));
const Dashboard = React.lazy(() => import("./pages/dashboard/DashBoard"));
const TasksPage = React.lazy(() => import("./pages/tasks/TaskPage"));
const TaskView = React.lazy(() => import("./components/tasks/TaskView"));
const RoleTable = React.lazy(() => import("./pages/settings/roles/RoleTable"));
const Login = React.lazy(() => import("./pages/login/Login"));
const PrivateRoutes = React.lazy(() => import("./PrivateRoutes"));
const Settings = React.lazy(() => import("./pages/settings/Settings"));
const UsersTable = React.lazy(() => import("./pages/settings/users/UsersTable"));
const Projects = React.lazy(() => import("./pages/projects/Projects"));
const MissionList =React.lazy(() => import(  "./pages/mission/MissionList"));
const Home = React.lazy(() => import("./pages/home/Home"));
const About = React.lazy(() => import("./pages/about/About"));
const Contact = React.lazy(() => import("./pages/contact/Contact"));

function WebPageRoute() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Layout Route */}
                <Route path="/" element={<Navigate to="/login" />}></Route>
                <Route path="/login" element={<Login />} />
                <Route element={<PrivateRoutes />}>
                    <Route path="/home" element={<Dashboard />} />
                    <Route path="/dashboard" element={<Home />} />
                    <Route path="/assets" element={<AssetsDashboard />} />
                     <Route path="/asset/:assetID" element={<AssetsDashboard />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/report" element={<Reports />} />
                    <Route path="/map" element={<WorkerDashboard />} />
                    <Route path="/profile" element={<ProfilePage />} >

                        <Route path="basic" element={<BasicDetails />} ></Route>
                        <Route path="employment" element={<EmploymentInfo />} />
                        <Route path="changepassword" element={<ChangePassword />} />
                    </Route>
                    <Route path="/manager" element={<ManagerDashboard />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/task" element={<TasksPage />} />
                    <Route path="/task/:taskID" element={<TaskView />} />
                    <Route path="/project/:projectID" element={<MissionDashboard />} />
                    <Route path="/project/compare/:projectID" element={<Projects />} />
                    <Route path="/project/volume/:projectID" element={<Contact />} />
                    <Route path="/alert" element={<TaskView />} />
                    <Route path="/settings" element={<Settings />} >
                        <Route path="users" element={<UsersTable />} />
                        <Route path="company" element={<CompanyInformation />} />
                        <Route path="roles" element={<RoleTable />} > </Route>
                        <Route path="theme" element={<ThemeSettingsPage />} > </Route>
                        <Route path="homepageview" element={<HomePageSettings />} > </Route>
                        <Route path="customfeilds" element={<SettingsCustomField />} ></Route>
                    </Route>
                    <Route path="/mission" element={<MissionList />} />
                    <Route path="/settings/users/userprofile/:userID" element={<ProfilePage />} >
                        <Route path="basic" element={<BasicDetails />} ></Route>
                        <Route path="employment" element={<EmploymentInfo />} />
                        <Route path="account" element={<AccountStatus />} />
                    </Route>
                    <Route path="/productadmin" element={<ProductAdminSettings />} />
                    <Route path="/company/:companyID" element={<Settings />} >
                        <Route path="company" element={<CompanyInformation />} />
                        <Route path="users" element={<UsersTable />} />
                        <Route path="roles" element={<RoleTable />} > </Route>
                        <Route path="theme" element={<ThemeSettingsPage />} > </Route>
                        <Route path="homepageview" element={<HomePageSettings />} > </Route>
                        <Route path="customfeilds" element={<SettingsCustomField />} ></Route>
                    </Route>
                </Route>

            </Routes>
        </BrowserRouter>
    );
}

export default WebPageRoute;
