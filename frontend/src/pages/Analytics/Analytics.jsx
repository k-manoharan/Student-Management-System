import { useState, useEffect, useCallback } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { Card, Select, Input, LoadingState, EmptyState, Badge } from '../../components/common';
import api from '../../services/api';

const DEPARTMENT_OPTIONS = [
  { value: 'Computer Science', label: 'Computer Science' },
  { value: 'Electronics', label: 'Electronics' },
  { value: 'Mechanical', label: 'Mechanical' },
  { value: 'Civil', label: 'Civil' },
  { value: 'Information Technology', label: 'Information Technology' },
];

const YEAR_OPTIONS = [
  { value: '1', label: '1st Year' },
  { value: '2', label: '2nd Year' },
  { value: '3', label: '3rd Year' },
  { value: '4', label: '4th Year' },
];

const COLORS = ['#E11D35', '#F0445A', '#10B981', '#F59E0B'];

export default function Analytics() {
  const [department, setDepartment] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    overview: {},
    trends: [],
    departments: [],
    genders: [],
    years: [],
    recent: [],
  });

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    const params = {
      ...(department && { department }),
      ...(yearOfStudy && { yearOfStudy }),
      ...(startDate && { startDate }),
      ...(endDate && { endDate }),
    };
    try {
      const [ov, tr, dp, gn, yr, rc] = await Promise.all([
        api.get('/analytics/overview', { params }),
        api.get('/analytics/enrollment-trends', { params }),
        api.get('/analytics/department-distribution', { params }),
        api.get('/analytics/gender-distribution', { params }),
        api.get('/analytics/year-distribution', { params }),
        api.get('/analytics/recent-activity', { params }),
      ]);
      setData({
        overview: ov.data?.data || {},
        trends: tr.data?.data || [],
        departments: dp.data?.data || [],
        genders: gn.data?.data || [],
        years: yr.data?.data || [],
        recent: rc.data?.data || [],
      });
    } catch {
      // Handled by empty states
    } finally {
      setLoading(false);
    }
  }, [department, yearOfStudy, startDate, endDate]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const ov = data.overview;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Insights &amp; Analytics</h1>
          <p className="page-subtitle">
            Real-time SQL-aggregated enrollment metrics and demographic trends.
          </p>
        </div>
      </div>

      <Card style={{ marginBottom: '1.5rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1rem',
          }}
        >
          <Select
            label="Department"
            placeholder="All Departments"
            options={DEPARTMENT_OPTIONS}
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          />
          <Select
            label="Academic Year"
            placeholder="All Years"
            options={YEAR_OPTIONS}
            value={yearOfStudy}
            onChange={(e) => setYearOfStudy(e.target.value)}
          />
          <Input
            label="From Date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <Input
            label="To Date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </Card>

      {loading ? (
        <Card>
          <LoadingState message="Calculating analytics..." />
        </Card>
      ) : (
        <div className="bento-grid">
          <Card variant="dark" className="bento-col-4">
            <span className="card-title" style={{ color: 'var(--text-dark-muted)' }}>
              Total Students
            </span>
            <div className="stat-value" style={{ marginTop: '0.5rem' }}>
              {ov.totalStudents ?? 0}
            </div>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-dark-muted)', marginTop: '0.5rem' }}>
              {ov.newThisMonth ?? 0} this month · {ov.newThisYear ?? 0} this year
            </p>
          </Card>

          <Card className="bento-col-4">
            <span className="card-title">Top Department</span>
            <div style={{ fontSize: '1.375rem', fontWeight: 700, marginTop: '0.5rem' }}>
              {ov.topDepartment || '—'}
            </div>
            <p className="page-subtitle" style={{ marginTop: '0.5rem' }}>
              {ov.topDepartmentCount ?? 0} enrolled students
            </p>
          </Card>

          <Card className="bento-col-4">
            <span className="card-title">Avg. Profile Completion</span>
            <div className="stat-value" style={{ marginTop: '0.5rem', color: 'var(--success)' }}>
              {ov.averageProfileCompletion ?? 0}%
            </div>
            <p className="page-subtitle" style={{ marginTop: '0.5rem' }}>
              Last registration:{' '}
              {ov.mostRecentRegistration
                ? new Date(ov.mostRecentRegistration).toLocaleDateString()
                : '—'}
            </p>
          </Card>

          <Card className="bento-col-7">
            <div className="card-header">
              <h3 className="card-title">Monthly Enrollment Trend</h3>
            </div>
            <div style={{ height: 240 }}>
              {data.trends.length === 0 ? (
                <EmptyState title="No trend data" description="No registrations match the selected filters." />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="month" stroke="#777873" fontSize={12} />
                    <YAxis stroke="#777873" fontSize={12} allowDecimals={false} />
                    <Tooltip />
                    <Area type="monotone" dataKey="count" stroke="#7772D8" fill="rgba(119,114,216,0.2)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>

          <Card className="bento-col-5">
            <div className="card-header">
              <h3 className="card-title">Gender Distribution</h3>
            </div>
            <div style={{ height: 240 }}>
              {data.genders.length === 0 ? (
                <EmptyState title="No gender data" description="No records match the selected filters." />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.genders} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80}>
                      {data.genders.map((entry, idx) => (
                        <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>

          <Card className="bento-col-6">
            <div className="card-header">
              <h3 className="card-title">Department Distribution</h3>
            </div>
            <div style={{ height: 240 }}>
              {data.departments.length === 0 ? (
                <EmptyState title="No department data" description="No records available." />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.departments} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#777873" fontSize={11} />
                    <YAxis stroke="#777873" fontSize={12} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#7772D8" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>

          <Card className="bento-col-6">
            <div className="card-header">
              <h3 className="card-title">Year of Study Distribution</h3>
            </div>
            <div style={{ height: 240 }}>
              {data.years.length === 0 ? (
                <EmptyState title="No year data" description="No records available." />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.years} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#777873" fontSize={12} />
                    <YAxis stroke="#777873" fontSize={12} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#43866B" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>

          <Card className="bento-col-12">
            <div className="card-header">
              <h3 className="card-title">Recent Registration Activity</h3>
            </div>
            {data.recent.length === 0 ? (
              <EmptyState title="No recent activity" description="No student registrations found." />
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {data.recent.map((s) => (
                  <div
                    key={s.id}
                    style={{
                      padding: '0.75rem 1rem',
                      border: '1px solid var(--border-color)',
                      borderRadius: '10px',
                      minWidth: '220px',
                    }}
                  >
                    <div style={{ fontWeight: 600 }}>{s.full_name}</div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                      {s.department} · {s.course}
                    </div>
                    <Badge variant="accent" className="" style={{ marginTop: '0.5rem' }}>
                      {s.student_id}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
