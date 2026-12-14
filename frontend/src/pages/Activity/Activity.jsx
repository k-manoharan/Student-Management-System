import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Card,
  Select,
  Input,
  SearchBar,
  Badge,
  Button,
  LoadingState,
  EmptyState,
} from '../../components/common';
import api from '../../services/api';

const ACTION_OPTIONS = [
  { value: 'STUDENT_REGISTERED', label: 'Registrations' },
  { value: 'STUDENT_UPDATED', label: 'Updates' },
  { value: 'STUDENT_DELETED', label: 'Deletions' },
  { value: 'DOCUMENT_UPLOADED', label: 'Document Uploads' },
  { value: 'DOCUMENT_DELETED', label: 'Document Deletions' },
  { value: 'STUDENT_ID_GENERATED', label: 'ID Card Generations' },
];

export default function Activity() {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState('');
  const [studentId, setStudentId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/audit-logs', {
        params: {
          ...(action && { action }),
          ...(studentId && { studentId }),
          ...(startDate && { startDate }),
          ...(endDate && { endDate }),
          page,
          limit: 15,
        },
      });
      setLogs(res.data?.data || []);
      if (res.data?.pagination) setPagination(res.data.pagination);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [action, studentId, startDate, endDate, page]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <h1 className="page-title">Activity &amp; Audit History</h1>
            <Badge variant="neutral">{pagination.total} events</Badge>
          </div>
          <p className="page-subtitle">
            Persistent chronological audit trail of student and document operations.
          </p>
        </div>
      </div>

      <Card>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: '0.875rem',
            marginBottom: '1.5rem',
          }}
        >
          <SearchBar
            value={studentId}
            onChange={(e) => {
              setStudentId(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by student ID..."
          />
          <Select
            placeholder="All Activities"
            options={ACTION_OPTIONS}
            value={action}
            onChange={(e) => {
              setAction(e.target.value);
              setPage(1);
            }}
          />
          <Input
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPage(1);
            }}
          />
          <Input
            type="date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPage(1);
            }}
          />
        </div>

        {loading ? (
          <LoadingState message="Loading audit history..." />
        ) : logs.length === 0 ? (
          <EmptyState title="No audit logs found" description="Recorded student operations will appear here." />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {logs.map((log) => (
              <div
                key={log.id}
                style={{
                  padding: '0.875rem 1rem',
                  border: '1px solid var(--border-color)',
                  borderRadius: '10px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <Badge variant="accent">{log.action}</Badge>
                    {log.student_identifier && (
                      <Badge variant="neutral">{log.student_identifier}</Badge>
                    )}
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      by {log.performed_by}
                    </span>
                  </div>
                  <div style={{ fontWeight: 500, marginTop: '0.35rem', fontSize: '0.9375rem' }}>
                    {log.description}
                  </div>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  {new Date(log.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: '1.5rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--border-color)',
          }}
        >
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={15} />
              <span>Previous</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              <span>Next</span>
              <ChevronRight size={15} />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
