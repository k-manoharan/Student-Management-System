import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'Records will appear here once available.',
  action,
}) {
  return (
    <div className="state-container">
      <div className="state-icon">
        <Icon size={20} />
      </div>
      <h4 className="card-title">{title}</h4>
      <p className="page-subtitle" style={{ maxWidth: '360px' }}>
        {description}
      </p>
      {action && <div style={{ marginTop: '0.5rem' }}>{action}</div>}
    </div>
  );
}
