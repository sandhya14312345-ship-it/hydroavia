
import React from 'react';
import { ChevronRight, ChevronDown, PlusCircle } from 'lucide-react';
import { BUILDINGS, MISSIONS } from './constants';
import  RiskBadge  from './RiskBadge';

 const BuildingPortfolioCard = () => {
  return (
    <div className="" >
      {/* Main Portfolio List */}
      <div className="card mb-3 border-0 shadow-sm">
        <div className="card-body p-4">
          <h5 className="card-title fw-bold text-dark mb-4">Building Portfolio</h5>
          
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th className="border-0 ps-0">
                    Building <ChevronDown size={14} className="ms-1" />
                  </th>
                  <th className="border-0">Floors</th>
                  <th className="border-0">Critical Issues</th>
                  <th className="border-0 text-end pe-4">Rank</th>
                </tr>
              </thead>
              <tbody>
                {BUILDINGS.map((building) => (
                  <tr key={building.id} style={{ cursor: 'pointer' }}>
                    <td className="ps-0 py-3">
                      <span className=" text-secondary" style={{ fontSize: '1.1rem' }}>
                        {building.name}
                      </span>
                    </td>
                    <td>
                      <span className="floor-tag">{building.floors}</span>
                    </td>
                    <td>
                      <RiskBadge level={building.risk} />
                    </td>
                    <td className="text-end pe-0">
                      <div className="d-flex align-items-center justify-content-end text-muted gap-2 pe-3">
                        <span className="fw-medium">{building.rank}</span>
                        <ChevronRight size={18} className="text-opacity-25 text-dark" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Footer Bar */}
      <div className="card border-0 shadow-sm">
        <div className="card-body py-2 px-4 d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center">
            {MISSIONS.map((mission, idx) => (
              <div 
                key={idx} 
                className="d-flex align-items-center gap-2 text-muted px-3 border-end"
                style={{ borderRightColor: '#f1f5f9 !important' }}
              >
                <span className="text-primary-emphasis opacity-75">{mission.icon}</span>
                <span className="small fw-medium">{mission.label}</span>
              </div>
            ))}
          </div>
          
          <div className="d-flex align-items-center gap-2 text-muted role-button">
            <PlusCircle size={18} className="text-primary" />
            <span className="small fw-medium">May</span>
            <ChevronDown size={14} />
          </div>
        </div>
      </div>
    </div>
  );
};


export default BuildingPortfolioCard