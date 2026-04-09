
import React, { useState, useMemo } from 'react';

// Internal constants to replace external enum dependencies
const ROLES = {
  PROJECT_MANAGER: 'PROJECT_MANAGER',
  MANAGER: 'MANAGER',
  WORKER: 'WORKER'
};

const ROLE_METADATA = [
  {
    role: ROLES.PROJECT_MANAGER,
    label: 'Project Manager',
    icon: 'fa-chess-king',
    description: 'Strategic portfolio and finance.',
    theme: 'indigo',
    permissions: ['Portfolio Edit', 'Budget Access', 'Strategic Planning']
  },
  {
    role: ROLES.MANAGER,
    label: 'Team Manager',
    icon: 'fa-users-gear',
    description: 'Operational team management.',
    theme: 'emerald',
    permissions: ['Team Assign', 'Task Approval', 'Metrics']
  },
  {
    role: ROLES.WORKER,
    label: 'Execution',
    icon: 'fa-screwdriver-wrench',
    description: 'Focused execution specialist.',
    theme: 'amber',
    permissions: ['Task Execution', 'Time Logging', 'Personal View']
  }
];

const RolePreviewSettings = () => {
  // Internalized state for independence
  const [activeRoles, setActiveRoles] = useState([ROLES.PROJECT_MANAGER]);
  const [workspaceName, setWorkspaceName] = useState('Executive Hybrid View');
  const [isApplying, setIsApplying] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [assignments, setAssignments] = useState({
    strategic: ROLES.PROJECT_MANAGER,
    operational: 'NONE',
    tactical: 'NONE',
  });

  const handleToggleRole = (role) => {
    setActiveRoles(prev => 
      prev.includes(role) 
        ? prev.filter(r => r !== role) 
        : [...prev, role]
    );
  };

  const handleAssignmentChange = (viewKey, value) => {
    setAssignments(prev => ({ ...prev, [viewKey]: value }));
    
    // Auto-activate the role if it's assigned to a module
    if (value !== 'NONE' && !activeRoles.includes(value)) {
      setActiveRoles(prev => [...prev, value]);
    }
  };

  const consolidatedPermissions = useMemo(() => {
    return Array.from(new Set(
      ROLE_METADATA
        .filter(m => activeRoles.includes(m.role))
        .flatMap(m => m.permissions)
    ));
  }, [activeRoles]);

  const handleApply = () => {
    setIsApplying(true);
    setTimeout(() => {
      setIsApplying(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 800);
  };

  return (
    <div className="animate-up">
    

     

      <div className="mt-1 mb-5 overflow-hidden border-0 -sm">
        <div className="p-4 bg-light border-bottom d-flex align-items-center justify-content-between">
          <h6 className="fw-bold mb-0">Module Assignment Logic</h6>
          <span className="badge-zenith bg-primary text-white px-3 py-1 fw-bold" style={{ borderRadius: '50px', fontSize: '10px' }}>Active Config</span>
        </div>
        <div className="p-4 vstack gap-3">
          {[
            { key: 'strategic', label: 'Strategic Module', desc: 'Portfolio & Finance views' },
            { key: 'operational', label: 'Operational Module', desc: 'Team & Productivity views' },
            { key: 'tactical', label: 'Tactical Module', desc: 'Task & Individual execution' },
          ].map((m) => (
            <div key={m.key} className="p-4 bg-light rounded-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
              <div>
                <p className="fw-bold mb-0 text-dark">{m.label}</p>
                <p className="small text-muted mb-0">{m.desc}</p>
              </div>
              <div style={{ minWidth: '240px' }}>
                <select 
                  className="form-select form-select-custom border-0 shadow-sm bg-white"
                  value={assignments[m.key]}
                  onChange={(e) => handleAssignmentChange(m.key, e.target.value)}
                >
                  <option value="NONE">Not Visible</option>
                  <option value={ROLES.PROJECT_MANAGER}>Project Manager Access</option>
                  <option value={ROLES.MANAGER}>Manager Access</option>
                  <option value={ROLES.WORKER}>Worker Access</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

    

      <style>{`
        .hover-glow:hover {
          background-color: rgba(255, 255, 255, 0.1) !important;
          border-color: rgba(99, 102, 241, 0.5) !important;
        }
        .fw-black { font-weight: 900; }
        .badge-zenith {
            font-size: 0.7rem;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            padding: 0.35em 0.8em;
            border-radius: 50rem;
        }
      `}</style>
    </div>
  );
};

export default RolePreviewSettings;
