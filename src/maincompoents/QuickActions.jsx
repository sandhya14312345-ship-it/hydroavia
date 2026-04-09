
import React from 'react';
import { QUICK_ACTIONS } from '../constants';

const QuickActions = () => {
  return (
    <div className="row g-3 mb-5">
      {QUICK_ACTIONS.map((action) => (
        <div key={action.id} className="col-12 col-sm-6 col-lg-3">
          <button className="btn btn-white w-100 h-100 border rounded-4 p-4 d-flex flex-column align-items-center justify-content-center gap-3 shadow-sm hover-border-primary transition-all">
            <div className="rounded-3 border d-flex align-items-center justify-content-center text-muted p-2" style={{ backgroundColor: '#f9fafb', width: '40px', height: '40px' }}>
              {action.icon}
            </div>
            <span className="small fw-bold text-dark">{action.label}</span>
          </button>
        </div>
      ))}
      <style>{`
        .hover-border-primary:hover {
          border-color: #6366f1 !important;
          background-color: #f8faff;
        }
      `}</style>
    </div>
  );
};

export default QuickActions;
