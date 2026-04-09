
import { MOCK_TASK, USERS } from './constants';
import { Avatar } from './Avatar';
import { Clock, ChevronDown, ImageIcon, Download, Video, Mic } from 'lucide-react';
import { useUserRoleList } from '../../app/customHooks/UseUserRoleList';
import UserDate from '../../utilities/UserDate';
import { useMissionsList } from '../../app/customHooks/UseMissionsList';
import { useProjectsList } from '../../app/customHooks/UseProjectsList';



const StatusBadgeColor = (status) => {
  const colorMap = {
    'New': 'bg-primary-subtle text-primary',
    'In Progress': 'bg-info-subtle text-info',
    'In Review': 'bg-warning-subtle text-warning',
    'Reviewed': 'bg-success-subtle text-success',
    'Done': 'bg-success text-white',
    'Closed': 'bg-secondary text-white',
    'Rejected': 'bg-danger-subtle text-danger'
  };
  return colorMap[status];
};

const StatusBadge = (status) => {
  const colorMap = {
    'New': 'bg-primary-subtle text-primary',
    'In Progress': 'bg-info-subtle text-info',
    'In Review': 'bg-warning-subtle text-warning',
    'Reviewed': 'bg-success-subtle text-success',
    'Done': 'bg-success text-white',
    'Closed': 'bg-secondary text-white',
    'Rejected': 'bg-danger-subtle text-danger'
  };
  return <span className={`badge rounded-pill fw-bold text-uppercase px-2 ${colorMap[status] || 'bg-light text-dark'}`} style={{ fontSize: '0.65rem' }}>{status}</span>;

};

