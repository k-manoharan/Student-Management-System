const { pool } = require('../config/db');

async function logAction({
  studentId = null,
  studentIdentifier = null,
  action,
  description,
  oldValues = null,
  newValues = null,
  performedBy = 'Administrator',
}) {
  await pool.query(
    `INSERT INTO student_audit_logs
      (student_id, student_identifier, action, description, old_values, new_values, performed_by)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      studentId,
      studentIdentifier,
      action,
      description,
      oldValues ? JSON.stringify(oldValues) : null,
      newValues ? JSON.stringify(newValues) : null,
      performedBy,
    ]
  );
}

async function findAll({
  action = '',
  studentIdentifier = '',
  startDate = '',
  endDate = '',
  page = 1,
  limit = 20,
}) {
  const conditions = [];
  const params = [];

  if (action) {
    conditions.push('action = ?');
    params.push(action);
  }
  if (studentIdentifier) {
    conditions.push('(student_identifier LIKE ? OR description LIKE ?)');
    const like = `%${studentIdentifier}%`;
    params.push(like, like);
  }
  if (startDate) {
    conditions.push('DATE(created_at) >= ?');
    params.push(startDate);
  }
  if (endDate) {
    conditions.push('DATE(created_at) <= ?');
    params.push(endDate);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const safeLimit = Math.max(1, Math.min(100, Number(limit) || 20));
  const safePage = Math.max(1, Number(page) || 1);
  const offset = (safePage - 1) * safeLimit;

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM student_audit_logs ${whereClause}`,
    params
  );
  const total = countRows[0]?.total || 0;

  const [rows] = await pool.query(
    `SELECT id, student_id, student_identifier, action, description, old_values, new_values, performed_by, created_at
     FROM student_audit_logs
     ${whereClause}
     ORDER BY created_at DESC, id DESC
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  return {
    logs: rows,
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

async function findById(id) {
  const [rows] = await pool.query(
    `SELECT id, student_id, student_identifier, action, description, old_values, new_values, performed_by, created_at
     FROM student_audit_logs WHERE id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function findByStudentId(studentId) {
  const [rows] = await pool.query(
    `SELECT id, student_id, student_identifier, action, description, old_values, new_values, performed_by, created_at
     FROM student_audit_logs
     WHERE student_id = ? OR student_identifier = ?
     ORDER BY created_at DESC, id DESC`,
    [studentId, studentId]
  );
  return rows;
}

module.exports = {
  logAction,
  findAll,
  findById,
  findByStudentId,
};
