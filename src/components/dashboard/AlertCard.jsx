import React from 'react';
import { List, Badge, Stack } from 'rsuite';
import {
  AlertCircle,
  Info,
  CheckCircle2,
  Briefcase,
  ChevronRight
} from 'lucide-react';

const AlertCard = ({ alert, onClick, isFirst }) => {
  const getIcon = () => {
    switch (alert.status) {
      case 'error':
        return <AlertCircle size={20} className="text-danger" />;
      case 'info':
        return <Info size={20} className="text-primary" />;
      case 'success':
        return <CheckCircle2 size={20} className="text-success" />;
      default:
        return <AlertCircle size={20} className="text-secondary" />;
    }
  };

  const getBadgeColor = priority => {
    switch (priority) {
      case 'Urgent':
        return 'red';
      case 'Today':
        return 'blue';
      case 'High':
        return 'orange';
      default:
        return 'green';
    }
  };

  return (
    <List.Item
      className="p-3 border-bottom cursor-pointer hover-bg-light transition"
      onClick={() => onClick(alert)}
      style={{ cursor: 'pointer' }}
    >
      <Stack alignItems="flex-start" spacing={12}>
        <div className="mt-1">{getIcon()}</div>

        <div className="flex-grow-1">
          <Stack justifyContent="space-between">
            <h6 className="mb-0 fw-bold text-dark">{alert.title}</h6>

            {alert.priority && (
              <Badge
                color={getBadgeColor(alert.priority)}
                content={alert.priority}
              />
            )}
          </Stack>

          <div className="d-flex align-items-center text-muted small mt-1">
            <Briefcase size={14} className="me-1" />
            <span>{alert.location}</span>
          </div>

          {isFirst && alert.description && (
            <p className="small text-secondary mt-2 mb-0 fst-italic">
              {alert.description}
            </p>
          )}
        </div>

        <ChevronRight
          size={18}
          className="text-light-emphasis align-self-center"
        />
      </Stack>
    </List.Item>
  );
};

export default AlertCard;
