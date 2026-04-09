import React, { useState, useEffect } from 'react';
import { Panel, List, Button, Stack, Loader } from 'rsuite';
import { ChevronRight, Sparkles, Plus } from 'lucide-react';

import AlertCard from './AlertCard';

const INITIAL_ALERTS = [
  {
    id: '1',
    title: 'Regulatory Audit Issue',
    location: 'Bridge A Oversty ot.due',
    description: 'Due schedule for fire safety inspection',
    status: 'info',
  },
  {
    id: '2',
    title: 'Crack Beam 7',
    location: 'Building F',
    priority: 'Today',
    status: 'error',
  },
  {
    id: '3',
    title: 'Fix Pipe Leak',
    location: 'Building F',
    priority: 'Today',
    status: 'error',
  },
  {
    id: '4',
    title: 'Secure Railing',
    location: 'Building F',
    priority: 'Low',
    status: 'success',
  },
];

const AlertsPanel = () => {
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [creatTaskFlag, setCreatTaskFlag] = useState(false)


  const handleAlertClick = alert => {
    setSelectedAlert(alert);
  };

  return (
    <>
      <div className=" d-flex align-items-center justify-content-center border-0 shadow-sm card">
        {/* App Container */}
        <div
          bordered
          shaded
          className="position-relative overflow-hidden"
          style={{
            width: '100%',
            maxHeight: '85vh',
            // borderRadius: '32px',
            // background: '#fff',
          }}
        >
          <div className=" h-100 d-flex flex-column mt-2">
            {/* Header */}
            <div className="mt-2 ">
              <Stack justifyContent="space-between" alignItems="center" className="mx-3">
                <h2 className="m-0 fw-bold h4">Alerts</h2>

              </Stack>


            </div>
            <hr/>

            {/* List Section */}
            <div className="scroll-container px-2 pb-3 flex-grow-1">
              <List bordered hover className="rounded-3 border-0">
                {INITIAL_ALERTS.map((alert, idx) => (
                  <AlertCard
                    key={alert.id}
                    alert={alert}
                    onClick={handleAlertClick}
                    isFirst={idx === 0}
                  />
                ))}
              </List>
            </div>

            {/* Floating Action Button */}
            <div className="fab-container  mx-2 my-2">
              <Button
                appearance="primary"
                size="lg"
                className="rounded-pill px-4 py-3 shadow-lg fw-bold d-flex align-items-center gap-2"
                onClick={() => setCreatTaskFlag(true)}
              >
                <Plus size={20} />
                Start Task
              </Button>
            </div>
          </div>
        </div>


      </div>

     
    </>
  );
};



export default AlertsPanel;
