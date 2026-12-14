const { pool } = require('../config/db');

const ALLOWED_SORT_COLUMNS = {
  created_at: 'created_at',
  full_name: 'full_name',
  department: 'department',
  year_of_study: 'year_of_study',
  student_id: 'student_id',
};

async function generateNextStudentId(connection) {
  const year = new Date().getFullYear();
  const prefix = `MRLS${year}`;
  const [rows] = await connection.query(
    'SELECT student_id FROM students WHERE student_id LIKE ? ORDER BY id DESC LIMIT 1 FOR UPDATE',
    [`${prefix}%`]
  );

  let nextSeq = 1;
  if (rows.length > 0 && rows[0].student_id) {
    const numericPart = parseInt(rows[0].student_id.slice(prefix.length), 10);
    if (!Number.isNaN(numericPart)) {
      nextSeq = numericPart + 1;
    }
  }

  return `${prefix}${String(nextSeq).padStart(4, '0')}`;
}

async function findAll({
  search = '',
  department = '',
  gender = '',
  sortBy = 'created_at',
  sortOrder = 'DESC',
  page = 1,
  limit = 10,
}) {
  const conditions = [];
  const params = [];

  if (search) {
    conditions.push('(full_name LIKE ? OR email LIKE ? OR student_id LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  if (department) {
    conditions.push('department = ?');
    params.push(department);
  }

  if (gender) {
    conditions.push('gender = ?');
    params.push(gender);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const safeSortCol = ALLOWED_SORT_COLUMNS[sortBy] || 'created_at';
  const safeSortOrder = String(sortOrder).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  const safeLimit = Math.max(1, Math.min(1000, Number(limit) || 10));
  const safePage = Math.max(1, Number(page) || 1);
  const offset = (safePage - 1) * safeLimit;

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM students ${whereClause}`,
    params
  );
  const total = countRows[0]?.total || 0;

  const [rows] = await pool.query(
    `SELECT id, student_id, full_name, email, phone, gender, DATE_FORMAT(date_of_birth, '%Y-%m-%d') AS date_of_birth,
            department, course, year_of_study, address, created_at, updated_at
     FROM students
     ${whereClause}
     ORDER BY ${safeSortCol} ${safeSortOrder}
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  return {
    students: rows,
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

async function search(query) {
  const like = `%${query}%`;
  const [rows] = await pool.query(
    `SELECT id, student_id, full_name, email, phone, gender, DATE_FORMAT(date_of_birth, '%Y-%m-%d') AS date_of_birth,
            department, course, year_of_study, address, created_at, updated_at
     FROM students
     WHERE full_name LIKE ? OR email LIKE ? OR student_id LIKE ?
     ORDER BY created_at DESC
     LIMIT 50`,
    [like, like, like]
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query(
    `SELECT id, student_id, full_name, email, phone, gender, DATE_FORMAT(date_of_birth, '%Y-%m-%d') AS date_of_birth,
            department, course, year_of_study, address, created_at, updated_at
     FROM students
     WHERE id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function findByEmail(email, excludeId = null) {
  if (excludeId) {
    const [rows] = await pool.query(
      'SELECT id FROM students WHERE email = ? AND id != ? LIMIT 1',
      [email, excludeId]
    );
    return rows[0] || null;
  }
  const [rows] = await pool.query(
    'SELECT id FROM students WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0] || null;
}

async function create(data) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const studentId = await generateNextStudentId(connection);

    const [result] = await connection.query(
      `INSERT INTO students
        (student_id, full_name, email, phone, gender, date_of_birth, department, course, year_of_study, address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        studentId,
        data.full_name,
        data.email,
        data.phone,
        data.gender,
        data.date_of_birth,
        data.department,
        data.course,
        Number(data.year_of_study),
        data.address,
      ]
    );

    await connection.commit();
    return findById(result.insertId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function update(id, data) {
  const [result] = await pool.query(
    `UPDATE students
     SET full_name = ?, email = ?, phone = ?, gender = ?, date_of_birth = ?,
         department = ?, course = ?, year_of_study = ?, address = ?
     WHERE id = ?`,
    [
      data.full_name,
      data.email,
      data.phone,
      data.gender,
      data.date_of_birth,
      data.department,
      data.course,
      Number(data.year_of_study),
      data.address,
      id,
    ]
  );

  if (result.affectedRows === 0) {
    return null;
  }
  return findById(id);
}

async function remove(id) {
  const [result] = await pool.query('DELETE FROM students WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = {
  findAll,
  search,
  findById,
  findByEmail,
  create,
  update,
  remove,
};
