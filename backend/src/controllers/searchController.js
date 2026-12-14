const { pool } = require('../config/db');

async function globalSearch(req, res, next) {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) {
      return res.status(200).json({ success: true, data: [] });
    }

    const like = `%${q}%`;
    const [rows] = await pool.query(
      `SELECT id, student_id, full_name, email, phone, department, course, year_of_study
       FROM students
       WHERE full_name LIKE ?
          OR student_id LIKE ?
          OR email LIKE ?
          OR phone LIKE ?
          OR department LIKE ?
          OR course LIKE ?
       ORDER BY full_name ASC
       LIMIT 20`,
      [like, like, like, like, like, like]
    );

    return res.status(200).json({ success: true, data: rows });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  globalSearch,
};
