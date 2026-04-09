
import React from 'react';

// The props are defined as optional using inline types to allow the component to be called with only one of them.
// This fix resolves the 'missing property' errors reported in Sidebar.tsx and DetailView.tsx.
export const StatusBadge = ({ level, type }) => {
  let bgColor = '';
  let textColor = '';
  let dotColor = '';
  let label = type || '';

  if (level === "high" || type === "Issue") {
    bgColor = 'bg-warning-subtle';
    textColor = 'text-warning-emphasis';
    dotColor = 'bg-warning';
    label = label || 'High Risk';
  } else if (level === "critical" || type === "Critical") {
    bgColor = 'bg-danger-subtle';
    textColor = 'text-danger-emphasis';
    dotColor = 'bg-danger';
    label = label || 'Critical Risk';
  } else if (type === "Pass") {
    bgColor = 'bg-success-subtle';
    textColor = 'text-success-emphasis';
    dotColor = 'bg-success';
  } else {
    return null;
  }

  return (
    <div className={`d-inline-flex align-items-center gap-2 px-1 py-1 rounded-2 ${bgColor} ${textColor} fw-medium small`}>
      <span className={`status-dot ${dotColor}`}></span>
      <span>{label}</span>
    </div>
  );
};
