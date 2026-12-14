import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button, Card, LoadingState, EmptyState } from '../../components/common';
import StudentForm from '../../components/forms/StudentForm';
import { getStudentById, updateStudent } from '../../services/studentService';

export default function EditStudent() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await getStudentById(id);
        if (active) {
          const s = res.data;
          setStudent({
            ...s,
            year_of_study: String(s.year_of_study),
          });
        }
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

  const handleUpdate = async (data) => {
    setSubmitting(true);
    try {
      await updateStudent(id, data);
      toast.success('Student updated successfully.');
      navigate(`/students/${id}`);
    } catch (err) {
      const message =
        err.response?.data?.errors?.[0]?.message ||
        err.response?.data?.message ||
        'Failed to update student.';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '920px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/students/${id}`)}
            style={{ marginBottom: '0.5rem', paddingLeft: 0 }}
          >
            <ArrowLeft size={15} />
            <span>Back to Profile</span>
          </Button>
          <h1 className="page-title">Edit Student</h1>
          <p className="page-subtitle">
            Update existing student profile and academic information.
          </p>
        </div>
      </div>

      {loading ? (
        <Card>
          <LoadingState message="Loading student details..." />
        </Card>
      ) : !student ? (
        <Card>
          <EmptyState
            title="Student not found"
            description="The requested student record could not be loaded."
            action={
              <Button variant="secondary" onClick={() => navigate('/students')}>
                Back to Students
              </Button>
            }
          />
        </Card>
      ) : (
        <StudentForm
          defaultValues={student}
          submitLabel="Save Changes"
          submitting={submitting}
          onSubmit={handleUpdate}
          onCancel={() => navigate(`/students/${id}`)}
        />
      )}
    </div>
  );
}
