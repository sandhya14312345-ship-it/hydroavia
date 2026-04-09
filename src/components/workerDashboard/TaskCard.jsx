
import React from 'react';
import { AlertCircle, Clock } from 'lucide-react';



const priorityConfig = {
    Critical: { class: 'bg-danger-subtle text-danger', iconColor: 'text-danger' },
    High: { class: 'bg-warning-subtle text-warning-emphasis', iconColor: 'text-warning' },
    Medium: { class: 'bg-info-subtle text-info-emphasis', iconColor: 'text-info' },
    Low: { class: 'bg-success-subtle text-success', iconColor: 'text-success' },
};

const TaskCard = ({ task }) => {
    const config = priorityConfig[task.priority];

    return (
        <div className="ha-card d-flex align-items-center justify-content-between bg-white p-3 shadow-sm">
            <div className="d-flex gap-4">
                <div className={`p-3 rounded-3 ${config.class} h-fit`}>
                    <AlertCircle className={config.iconColor} size={20} />
                </div>

                <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                        <span className={`ha-badge-priority ${config.class}`}>
                            {task.priority}
                        </span>
                        {task.status === 'in-progress' && (
                            <span className="ha-badge-priority bg-primary-subtle text-primary">
                                In Progress
                            </span>
                        )}
                    </div>
                    <h5 className="fw-bold text-dark mb-1">{task.title}</h5>
                    <div className="d-flex align-items-center gap-3 small text-muted">
                        <span>{task.building} | {task.floor}</span>
                        <div className="d-flex align-items-center gap-1">
                            <Clock size={14} />
                            <span>Due: {task.due}</span>
                        </div>
                    </div>
                </div>
            </div>

            <button className={`btn btn-sm px-4 fw-bold rounded-3 ${task.status === 'in-progress'
                    ? 'btn-primary shadow-sm'
                    : 'btn-light border text-muted'
                }`}>
                {task.status === 'in-progress' ? 'Resume' : 'Start'}
            </button>
        </div>
    );
};

export default TaskCard;
