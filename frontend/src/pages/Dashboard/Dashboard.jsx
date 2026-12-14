import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  UserCheck,
  UserPlus,
  ArrowRight,
  BarChart3,
  PieChart as PieChartIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Card, Button, Badge, Avatar, EmptyState, LoadingState } from '../../components/common';
import { useStudents } from '../../hooks/useStudents';

const CHART_COLORS = ['#E11D35', '#F0445A', '#10B981', '#F59E0B'];

export default function Dashboard() {
  const navigate = useNavigate();
  const { students, pagination, loading } = useStudents({
    page: 1,
    limit: 1000,
    sortBy: 'created_at',
    sortOrder: 'DESC',
  });

  const stats = useMemo(() => {
    const now = Date.now();
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

    const deptCounts = {};
    const genderCounts = {};
    let recentCount = 0;

    students.forEach((s) => {
      deptCounts[s.department] = (deptCounts[s.department] || 0) + 1;
      genderCounts[s.gender] = (genderCounts[s.gender] || 0) + 1;
      if (s.created_at && now - new Date(s.created_at).getTime() <= sevenDaysMs) {
        recentCount += 1;
      }
    });

    const departmentData = Object.entries(deptCounts).map(([name, count]) => ({
      name,
      count,
    }));

    const genderData = Object.entries(genderCounts).map(([name, value]) => ({
      name,
      value,
    }));

    return {
      total: pagination.total || students.length,
      recentCount,
      departmentData,
      genderData,
      recentStudents: students.slice(0, 5),
    };
  }, [students, pagination.total]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Overview</h1>
          <p className="page-subtitle">
            Academic enrollment summary and institutional metrics.
          </p>
        </div>
      </div>

      <div className="bento-grid">
        <Card variant="dark" className="bento-col-8">
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', gap: '1.5rem' }}>
            <div>
              <Badge variant="accent">AcademicEnroll Workspace</Badge>
              <h2
                style={{
                  fontSize: '1.625rem',
                  fontWeight: 700,
                  marginTop: '0.75rem',
                  color: 'var(--text-dark-surface)',
                }}
              >
                Welcome to <span className="editorial-italic">AcademicEnroll</span> Student Administration
              </h2>
              <p style={{ color: 'var(--text-dark-muted)', fontSize: '0.9375rem', marginTop: '0.5rem', maxWidth: '540px' }}>
                Manage student registrations, academic profiles, and departmental records from a unified interface.
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <Button variant="primary" onClick={() => navigate('/register')}>
                <UserPlus size={16} />
                <span>Register Student</span>
              </Button>
              <Button
                variant="secondary"
                onClick={() => navigate('/students')}
                style={{ backgroundColor: 'var(--surface-dark-elevated)', color: 'var(--text-dark-surface)', borderColor: 'var(--border-dark)' }}
              >
                <span>Manage Students</span>
                <ArrowRight size={16} />
              </Button>
            </div>
          </div>
        </Card>

        <Card variant="dark" className="bento-col-4">
          <div className="card-header">
            <span className="card-title" style={{ color: 'var(--text-dark-muted)' }}>Total Students</span>
            <Users size={18} color="var(--accent-secondary)" />
          </div>
          <div className="stat-value" style={{ color: 'var(--text-dark-surface)' }}>
            {loading ? '—' : stats.total}
          </div>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-dark-muted)', marginTop: '0.75rem' }}>
            Enrolled across all departments
          </p>
        </Card>

        <Card className="bento-col-6">
          <div className="card-header">
            <span className="card-title">Departments Active</span>
            <UserCheck size={18} color="var(--success)" />
          </div>
          <div className="stat-value">{loading ? '—' : stats.departmentData.length}</div>
          <p className="page-subtitle" style={{ marginTop: '0.5rem' }}>
            Academic departments with enrolled students
          </p>
        </Card>

        <Card className="bento-col-6">
          <div className="card-header">
            <span className="card-title">Recently Registered</span>
            <UserPlus size={18} color="var(--accent-primary)" />
          </div>
          <div className="stat-value">{loading ? '—' : stats.recentCount}</div>
          <p className="page-subtitle" style={{ marginTop: '0.5rem' }}>
            New enrollments in the last 7 days
          </p>
        </Card>

        <Card className="bento-col-7">
          <div className="card-header">
            <div>
              <h3 className="card-title">Department Distribution</h3>
              <p className="page-subtitle">Student count by academic department</p>
            </div>
            <BarChart3 size={18} color="var(--text-secondary)" />
          </div>
          <div style={{ width: '100%', height: 240 }}>
            {stats.departmentData.length === 0 ? (
              <EmptyState title="No department data" description="Register students to view departmental distribution." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.departmentData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#777873" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#777873" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#E11D35" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="bento-col-5">
          <div className="card-header">
            <div>
              <h3 className="card-title">Gender Distribution</h3>
              <p className="page-subtitle">Demographic breakdown</p>
            </div>
            <PieChartIcon size={18} color="var(--text-secondary)" />
          </div>
          <div style={{ width: '100%', height: 240 }}>
            {stats.genderData.length === 0 ? (
              <EmptyState title="No demographic data" description="Register students to view gender breakdown." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.genderData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {stats.genderData.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="bento-col-12">
          <div className="card-header">
            <div>
              <h3 className="card-title">Recent Student Registrations</h3>
              <p className="page-subtitle">Latest enrolled student profiles</p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => navigate('/students')}>
              View All
            </Button>
          </div>
          {loading ? (
            <LoadingState message="Loading recent registrations..." />
          ) : stats.recentStudents.length === 0 ? (
            <EmptyState
              title="No recent registrations"
              description="Newly registered students will appear here."
              action={
                <Button variant="primary" size="sm" onClick={() => navigate('/register')}>
                  Register First Student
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
                    <th>Course</th>
                    <th style={{ textAlign: 'right' }}>Profile</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentStudents.map((student) => (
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
                      <td>{student.course}</td>
                      <td style={{ textAlign: 'right' }}>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/students/${student.id}`)}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
