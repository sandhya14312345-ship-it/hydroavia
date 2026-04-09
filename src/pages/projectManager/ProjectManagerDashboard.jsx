
import { useState } from 'react';
import {

    ChevronDown,
    Calendar,
    MoreVertical,
    AlertTriangle,
    Zap,
    ChevronRight,
    Package,
    Building2
} from 'lucide-react';

const RiskLevel = {
    LOW: 'Low Risk',
    MEDIUM: 'Medium Risk',
    HIGH: 'High Risk'
};
import "./projectmanagerstyle.css"


const StatCard = ({ label, value, subtext, highlight, variant }) => {
    const customClass = variant === 'risk' ? 'ha-risk-variant' : variant === 'cost' ? 'ha-cost-variant' : '';

    return (
        <div className={`ha-card ha-stat-card  ${customClass}`}>
            <div className="d-flex justify-content-between align-items-start">
                <h3 className="small fw-medium text-secondary mb-0">{label}</h3>
                {highlight && (
                    <div className={`px-2 py-1 rounded-2 small fw-bold ${variant === 'risk' ? 'bg-warning-subtle text-warning' : 'bg-light text-secondary'}`} style={{ fontSize: '0.7rem' }}>
                        {highlight}
                    </div>
                )}
            </div>
            <div>
                <div className="d-flex align-items-center gap-2">
                    <span className="h3 fw-bold text-dark mb-0">{value}</span>
                    {variant === 'risk' && <div className="ha-indicator bg-warning" />}
                </div>
                {subtext && <p className="small text-secondary mt-1 mb-0" style={{ fontSize: '0.7rem' }}>{subtext}</p>}
            </div>
        </div>
    );
};

