import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = 'Loading...' }) {
  return (
    <div className="state-container">
      <div className="state-icon">
        <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
      </div>
      <p className="page-subtitle">{message}</p>
    </div>
  );
}
