
import React from 'react';
import { RISK_CLASSES } from './constants';

 const RiskBadge = ({ level }) => {
  const riskClass = RISK_CLASSES[level] || 'risk-low';

  return (
    <div className={`risk-badge ${riskClass}`}>
      <span className="risk-dot"></span>
      {level}
    </div>
  );
};


export default RiskBadge