import { useState, useEffect, useCallback } from 'react';
import { getStudents } from '../services/studentService';

export function useStudents(initialParams = {}) {
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [params, setParams] = useState(initialParams);

  const fetchStudents = useCallback(async (overrideParams) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getStudents(overrideParams || params);
      setStudents(res.data || []);
      if (res.pagination) {
        setPagination(res.pagination);
      }
    } catch (err) {
      const message =
        err.response?.data?.message || 'Unable to load students. Please check your server connection.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchStudents(params);
  }, [fetchStudents, params]);

  return {
    students,
    pagination,
    loading,
    error,
    params,
    setParams,
    refetch: fetchStudents,
  };
}
