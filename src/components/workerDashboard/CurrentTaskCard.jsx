
import React from 'react';
import { ChevronRight, MapPin, Layers, Camera, CheckCircle2 } from 'lucide-react';


const CurrentTaskCard= ({ task }) => {
  return (
    <div className="ha-card ha-current-task-card p-0 card shadow-sm border-0">
      <div className="p-4 d-flex align-items-center justify-content-between border-bottom border-light">
        <h6 className="fw-bold text-dark mb-0">Current Active Task</h6>
        <ChevronRight size={20} className="text-muted" />
      </div>

      <div className="p-4">
        <div className="ha-img-container mb-4">
          <img 
            src={task.image || 'https://images.unsplash.com/photo-1590479773265-7464e5d48118?auto=format&fit=crop&q=80&w=800'} 
            alt="Structural Crack" 
            className="img-fluid"
          />
          <div className="ha-live-tag">
            <div className="ha-pulse" />
            LIVE FEED
          </div>
          {/* Simulation of a targeting reticle */}
          <div className="position-absolute translate-middle" style={{ top: '50%', left: '60%' }}>
            <div className="ha-pulse" style={{ width: '16px', height: '16px', background: 'transparent', border: '2px solid #ef4444' }} />
          </div>
        </div>

        <div className="d-flex align-items-center gap-4 py-3 border-top border-bottom border-light mb-4">
           <div className="d-flex align-items-center gap-2 text-muted small">
             <Layers size={16} className="text-primary" />
             <span>Mission 45</span>
           </div>
           <div className="d-flex align-items-center gap-2 text-muted small">
             <MapPin size={16} className="text-primary" />
             <span>{task.floor}</span>
           </div>
        </div>

        <div className="mb-4">
          <h2 className="fw-bold text-dark h3 mb-1">{task.title}</h2>
          <p className="text-muted small d-flex align-items-center gap-1">
            {task.building} <span className="text-light-emphasis px-1">•</span> {task.floor} <span className="text-light-emphasis px-1">•</span> {task.beam}
          </p>
          <span className="text-danger fw-bolder small text-uppercase tracking-wider" style={{ fontSize: '0.65rem' }}>{task.priority} PRIORITY</span>
        </div>

        <div className="mb-4">
          <h6 className="fw-bold text-dark small mb-3">Workflow Instructions:</h6>
          <div className="d-grid gap-2">
            {task.instructions?.map((inst, idx) => (
              <div key={idx} className="d-flex align-items-start gap-3 p-2 rounded-3 bg-light-subtle">
                <span className="badge rounded-circle bg-white border text-dark fw-bold d-flex align-items-center justify-content-center" style={{ width: '24px', height: '24px', fontSize: '10px' }}>
                  {idx + 1}
                </span>
                <span className="small text-muted">{inst}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="row g-3">
          <div className="col-6">
            <button className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2 fw-bold rounded-3 py-3 shadow-sm">
              <CheckCircle2 size={18} />
              Done
            </button>
          </div>
          <div className="col-6">
            <button className="btn btn-light border w-100 d-flex align-items-center justify-content-center gap-2 fw-bold rounded-3 py-3">
              <Camera size={18} />
              Photo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CurrentTaskCard;
