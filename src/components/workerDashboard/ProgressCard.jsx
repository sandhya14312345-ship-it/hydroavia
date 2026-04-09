
import React from 'react';
import { ChevronRight, Camera, CheckSquare } from 'lucide-react';



const ProgressCard= ({ title, stats, showImages }) => {
  const taskProgress = (stats.tasksCompleted / stats.totalTasks) * 100;

  return (
    <div className="h card border-0">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h6 className="fw-bold text-dark mb-0">{title}</h6>
        <button className="btn btn-link p-0 text-muted">
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="mb-4">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <div className="d-flex align-items-center gap-2 small text-muted">
            <CheckSquare size={16} className="text-primary" />
            <span>Tasks Completed Today</span>
          </div>
          <span className="fw-bold text-dark">{stats.tasksCompleted} / {stats.totalTasks}</span>
        </div>
        <div className="ha-progress-bar-container">
          <div 
            className="ha-progress-bar-fill" 
            style={{ width: `${taskProgress}%` }}
          />
        </div>
      </div>

      <div className="d-flex align-items-center justify-content-between mb-2">
        <div className="d-flex align-items-center gap-2 small text-muted">
          <Camera size={16} className="text-warning" />
          <span>Photos Uploaded Today</span>
        </div>
        <span className="fw-bold text-dark">{stats.photosUploaded}</span>
      </div>

      {showImages && (
        <div className="row g-2 mt-3">
          <div className="col-6">
            <img 
              src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=300" 
              alt="Progress 1" 
              className="img-fluid rounded-3 shadow-sm"
              style={{ height: '100px', width: '100%', objectFit: 'cover' }}
            />
          </div>
          <div className="col-6">
            <img 
              src="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=300" 
              alt="Progress 2" 
              className="img-fluid rounded-3 shadow-sm"
              style={{ height: '100px', width: '100%', objectFit: 'cover' }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ProgressCard;
