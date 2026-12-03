import React from 'react';

const MetricCard = ({ title, value, icon: Icon, color, trend }) => {
  return (
    <div className="glass-card metric-card glass-card-interactive">
      <div className="metric-icon-wrapper" style={{ background: color || 'var(--accent-gradient)' }}>
        {Icon && <Icon size={26} />}
      </div>
      <div className="metric-info">
        <h4>{title}</h4>
        <div className="metric-value">{value}</div>
        {trend && (
          <span style={{ fontSize: '0.75rem', color: 'var(--success)', fontWeight: 600 }}>
            {trend}
          </span>
        )}
      </div>
    </div>
  );
};

export default MetricCard;
