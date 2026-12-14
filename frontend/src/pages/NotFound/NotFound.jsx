import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Card, Button } from '../../components/common';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div style={{ maxWidth: '520px', margin: '4rem auto' }}>
      <Card style={{ textAlign: 'center', padding: '3rem 2rem' }}>
        <div className="stat-value" style={{ color: 'var(--accent-primary)' }}>404</div>
        <h1 className="section-heading" style={{ marginTop: '0.75rem' }}>
          Page not found
        </h1>
        <p className="page-subtitle" style={{ marginTop: '0.5rem' }}>
          The page you are looking for does not exist or has been moved.
        </p>
        <div style={{ marginTop: '1.5rem' }}>
          <Button variant="primary" onClick={() => navigate('/')}>
            <ArrowLeft size={16} />
            <span>Return to Overview</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
