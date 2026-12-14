import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Eye, Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  Card,
  Button,
  SearchBar,
  Select,
  Badge,
  Avatar,
  EmptyState,
  LoadingState,
  ConfirmDialog,
} from '../../components/common';
import { useStudents } from '../../hooks/useStudents';
import { deleteStudent } from '../../services/studentService';

const DEPARTMENT_OPTIONS = [
  { value: 'Computer Science', label: 'Computer Science' },
  { value: 'Electronics', label: 'Electronics' },
  { value: 'Mechanical', label: 'Mechanical' },
  { value: 'Civil', label: 'Civil' },
  { value: 'Information Technology', label: 'Information Technology' },
];

const GENDER_OPTIONS = [
  { value: 'Female', label: 'Female' },
  { value: 'Male', label: 'Male' },
  { value: 'Non-binary', label: 'Non-binary' },
  { value: 'Prefer not to say', label: 'Prefer not to say' },
];

const SORT_OPTIONS = [
  { value: 'created_at:DESC', label: 'Newest First' },
  { value: 'created_at:ASC', label: 'Oldest First' },
  { value: 'full_name:ASC', label: 'Name (A–Z)' },
  { value: 'full_name:DESC', label: 'Name (Z–A)' },
  { value: 'department:ASC', label: 'Department (A–Z)' },
];

export default function Students() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [gender, setGender] = useState('');
  const [sort, setSort] = useState('created_at:DESC');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { students, pagination, loading, error, setParams, refetch } = useStudents({
    page: 1,
    limit: 10,
    sortBy: 'created_at',
    sortOrder: 'DESC',
  });

  useEffect(() => {
    const [sortBy, sortOrder] = sort.split(':');
    const timer = setTimeout(() => {
      setParams({
        search: search.trim(),
        department,
        gender,
        sortBy,
        sortOrder,
        page,
        limit: 10,
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [search, department, gender, sort, page, setParams]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteStudent(deleteTarget.id);
      toast.success(`Removed ${deleteTarget.full_name}`);
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete student.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <h1 className="page-title">Students</h1>
            <Badge variant="neutral">{pagination.total} total</Badge>
          </div>
          <p className="page-subtitle">
            Browse, filter, and manage enrolled student records.
          </p>
        </div>

        <Button variant="primary" onClick={() => navigate('/register')}>
          <UserPlus size={16} />
          <span>Register Student</span>
        </Button>
      </div>

      <Card>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(200px, 2fr) repeat(3, minmax(140px, 1fr))',
            gap: '0.875rem',
            marginBottom: '1.5rem',
          }}
        >
          <SearchBar
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, email, or student ID..."
            aria-label="Search students"
          />
          <Select
            aria-label="Filter by department"
            placeholder="All Departments"
            options={DEPARTMENT_OPTIONS}
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(1);
            }}
          />
          <Select
            aria-label="Filter by gender"
            placeholder="All Genders"
            options={GENDER_OPTIONS}
            value={gender}
            onChange={(e) => {
              setGender(e.target.value);
              setPage(1);
            }}
          />
          <Select
            aria-label="Sort students"
            placeholder="Sort by"
            options={SORT_OPTIONS}
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
          />
        </div>

        {loading ? (
          <LoadingState message="Loading students..." />
        ) : error ? (
          <EmptyState
            title="Unable to load students"
            description={error}
            action={
              <Button variant="secondary" size="sm" onClick={() => refetch()}>
                Retry
              </Button>
            }
          />
        ) : students.length === 0 ? (
          <EmptyState
            title="No students found"
            description="Try adjusting your search or filters, or register a new student."
            action={
              <Button variant="primary" size="sm" onClick={() => navigate('/register')}>
                Register Student
              </Button>
            }
          />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Student ID</th>
                  <th>Department</th>
                  <th>Course &amp; Year</th>
                  <th>Gender</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Avatar name={student.full_name} />
                        <div>
                          <div style={{ fontWeight: 600 }}>{student.full_name}</div>
                          <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                            {student.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Badge variant="accent">{student.student_id}</Badge>
                    </td>
                    <td>{student.department}</td>
                    <td>
                      {student.course} · Year {student.year_of_study}
                    </td>
                    <td>{student.gender}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.25rem' }}>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`View ${student.full_name}`}
                          onClick={() => navigate(`/students/${student.id}`)}
                        >
                          <Eye size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${student.full_name}`}
                          onClick={() => navigate(`/students/${student.id}/edit`)}
                        >
                          <Pencil size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${student.full_name}`}
                          onClick={() => setDeleteTarget(student)}
                        >
                          <Trash2 size={16} color="var(--danger)" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Student Record"
        description={`Are you sure you want to remove ${deleteTarget?.full_name || 'this student'}? This action cannot be undone.`}
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