const BuildingPortfolioTable = ({ buildings }) => (
    <div className="ha-table-container card border-0">
        <div className="p-4 border-bottom d-flex justify-content-between align-items-center">
            <h2 className="h5 fw-bold mb-0 text-dark">Building Portfolio</h2>
            <button className="btn btn-link text-secondary p-0">
                <MoreVertical size={20} />
            </button>
        </div>
        <div className="table-responsive">
            <table className="table table-hover ha-table mb-0">
                <thead className="ha-table-header">
                    <tr>
                        <th>Building</th>
                        <th>Floors</th>
                        <th>Critical Issues</th>
                        <th>Rank</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {buildings.map((b) => (
                        <tr key={b.id}>
                            <td className="fw-medium text-dark">{b.name}</td>
                            <td className="text-secondary">{b.floors}</td>
                            <td>
                                <div className="d-flex align-items-center gap-2">
                                    <AlertTriangle size={16} className={b.criticalIssues > 5 ? 'text-danger' : 'text-secondary-subtle'} />
                                    <span className="fw-medium text-dark">{b.criticalIssues}</span>
                                </div>
                            </td>
                            <td>
                                <span className={`ha-badge ${b.risk === RiskLevel.HIGH ? 'ha-badge-red' :
                                    b.risk === RiskLevel.MEDIUM ? 'ha-badge-amber' :
                                        'ha-badge-emerald'
                                    }`}>
                                    <div className={`ha-indicator ${b.risk === RiskLevel.HIGH ? 'bg-danger' :
                                        b.risk === RiskLevel.MEDIUM ? 'bg-warning' :
                                            'bg-success'
                                        }`} />
                                    {b.risk}
                                </span>
                            </td>
                            <td className="text-end">
                                <button className="btn btn-light btn-sm rounded-3">
                                    <ChevronRight size={18} />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        <div className="p-3  d-flex align-items-center gap-4 small fw-medium text-secondary" style={{ fontSize: '0.7rem' }}>
            <span className="d-flex align-items-center gap-1"><Zap size={12} /> Mission 46</span>
            <span className="d-flex align-items-center gap-1"><Zap size={12} /> Mission 98</span>
            <span className="d-flex align-items-center gap-1"><Package size={12} /> HA-07</span>
            <div className="ms-auto d-flex align-items-center gap-1">
                <Calendar size={12} /> May <ChevronDown size={10} />
            </div>
        </div>
    </div>
);



const TrendItem = ({ label, value, subtext, trend, isRisk }) => (
    <div className="py-3">
        <div className="d-flex justify-content-between align-items-start mb-1">
            <h4 className="small fw-medium text-secondary mb-0">{label}</h4>
            {trend && <span className={`small fw-bold ${trend.startsWith('+') ? 'text-success' : 'text-secondary'}`}>{trend}</span>}
        </div>
        <div className="d-flex align-items-baseline gap-2">
            <span className="h6 fw-bold text-dark mb-0">{value}</span>
            {subtext && <span className="text-secondary" style={{ fontSize: '0.65rem' }}>{subtext}</span>}
        </div>
        {isRisk && (
            <div className="mt-2" style={{ height: '6px', background: 'var(--ha-slate-100)', borderRadius: '10px' }}>
                <div style={{ height: '100%', width: '12%', background: 'var(--ha-emerald-500)', borderRadius: '10px' }} />
            </div>
        )}
    </div>
);

const AlertsList = ({ alerts }) => (
    <div className="ha-table-container mt-4 card shadow-sm border-0">
        <div className="p-4 d-flex justify-content-between align-items-center">
            <h2 className="h5 fw-bold mb-0 text-dark">Alerts</h2>
            <ChevronRight size={20} className="text-secondary" />
        </div>
        <div className="px-4 pb-2">
            {alerts.map((alert) => (
                <div key={alert.id} className="d-flex gap-3 p-3 rounded-3 hover-bg-light transition-all border border-transparent cursor-pointer mb-2">
                    <div className={`mt-2 ha-indicator shrink-0 ${alert.severity === 'high' ? 'bg-danger' :
                        alert.severity === 'medium' ? 'bg-warning' : 'bg-success'
                        }`} />
                    <div className="flex-grow-1">
                        <div className="d-flex justify-content-between align-items-start">
                            <h4 className="small fw-bold text-dark mb-0">{alert.title}</h4>
                            <span className="text-secondary fw-bold" style={{ fontSize: '0.65rem' }}>{alert.date}</span>
                        </div>
                        {alert.description && <p className="small text-secondary mt-1 mb-2 lh-sm" style={{ fontSize: '0.75rem' }}>{alert.description}</p>}
                        <div className="d-flex align-items-center gap-2 text-secondary fw-bold text-uppercase" style={{ fontSize: '0.65rem', letterSpacing: '0.02em' }}>
                            <Building2 size={12} />
                            {alert.building}
                        </div>
                    </div>
                </div>
            ))}
        </div>
        <div className="p-4 pt-0">
            <button className="ha-btn-primary w-100 d-flex align-items-center justify-content-center gap-2">
                <span>Start Task</span>
                <ChevronRight size={16} />
            </button>
        </div>
    </div>
);

const BuildingDetailSection = () => (
    <div className="ha-table-container mt-4 d-flex flex-column shadow-sm flex-md-row card border-0">
        <div className="p-4" style={{ flex: 1 }}>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="h6 fw-bold mb-0 text-dark">Building Portfolio</h2>
                <ChevronRight size={18} className="text-secondary" />
            </div>
            <div className="d-grid gap-2">
                {[
                    { name: 'Building A', detail: '25 Floors', active: false },
                    { name: 'Building B', detail: '31 Floors', status: 'Medium Risk', active: true },
                    { name: 'Building C', detail: 'High Risk', active: false },
                    { name: 'Building F', detail: 'High Risk', active: false },
                    { name: 'Building F', detail: '10 Floors', active: false },
                    { name: 'Mission F', detail: '19 Floors', active: false },
                ].map((item, i) => (
                    <div key={i} className={`d-flex align-items-center justify-content-between p-2 px-3 rounded-3 border ${item.active ? 'bg-primary-subtle border-primary-subtle' : 'bg-white border-light'} cursor-pointer`}>
                        <span className="small fw-bold text-dark">{item.name}</span>
                        <div className="d-flex align-items-center gap-2">
                            <span className="fw-bold" style={{ fontSize: '0.65rem', color: item.status ? 'var(--ha-amber-500)' : 'var(--ha-slate-400)' }}>{item.detail}</span>
                            {item.status && <div className="ha-indicator bg-warning" />}
                        </div>
                    </div>
                ))}
            </div>
        </div>

        <div className="bg-light bg-opacity-50 p-4 d-flex flex-column" style={{ flex: 2 }}>
            <div className="row g-3 mb-3">
                <div className="col-8">
                    <div className="bg-white p-2 rounded-4 border position-relative overflow-hidden h-100">
                        <img
                            src="/images/Construction.jpeg"
                            alt="Site Inspection"
                            className="img-fluid rounded-3 w-100 h-100 object-fit-cover shadow-sm"
                            style={{ minHeight: '180px' }}
                        />
                        <div className="position-absolute top-0 start-0 m-3 bg-dark bg-opacity-50 text-white px-3 py-1 rounded-pill small fw-bold text-uppercase" style={{ fontSize: '0.6rem', backdropFilter: 'blur(4px)' }}>
                            Live Inspection
                        </div>
                    </div>
                </div>
                <div className="col-4">
                    <div className="bg-white p-3 rounded-4 border h-100">
                        <h3 className="small fw-bold text-dark mb-3">Floor 25</h3>
                        <div className="d-grid gap-3">
                            {[
                                { label: 'Critical', color: 'bg-danger' },
                                { label: 'Issue', color: 'bg-warning' },
                                { label: 'Pass', color: 'bg-success' },
                                { label: 'Pass', color: 'bg-success' },
                                { label: 'Pass', color: 'bg-success' },
                            ].map((status, idx) => (
                                <div key={idx} className="d-flex align-items-center gap-2">
                                    <div className={`ha-indicator ${status.color}`} />
                                    <span className="fw-medium text-secondary" style={{ fontSize: '0.65rem' }}>{status.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            <div className="mt-auto bg-white p-3 rounded-3 border d-flex align-items-center gap-4 small fw-medium text-secondary shadow-sm" style={{ fontSize: '0.7rem' }}>
                <span className="d-flex align-items-center gap-2"><Zap size={14} className="text-primary" /> Mission 93</span>
                <span className="d-flex align-items-center gap-2"><Package size={14} className="text-primary" /> HA-07</span>
                <div className="ms-auto d-flex align-items-center gap-2 cursor-pointer text-hover-dark">
                    <Calendar size={14} /> May <ChevronDown size={12} />
                </div>
            </div>
        </div>
    </div>
);

// Main App Component
const App = () => {
    const [stats] = useState({
        totalBuildings: 12,
        structuralRisk: RiskLevel.MEDIUM,
        criticalIssuesOpen: 7,
        inspectionCompliance: 94,
        estimatedCost: '₹1,23 Cr'
    });

    const [buildings] = useState([
        { id: '1', name: 'Building A', floors: 31, criticalIssues: 1, risk: RiskLevel.LOW },
        { id: '2', name: 'Building B', floors: 31, criticalIssues: 2, risk: RiskLevel.MEDIUM },
        { id: '3', name: 'Building C', floors: 18, criticalIssues: 4, risk: RiskLevel.HIGH },
        { id: '4', name: 'Building F', floors: 19, criticalIssues: 7, risk: RiskLevel.MEDIUM },
    ]);

    const [alerts] = useState([
        { id: 'a1', title: 'Regulatory Audit Issue', description: 'Bridge A Overstay due... Due soon for fire safety inspection', date: 'TODAY', building: 'Building F', severity: 'high' },
        { id: 'a2', title: 'Crack Beam 7', date: 'TODAY', building: 'Building F', severity: 'high' },
        { id: 'a3', title: 'Fix Pipe Leak', date: 'TODAY', building: 'Building F', severity: 'high' },
        { id: 'a4', title: 'Secure Railing', date: 'LOW', building: 'Building F', severity: 'low' },
    ]);



    return (
        <div className="d-flex min-vh-100 bg-slate-50">

            <div className="flex-grow-1 d-flex flex-column">




                {/* Stats Row */}
                <div className="row  mb-3">
                    <div className="col-12 col-md-4 col-lg card p-3 mx-3 shadow-sm border-0">
                        <StatCard label="Total Buildings" value={stats.totalBuildings} subtext="Under Management" highlight="12 Floors" />
                    </div>
                    <div className="col-12 col-md-4 col-lg card p-3 mx-3 shadow-sm border-0">
                        <StatCard label="Structural Risk" value="Medium" highlight="Medium" variant="risk" />
                    </div>
                    <div className="col-12 col-md-4 col-lg p-3 mx-3 card shadow-sm border-0">
                        <StatCard label="Critical Issues" value={stats.criticalIssuesOpen} highlight="Open" />
                    </div>
                    <div className="col-12 col-md-6 col-lg card p-3 mx-3 shadow-sm border-0">
                        <StatCard label="Inspection Compliance" value={`${stats.inspectionCompliance}%`} />
                    </div>
                    <div className="col-12 col-md-6 col-lg card p-3 mx-3 shadow-sm border-0">
                        <StatCard label="Estimated Cost" value={stats.estimatedCost} subtext="Cost Crore" variant="cost" />
                    </div>
                </div>

                {/* Main Grid Content */}
                <div className="row ">
                    <div className="col-12 col-lg-8 ">
                        <div className='card border-0 shadow-sm p-2'>
                            <BuildingPortfolioTable buildings={buildings} />

                        </div>

                        <div className='card border-0 mt-3'>
                            <BuildingDetailSection />
                        </div>

                    </div>

                    <div className="col-12 col-lg-4">
                        {/* Trends Section */}
                        <div className="ha-table-container card border-0 bg-white shadow-sm">
                            <div className="p-4 border-bottom d-flex justify-content-between align-items-center">
                                <h2 className="h5 fw-bold mb-0 text-dark">Recent Trends</h2>
                                <ChevronRight size={20} className="text-secondary" />
                            </div>
                            <div className="p-3">
                                <TrendItem label="Risk Exposure" value="12%" trend="8.5% goal" isRisk />
                                <div className="border-bottom opacity-50 my-1"></div>
                                <TrendItem label="Compliance" value="+8%" trend="+8%" />
                                <div className="border-bottom opacity-50 my-1"></div>
                                <TrendItem label="Rework Cost" value="₹ 24L" subtext="This month" trend="This month" />
                                <div className="border-bottom opacity-50 my-1"></div>
                                <TrendItem label="Predicted Failure" value="High" />
                            </div>
                        </div>

                        {/* Alerts Section */}
                        <AlertsList alerts={alerts} />
                    </div>
                </div>

            </div>
        </div>
    );
};

export default App;
