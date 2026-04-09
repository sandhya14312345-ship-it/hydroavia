const StatCard = ({ title, value, detail = '', badge = null, color = 'white' }) => {
    const getStyle = () => {
        if (color === 'green-gradient') {
            return { background: 'linear-gradient(135deg, #dcfce7, #f0fdf4)', border: '1px solid #bbf7d0' };
        }
        if (color === 'orange') {
            return { background: '#ffffff', border: '1px solid #e2e8f0' };
        }
        return { background: '#ffffff', border: '1px solid #e2e8f0' };
    };

    const valColor = color === 'orange' ? '#a16207' : '#1e293b';

    return (
        <div className="card p-3 shadow-sm h-100"
        //  style={getStyle()}
        >
            <div className="stat-card">
                <div>
                    <div className="d-flex justify-content-between align-items-start mb-1">
                        <div className="h3 fw-bold mb-0" style={{ color: valColor }}>{value}</div>
                        {badge && <span className="text-warning">{badge}</span>}
                    </div>
                    <div className="text-secondary fw-medium" style={{ fontSize: '0.75rem', lineHeight: '1.2' }}>{title}</div>
                </div>
                {detail && (
                    <div className="mt-2 d-flex align-items-center gap-1">
                        <span className="p-1 rounded-circle" style={{ backgroundColor: color === 'orange' ? '#a16207' : '#94a3b8' }}></span>
                        <span className="text-secondary" style={{ fontSize: '0.7rem' }}>{detail}</span>
                    </div>
                )}
            </div>
        </div>
    );
};


export default StatCard