export const IssueDetails = ({ taskDetails }) => {

  const { userListObj } = useUserRoleList()
  const { missionsObj } = useMissionsList()
  const { projectNameObj } = useProjectsList()


  return (
    <div className="issue-details-panel">
      <div className="d-flex align-items-center gap-3 mb-4">
        <div className="status-badge-container">
          <button className={`status-badge-main ${StatusBadgeColor(taskDetails?.status)} `} >{StatusBadge(taskDetails?.status)}</button>
          <button className={`status-badge-dropdown ${StatusBadgeColor(taskDetails?.status)} `} >
            <ChevronDown size={14} />
          </button>
        </div>
        <p className="m-0 text-muted" style={{ fontSize: '12px' }}>
          {taskDetails?.taskID} | Created by <span className="text-primary cursor-pointer">{userListObj[taskDetails?.createdBy]?.name}</span> on <UserDate date={taskDetails?.createdAt} />.
        </p>
      </div>

      {taskDetails?.description && (
        <section className="mb-5 bg-light p-3 rounded border">
          <h2 className="text-muted text-uppercase fw-bold mb-2" style={{ fontSize: '11px' }}>Description</h2>
          <p className="small m-0 text-dark">{taskDetails?.description}</p>
        </section>
      )}

      <section className="mb-4">
        <h2 className="text-muted text-uppercase fw-bold mb-3 border-bottom pb-1" style={{ fontSize: '11px', letterSpacing: '0.05rem' }}>Assignment</h2>
        <div className="row g-4">
          <div className="col-md-6"><AssignField label="Assigned To" users={taskDetails?.assignedTo} /></div>
          <div className="col-md-6"><Field label="Assigned By" user={userListObj[taskDetails?.assignedBy]} /></div>
          <div className="col-md-6"><Field label="Created By" user={userListObj[taskDetails?.createdBy]} /></div>
          <div className="col-md-6"><Field label="Location" value={taskDetails?.location || "Not specified"} /></div>
        </div>
      </section>

      <section className="mb-4">
        <h2 className="text-muted text-uppercase fw-bold mb-3 border-bottom pb-1" style={{ fontSize: '11px', letterSpacing: '0.05rem' }}>Schedule & Progress</h2>
        <div className="row g-4">
          <div className="col-md-6"><Field label="Start Date" value={<UserDate date={taskDetails?.startDate} />} /></div>
          <div className="col-md-6"><Field label="End Date" value={<UserDate date={taskDetails?.endDate} />} /></div>

          <div className="col-md-6">
            <div className="d-flex align-items-center">
              <span className="field-label">Progress</span>
              <div className="flex-grow-1 me-3">
                <div className="progress" style={{ height: '8px' }}>
                  <div className="progress-bar bg-success" role="progressbar" style={{ width: `${taskDetails?.workProgress}%` }}></div>
                </div>
              </div>
              <span className="small fw-bold">{taskDetails?.workProgress}%</span>
            </div>
          </div>

          <div className="col-md-6">
            <div className="d-flex align-items-center">
              <span className="field-label">Hours Tracking</span>
              <div className="d-flex align-items-center gap-1 text-primary small">
                <span>{taskDetails?.spentHours}h / {taskDetails?.totalHours}h</span>
                <Clock size={14} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mb-2">
        <h2 className="text-muted text-uppercase fw-bold mb-3 border-bottom pb-1" style={{ fontSize: '11px', letterSpacing: '0.05rem' }}>Attachments</h2>
        {taskDetails?.attachments && taskDetails?.attachments.length > 0 ? (
          <div className="row g-3">
            {taskDetails?.attachments.map((att) => (
              <div key={att.id} className="col-sm-6 col-lg-4">
                <AttachmentCard attachment={att} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted small border p-5 text-center">No attachments found.</p>
        )}
      </section>

      <section className="mb-5">
        <h2 className="text-muted text-uppercase fw-bold mb-3 border-bottom pb-1" style={{ fontSize: '11px', letterSpacing: '0.05rem' }}>Technical Metadata</h2>
        <div className="row g-4">
          <div className="col-md-6"><Field label="Mission ID" value={missionsObj[taskDetails?.mission]} /></div>
          <div className="col-md-6"><Field label="Project ID" value={projectNameObj[taskDetails?.project]} /></div>
          <div className="col-md-6">
            <div className="d-flex align-items-center">
              <span className="field-label">Priority</span>
              <div className="d-flex align-items-center gap-2 small">
                <span className={`rounded-circle border ${taskDetails?.priority === 'normal' ? 'bg-info-subtle border-info' : 'bg-danger border-danger'}`} style={{ width: '10px', height: '10px' }}></span>
                <span className="text-capitalize">{taskDetails?.priority}</span>
              </div>
            </div>
          </div>
          <div className="col-md-6"><Field label="Company ID" value={taskDetails?.companyID} /></div>
        </div>
      </section>
    </div>
  );
};

const Field = ({ label, value, user }) => (
  <div className="d-flex align-items-center">
    <span className="field-label">{label}</span>
    {user ? (
      <div className="d-flex align-items-center gap-2 small">
        <Avatar user={user} size="sm" />
        <span className="text-primary hover-link">{user.name}</span>
      </div>
    ) : (
      <span className="small text-dark text-truncate d-block" style={{ maxWidth: '250px' }} title={value}>{value}</span>
    )}
  </div>
);

const AssignField = ({ label, value, users }) => {
  const { userListObj } = useUserRoleList()
  return (<div className="d-flex align-items-center">
    {console.log(users)}
    <span className="field-label">{label}</span>

    {users?.slice(0, 3)?.map(user => <>{user ? (
      <div className="d-flex align-items-center gap-2 small">
        <Avatar user={userListObj[user]} size="sm" />
        {/* <span className="text-primary hover-link">{userListObj[user].name}</span> */}
      </div>
    ) : (
      <span className="small text-dark text-truncate d-block" style={{ maxWidth: '250px' }} title={value}>{value}</span>
    )} </>)}

    {users?.length > 3 && <span className='avatar'>+ {users.length - 3}</span>}

  </div>)
};

const AttachmentCard = ({ attachment: att }) => {
  const getIcon = () => {
    switch (att?.attachmentType ?? att?.type) {
      case 'image': return <ImageIcon size={16} className="text-primary" />;
      case 'video': return <Video size={16} className="text-danger" />;
      case 'audio': return <Mic size={16} className="text-success" />;
      default: return <FileText size={16} />;
    }
  };

  return (
    <div className="attachment-card">
      <div className="attachment-preview">
        {att?.attachmentType === 'image' && <img src={"/images" + att?.attachmentPath || att.url} alt={att.fileName} />}
        {att?.attachmentType === 'video' && (
          <div className="position-relative w-100 h-100 d-flex align-items-center justify-content-center bg-dark text-white">
           
            <video src={"/images" + att?.attachmentPath || att.url} controls width="400">
              Your browser does not support the video tag.
            </video>
            <div className="position-absolute bottom-0 end-0 p-1 bg-dark bg-opacity-75 text-xxs px-2">VIDEO</div>
          </div>
        )}
        {att?.attachmentType === 'audio' && (
          <div className="w-100 h-100 d-flex align-items-center justify-content-center bg-light-subtle">
            <div className="d-flex align-items-end gap-1 mb-2">
              <audio src={"/images" + att?.attachmentPath || att.url} controls></audio>
              {/* {[12, 24, 18, 30, 15, 20, 10, 25].map((h, i) => (
                <div key={i} className="bg-success rounded-pill" style={{ width: '3px', height: `${h}px` }}></div>
              ))} */}
            </div>
            {/* <Mic size={32} className="text-success position-absolute opacity-25" /> */}
          </div>
        )}
        <div className="attachment-type-icon shadow-sm">
          {getIcon()}
        </div>
      </div>
      <div className="attachment-info">
        <div className="d-flex justify-content-between align-items-start mb-1">
          <h3 className="text-dark fw-bold m-0 text-truncate" style={{ fontSize: '12px' }} title={att.fileName}>
            {att?.fileName}

          </h3>
          <button className="btn btn-link p-0 text-secondary hover-link"><Download size={14} /></button>
        </div>
        <div className="text-muted text-xxs mb-2">
          <UserDate date={att?.attachmentAt} />
          {/* {att.size && `• ${att.size}`} */}
        </div>
        <div className="p-2 bg-light border border-light-subtle rounded fst-italic text-muted" style={{ fontSize: '11px', minHeight: '40px' }}>
          {att?.description}
        </div>
      </div>
    </div>
  );
};