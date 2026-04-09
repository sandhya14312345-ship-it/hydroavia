
import React from 'react';
import { ChevronRight, Plus } from 'lucide-react';

const NextMissionCard = ({ task }) => {
  return ( 
    <div className="ha-card card border-0 shadow-sm p-3">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h6 className="fw-bold text-dark mb-0">Upcoming Mission</h6>
        <ChevronRight size={20} className="text-muted" />
      </div>

      <div className="mb-3">
        <div className="d-flex justify-content-between align-items-start">
          <div>
             <h6 className="fw-bold text-dark mb-0">{task.building} | {task.floor}</h6>
             <div className="d-flex align-items-center gap-2 small text-muted">
               <div className="bg-primary rounded-circle" style={{ width: '8px', height: '8px' }} />
               <span>Today @ 16:00</span>
             </div>
          </div>
          <button className="btn btn-light btn-sm rounded-circle p-2 text-primary border-0">
            <Plus size={18} />
          </button>
        </div>
      </div>

      <div className="ha-img-container mb-3" style={{ height: '140px' }}>
         <img 
          src="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=600" 
          alt="Site Preview" 
          className="img-fluid h-100 w-100"
          style={{ objectFit: 'cover' }}
        />
        <div className="position-absolute inset-0 bg-dark opacity-10" />
      </div>

      <div className="d-flex align-items-center justify-content-between">
         <span className="small text-muted fw-medium">{task.title}</span>
         <button className="btn btn-link btn-sm p-0 text-primary fw-bold text-decoration-none">
           View Map
           <ChevronRight size={14} className="ms-1" />
         </button>
      </div>
    </div>
  );
};

export default NextMissionCard;
