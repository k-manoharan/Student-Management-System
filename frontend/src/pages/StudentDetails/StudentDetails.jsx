import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Mail, Phone, MapPin, Calendar, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  Card,
  Button,
  Badge,
  Avatar,
  ConfirmDialog,
  LoadingState,
  EmptyState,
} from '../../components/common';
import { getStudentById, deleteStudent } from '../../services/studentService';

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: 'var(--radius-sm)',
          backgroundColor: 'var(--surface-secondary)',
          color: 'var(--text-secondary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon size={16} />
      </div>
      <div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
          {label}
        </div>
        <div style={{ fontSize: '0.9375rem', fontWeight: 500, marginTop: '0.125rem' }}>
          {value || '—'}
        </div>
      </div>
    </div>
  );
}

export default function StudentDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await getStudentById(id);
        if (active) setStudent(res.data);
      } catch (err) {
        if (active) {
          toast.error(err.response?.data?.message || 'Unable to load student.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleDelete = async () => {
    try {
      await deleteStudent(id);
      toast.success('Student record deleted.');
      navigate('/students');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete student.');
    }
  };

  if (loading) {
    return (
      <Card>
        <LoadingState message="Loading student profile..." />
      </Card>
    );
  }

  if (!student) {
    return (
      <Card>
        <EmptyState
          title="Student not found"
          description="The requested student record does not exist or could not be loaded."
          action={
            <Button variant="secondary" onClick={() => navigate('/students')}>
              Back to Students
            </Button>
          }
        />
      </Card>
    );
  }

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/students')}
            style={{ marginBottom: '0.5rem', paddingLeft: 0 }}
          >
            <ArrowLeft size={15} />
            <span>Back to Students</span>
          </Button>
          <h1 className="page-title">Student Profile</h1>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button variant="secondary" onClick={() => navigate(`/students/${id}/edit`)}>
            <Pencil size={15} />
            <span>Edit</span>
          </Button>
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>
            <Trash2 size={15} />
            <span>Delete</span>
          </Button>
        </div>
      </div>

      <div className="bento-grid">
        <Card variant="dark" className="bento-col-12">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
            <Avatar name={student.full_name} size="lg" />
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '1.375rem', fontWeight: 700, color: 'var(--text-dark-surface)' }}>
                  {student.full_name}
                </h2>
                <Badge variant="accent">{student.student_id}</Badge>
              </div>
              <p style={{ color: 'var(--text-dark-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                {student.department} · {student.course} (Year {student.year_of_study})
              </p>
            </div>
          </div>
        </Card>

        <Card className="bento-col-6">
          <div className="card-header">
            <h3 className="section-heading">Contact Information</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <InfoRow icon={Mail} label="Email Address" value={student.email} />
            <InfoRow icon={Phone} label="Phone Number" value={student.phone} />
            <InfoRow icon={MapPin} label="Address" value={student.address} />
          </div>
        </Card>

        <Card className="bento-col-6">
          <div className="card-header">
            <h3 className="section-heading">Academic Information</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <InfoRow icon={BookOpen} label="Department" value={student.department} />
            <InfoRow
              icon={BookOpen}
              label="Course & Year"
              value={`${student.course} · Year ${student.year_of_study}`}
            />
            <InfoRow icon={Calendar} label="Date of Birth" value={student.date_of_birth} />
          </div>
        </Card>

        <Card className="bento-col-12">
          <div className="card-header">
            <h3 className="section-heading">Registration Information</h3>
          </div>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Student ID</div>
              <div style={{ fontWeight: 600, marginTop: '0.25rem' }}>{student.student_id}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Gender</div>
              <div style={{ fontWeight: 600, marginTop: '0.25rem' }}>{student.gender}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Registered On</div>
              <div style={{ fontWeight: 600, marginTop: '0.25rem' }}>
                {student.created_at ? new Date(student.created_at).toLocaleDateString() : '—'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Last Updated</div>
              <div style={{ fontWeight: 600, marginTop: '0.25rem' }}>
                {student.updated_at ? new Date(student.updated_at).toLocaleDateString() : '—'}
              </div>
            </div>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete Student Record"
        description={`Are you sure you want to delete ${student.full_name}? This action cannot be undone.`}
        confirmLabel="Delete"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
