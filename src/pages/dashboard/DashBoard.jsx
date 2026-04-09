import React from 'react';

import StatCard from '../../components/dashboard/StatCard';
import BuildingPortfolioCard from '../../components/dashboard/BuildingPortfolioCard';
import RecentTrendsCard from '../../components/dashboard/RecentTrendsCard';
import { DetailView } from '../../components/dashboard/DetailView';
import { Sidebar } from '../../components/dashboard/Sidebar';
import AlertsPanel from '../../components/dashboard/AlertsPanel';

import { useUserDetails } from '../../app/customHooks/UseUserDetails';

import WorkerDashboard from '../workerDashboard/WorkerDashboard';
import ManagerDashboard from '../managerDashbaord/ManagerDashboard';
import ProjectManagerDashboard from '../projectManager/ProjectManagerDashboard';

/**
 * Map role homepage → component
 */
const DASHBOARD_MAP = {
    WORKER_DASHBOARD: WorkerDashboard,
    ManagerDashboard: ManagerDashboard,
    PROJECT_MANAGER_DASHBOARD:ProjectManagerDashboard
};

function DashBoard() {
    const { userDetails } = useUserDetails();

    // Loading state
    if (!userDetails) {
        return <div>Loading...</div>;
    }

    const homePage = userDetails?.roleDetails?.homePage;
    console.log(homePage)
    const DashboardComponent = DASHBOARD_MAP[homePage];

    // Fallback if no dashboard assigned
    if (!DashboardComponent) {
        return <div>No dashboard assigned for this role</div>;
    }

    return (
        <>
            {/* Dynamic Dashboard */}
            <DashboardComponent />


        </>
    );
}

export default DashBoard;
