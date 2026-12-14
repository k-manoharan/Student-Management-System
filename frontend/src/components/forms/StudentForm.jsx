import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Card, Input, Select, Textarea, Button } from '../common';

const GENDER_OPTIONS = [
  { value: 'Female', label: 'Female' },
  { value: 'Male', label: 'Male' },
  { value: 'Non-binary', label: 'Non-binary' },
  { value: 'Prefer not to say', label: 'Prefer not to say' },
];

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

export default function StudentForm({
  defaultValues = {},
  submitLabel = 'Register Student',
  submitting = false,
  onSubmit,
  onCancel,
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues,
  });

  useEffect(() => {
    if (defaultValues && Object.keys(defaultValues).length > 0) {
      reset(defaultValues);
    }
  }, [defaultValues, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <Card>
          <div className="card-header">
            <div>
              <h2 className="section-heading">Personal Information</h2>
              <p className="page-subtitle">Basic identity and demographic details.</p>
            </div>
          </div>
          <div className="form-grid">
            <Input
              label="Full Name"
              required
              placeholder="e.g. Aisha Sharma"
              error={errors.full_name?.message}
              {...register('full_name', {
                required: 'Full name is required',
                minLength: { value: 2, message: 'Full name must be at least 2 characters' },
              })}
            />
            <Select
              label="Gender"
              required
              options={GENDER_OPTIONS}
              error={errors.gender?.message}
              {...register('gender', { required: 'Please select a gender' })}
            />
            <Input
              label="Date of Birth"
              type="date"
              required
              error={errors.date_of_birth?.message}
              {...register('date_of_birth', {
                required: 'Date of birth is required',
                validate: (value) => {
                  const dob = new Date(value);
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  return dob < today || 'Date of birth must be in the past';
                },
              })}
            />
          </div>
        </Card>

        <Card>
          <div className="card-header">
            <div>
              <h2 className="section-heading">Contact Information</h2>
              <p className="page-subtitle">Primary communication channels and address.</p>
            </div>
          </div>
          <div className="form-grid">
            <Input
              label="Email Address"
              type="email"
              required
              placeholder="student@university.edu"
              error={errors.email?.message}
              {...register('email', {
                required: 'Email address is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email address',
                },
              })}
            />
            <Input
              label="Phone Number"
              type="tel"
              required
              placeholder="+91 98765 43210"
              error={errors.phone?.message}
              {...register('phone', {
                required: 'Phone number is required',
                pattern: {
                  value: /^[+]?[\d\s\-()]{7,20}$/,
                  message: 'Enter a valid phone number',
                },
              })}
            />
            <div className="form-col-full">
              <Textarea
                label="Address"
                required
                rows={3}
                placeholder="Street address, city, state, postal code"
                error={errors.address?.message}
                {...register('address', {
                  required: 'Address is required',
                  minLength: { value: 5, message: 'Address must be at least 5 characters' },
                })}
              />
            </div>
          </div>
        </Card>

        <Card>
          <div className="card-header">
            <div>
              <h2 className="section-heading">Academic Information</h2>
              <p className="page-subtitle">Program enrollment and departmental placement.</p>
            </div>
          </div>
          <div className="form-grid">
            <Select
              label="Department"
              required
              options={DEPARTMENT_OPTIONS}
              error={errors.department?.message}
              {...register('department', { required: 'Department is required' })}
            />
            <Input
              label="Course"
              required
              placeholder="e.g. B.Tech Computer Science"
              error={errors.course?.message}
              {...register('course', { required: 'Course is required' })}
            />
            <Select
              label="Year of Study"
              required
              options={YEAR_OPTIONS}
              error={errors.year_of_study?.message}
              {...register('year_of_study', { required: 'Year of study is required' })}
            />
          </div>
        </Card>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          {onCancel && (
            <Button variant="secondary" onClick={onCancel} disabled={submitting}>
              Cancel
            </Button>
          )}
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Saving...' : submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
