
import React, { useState } from 'react';
import { MOCK_ACTIVITY } from './constants';
import { Avatar } from './Avatar';
import { ChevronDown, Send } from 'lucide-react';

export const ActivitySidebar= () => {
  const [activeTab, setActiveTab] = useState('ACTIVITY');
  const tabs = ['ACTIVITY', 'FILES', 'RELATIONS', 'WATCHERS', 'MEETINGS'];

  return (
    <aside className="activity-sidebar shadow-sm">
      <div className="d-flex border-bottom overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`btn border-0 rounded-0 px-3 py-3 text-xxs fw-bold transition-all ${
              activeTab === tab 
                ? 'border-bottom border-primary border-3 text-primary' 
                : 'text-secondary opacity-75'
            }`}
            style={{ fontSize: '11px' }}
          >
            {tab.toUpperCase()} 
            {tab === 'ACTIVITY' && (
              <span className="badge bg-primary rounded-pill ms-1" style={{ fontSize: '9px' }}>2</span>
            )}
          </button>
        ))}
      </div>

      <div className="d-flex align-items-center justify-content-between px-3 py-2 border-bottom bg-light">
        <button className="btn btn-link p-0 text-decoration-none text-secondary d-flex align-items-center" style={{ fontSize: '12px' }}>
          Show everything <ChevronDown size={12} className="ms-1" />
        </button>
        <span className="text-muted" style={{ fontSize: '11px' }}>Newest at the bottom</span>
      </div>

      <div className="flex-grow-1 overflow-y-auto p-3 position-relative">
        <div className="timeline-line"></div>
        
        {MOCK_ACTIVITY.map((activity, idx) => (
          <div key={activity.id} className="d-flex mb-4 position-relative" style={{ zIndex: 1 }}>
            <div className="me-3 flex-shrink-0 d-flex flex-column align-items-center">
              <div className="bg-white p-1 rounded border border-light shadow-sm">
                <Avatar user={activity.user} size="sm" />
              </div>
            </div>
            
            <div className="flex-grow-1">
              <div className="d-flex align-items-center gap-2 mb-1">
                <span className="fw-bold text-dark small">{activity.user.name}</span>
                <span className="text-muted text-xxs">{activity.timestamp}</span>
              </div>
              
              <div className={`small ${activity.type === 'retraction' ? 'fst-italic text-secondary' : 'text-dark'}`}>
                {activity.content}
              </div>

              {activity.details && (
                <div className="mt-2 p-2 bg-light border border-light-subtle rounded text-muted" style={{ fontSize: '11px' }}>
                  {activity.details}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 border-top ">
        <div className="input-group">
          <textarea
            placeholder="Add a comment. Type @ to notify people."
            className="form-control form-control-sm border-secondary-subtle"
            style={{ minHeight: '44px' }}
          />
          <button className="btn btn-light border-secondary-subtle">
            <Send size={18} className="text-primary" />
          </button>
        </div>
      </div>
    </aside>
  );
};
