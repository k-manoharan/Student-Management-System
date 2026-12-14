import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '../../components/common';
import StudentForm from '../../components/forms/StudentForm';
import { createStudent } from '../../services/studentService';

export default function Registration() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (data) => {
    setSubmitting(true);
    try {
      const res = await createStudent(data);
      toast.success(`Student registered (${res.data?.student_id || 'Success'})`);
      navigate('/students');
    } catch (err) {
      const message =
        err.response?.data?.errors?.[0]?.message ||
        err.response?.data?.message ||
        'Failed to register student.';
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
            onClick={() => navigate('/students')}
            style={{ marginBottom: '0.5rem', paddingLeft: 0 }}
          >
            <ArrowLeft size={15} />
            <span>Back to Students</span>
          </Button>
          <h1 className="page-title">Register Student</h1>
          <p className="page-subtitle">
            Create a new student profile and assign academic details.
          </p>
        </div>
      </div>

      <StudentForm
        submitLabel="Register Student"
        submitting={submitting}
        onSubmit={handleCreate}
        onCancel={() => navigate('/students')}
      />
    </div>
  );
}
