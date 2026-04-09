
import React from 'react';
import { ChevronRight } from 'lucide-react';

const RecentTrendsCard = () => {
  return (
    <div className="card shadow-sm border-0">
      <div className="card-header bg-white border-bottom py-3 px-4 d-flex align-items-center justify-content-between">
        <h5 className="mb-0 fw-bold text-dark">Recent Trends</h5>
        <ChevronRight size={20} className="text-secondary cursor-pointer" />
      </div>

      <div className="card-body p-4">
        {/* Risk Exposure */}
        <div className="mb-4">
          <div className="d-flex justify-content-between align-items-end mb-2">
            <div>
              <div className="fw-medium text-secondary" style={{ fontSize: '15px' }}>Risk Exposure</div>
              <div className="text-muted d-flex align-items-center gap-1" style={{ fontSize: '10px' }}>
                <span>COM/C01boe</span>
                <span style={{ transform: 'scale(0.8)' }}>▲</span>
                <span>12 Identified by</span>
              </div>
            </div>
            <div className="fw-bold fs-5">12%</div>
          </div>
          <div className="progress">
            <div 
              className="progress-bar bg-success" 
              role="progressbar" 
              style={{ width: '12%' }} 
              aria-valuenow={12} 
              aria-valuemin={0} 
              aria-valuemax={100}
            ></div>
          </div>
        </div>

        {/* Compliance */}
        <div className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div className="fw-medium text-secondary" style={{ fontSize: '15px' }}>Compliance</div>
            <div className="text-success fw-bold" style={{ fontSize: '15px' }}>+ 8%</div>
          </div>
          <div className="progress">
            <div 
               className="progress-bar bg-success" 
              role="progressbar" 
              style={{ width: '0%', }} 
              aria-valuenow={0} 
              aria-valuemin={0} 
              aria-valuemax={100}
            ></div>
          </div>
        </div>

        {/* Rework Cost */}
        <div className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <div className="fw-medium text-secondary" style={{ fontSize: '15px' }}>Rework Cost</div>
            <div className="text-muted small">This month</div>
          </div>
          <div className="text-end">
            <div className="fw-bold fs-5 d-flex align-items-center justify-content-end gap-1">
              <span className="fw-normal fs-6">₹</span>
              <span>24L</span>
            </div>
            <div className="text-muted small">This month</div>
          </div>
        </div>

        {/* Predicted Failure */}
        <div className="d-flex justify-content-between align-items-center">
          <div className="fw-medium text-secondary" style={{ fontSize: '15px' }}>Predicted Failure</div>
          <div className="badge rounded-pill d-flex align-items-center gap-2 px-3 py-2" style={{ backgroundColor: '#fff1f2', color: '#f43f5e' }}>
            <div className="rounded-circle bg-danger" style={{ width: '6px', height: '6px' }}></div>
            <span className="fw-bold" style={{ fontSize: '14px' }}>High</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecentTrendsCard;
