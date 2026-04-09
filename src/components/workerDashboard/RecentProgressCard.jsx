
import React, { useState } from 'react';
import { ChevronRight, CheckSquare, Image as ImageIcon } from 'lucide-react';



const RecentProgressCard = () => {

    const [projectState, setProjectState] = useState({
        completedTasks: 1,
        totalTasks: 3,
        lastPhotoUrl: 'https://picsum.photos/id/122/160/110',
        currentBuilding: 'Building F',
        tasks: [
            { id: '1', title: 'Foundation Check', completed: true, building: 'Building F' },
            { id: '2', title: 'Electrical Rough-in', completed: false, building: 'Building F' },
            { id: '3', title: 'Plumbing Inspection', completed: false, building: 'Building F' },
        ]
    });

    const completed = projectState.completedTasks
    const total = projectState.totalTasks
    const building = projectState.currentBuilding
    const thumbnailUrl = projectState.lastPhotoUrl


    const progressPercentage = (completed / total) * 100;

    return (
        <div className=" rounded-4 p-4 mb-4">
            <div className="d-flex align-items-center justify-content-between mb-4">
                <h6 className="fw-bold text-dark m-0">Recent Progress</h6>
                <ChevronRight size={20} className="text-muted" style={{ cursor: 'pointer' }} />
            </div>

            <div className="mb-4">
                <div className="d-flex justify-content-between align-items-baseline mb-2">
                    <span className="text-muted small fw-medium">Tasks Completed <span className="text-secondary opacity-50">Today</span></span>
                    <span className="fw-bold fs-5 text-dark">{completed} <span className="text-secondary opacity-50 fw-normal fs-6">/ {total}</span></span>
                </div>
                <div className="progress">
                    <div
                        className="progress-bar bg-primary"
                        role="progressbar"
                        style={{ width: `${progressPercentage}%` }}
                        aria-valuenow={progressPercentage}
                        aria-valuemin={0}
                        aria-valuemax={100}
                    ></div>
                </div>
            </div>

            <div className="d-flex align-items-center justify-content-between">
                <div>
                    <span className="text-muted small fw-medium d-block mb-1">Photos Uploaded <span className="text-secondary opacity-50">Today</span></span>
                    <div className="d-flex align-items-center text-muted small gap-1">
                        <CheckSquare size={14} className="text-primary" />
                        <span className="fw-medium">{building}</span>
                    </div>
                </div>
                <div className="position-relative">
                    <img
                        src={thumbnailUrl}
                        alt="Building site"
                        className="rounded-3 shadow-sm border"
                        style={{ width: '64px', height: '44px', objectFit: 'cover' }}
                    />
                </div>
            </div>
        </div>
    );
};
export default RecentProgressCard