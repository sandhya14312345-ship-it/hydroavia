
import React from 'react';
import { StatusBadge } from './StatusBadge';

export const Sidebar = (  ) => {
 const buildings = [
  { id: '1', name: 'Building A', floorCount: 25 },
  { id: '2', name: 'Medium R', floorCount: 31, tag: 'H' },
  { id: '3', name: 'Building C', floorCount: 0, riskLevel: "high" },
  { id: '4', name: 'Building F', floorCount: 0, riskLevel: "critical" },
  { id: '5', name: 'Building F', floorCount: 10, isLocked: true },
];

const selectedId=5;

  return (
    <div className="col-12 col-md-4 col-lg-3 d-flex flex-column gap-3 border-end-md ">
      <div className="mb-2">
        <h2 className="h4 fw-bold text-dark mb-1">Building Portfolio</h2>
        <p className="text-muted small">Select a project to view details</p>
      </div>
      
      <div className="card border shadow-none overflow-hidden bg-light-subtle">
        <div className="list-group list-group-flush">
          {buildings.map((b) => (
            <button
              key={b.id}
            //   onClick={() => onSelect(b.id)}
              className={`list-group-item list-group-item-action d-flex align-items-center justify-content-between pt-3 border-0 border-bottom building-item ${
                selectedId === b.id ? 'active' : 'bg-transparent'
              }`}
            >
              <div className="d-flex align-items-center gap-3">
                {b.tag && <div className="building-tag">{b.tag}</div>}
                <span className={` ${selectedId === b.id ? 'text-primary' : 'text-secondary'}`}>
                  {b.name}
                </span>
              </div>

              <div className="d-flex align-items-center gap-2">
                {b.isLocked && (
                  <svg className="text-secondary" width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                )}
                
                {b.riskLevel ? (
                  <StatusBadge level={b.riskLevel} />
                ) : (
                  <span className="text-muted small">{b.floorCount > 0 ? `${b.floorCount} Floors` : ''}</span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="row g-2 mt-auto">
         <div className="col-6">
            <div className="card border shadow-none p-2 bg-light">
               <div className="d-flex align-items-center gap-2 text-muted small justify-content-center">
                  <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  <span>Mission F</span>
               </div>
            </div>
         </div>
         <div className="col-6">
            <div className="card border shadow-none p-2 bg-light">
               <div className="d-flex align-items-center gap-2 text-muted small justify-content-center">
                  <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  <span>19 Floors</span>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};
