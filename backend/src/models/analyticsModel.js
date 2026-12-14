const { pool } = require('../config/db');

function buildFilterClause({ department, yearOfStudy, startDate, endDate }) {
  const conditions = [];
  const params = [];

  if (department) {
    conditions.push('department = ?');
    params.push(department);
  }
  if (yearOfStudy) {
    conditions.push('year_of_study = ?');
    params.push(Number(yearOfStudy));
  }
  if (startDate) {
    conditions.push('DATE(created_at) >= ?');
    params.push(startDate);
  }
  if (endDate) {
    conditions.push('DATE(created_at) <= ?');
    params.push(endDate);
  }

  return {
    whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    params,
  };
}

async function getOverview(filters) {
  const { whereClause, params } = buildFilterClause(filters);

  const [totals] = await pool.query(
    `SELECT
       COUNT(*) AS totalStudents,
       SUM(CASE WHEN YEAR(created_at) = YEAR(CURDATE()) AND MONTH(created_at) = MONTH(CURDATE()) THEN 1 ELSE 0 END) AS newThisMonth,
       SUM(CASE WHEN YEAR(created_at) = YEAR(CURDATE()) THEN 1 ELSE 0 END) AS newThisYear,
       MAX(created_at) AS mostRecentRegistration
     FROM students ${whereClause}`,
    params
  );

  const [topDeptRows] = await pool.query(
    `SELECT department, COUNT(*) AS count
     FROM students ${whereClause}
     GROUP BY department
     ORDER BY count DESC
     LIMIT 1`,
    params
  );

  const [completionRows] = await pool.query(
    `SELECT AVG(
       ((full_name IS NOT NULL AND full_name != '') +
        (email IS NOT NULL AND email != '') +
        (phone IS NOT NULL AND phone != '') +
        (gender IS NOT NULL AND gender != '') +
        (date_of_birth IS NOT NULL) +
        (department IS NOT NULL AND department != '') +
        (course IS NOT NULL AND course != '') +
        (year_of_study IS NOT NULL) +
        (address IS NOT NULL AND address != '')) / 9 * 100
     ) AS avgCompletion
     FROM students ${whereClause}`,
    params
  );

  const row = totals[0] || {};
  return {
    totalStudents: Number(row.totalStudents || 0),
    newThisMonth: Number(row.newThisMonth || 0),
    newThisYear: Number(row.newThisYear || 0),
    mostRecentRegistration: row.mostRecentRegistration || null,
    topDepartment: topDeptRows[0] ? topDeptRows[0].department : null,
    topDepartmentCount: topDeptRows[0] ? Number(topDeptRows[0].count) : 0,
    averageProfileCompletion: Math.round(Number(completionRows[0]?.avgCompletion || 0)),
  };
}

async function getEnrollmentTrends(filters) {
  const { whereClause, params } = buildFilterClause(filters);
  const [rows] = await pool.query(
    `SELECT DATE_FORMAT(created_at, '%Y-%m') AS month, COUNT(*) AS count
     FROM students ${whereClause}
     GROUP BY DATE_FORMAT(created_at, '%Y-%m')
     ORDER BY month ASC
     LIMIT 12`,
    params
  );
  return rows.map((r) => ({ month: r.month, count: Number(r.count) }));
}

async function getDepartmentDistribution(filters) {
  const { whereClause, params } = buildFilterClause(filters);
  const [rows] = await pool.query(
    `SELECT department AS name, COUNT(*) AS count
     FROM students ${whereClause}
     GROUP BY department
     ORDER BY count DESC`,
    params
  );
  const total = rows.reduce((sum, r) => sum + Number(r.count), 0);
  return rows.map((r) => ({
    name: r.name,
    count: Number(r.count),
    percentage: total > 0 ? Math.round((Number(r.count) / total) * 100) : 0,
  }));
}

async function getGenderDistribution(filters) {
  const { whereClause, params } = buildFilterClause(filters);
  const [rows] = await pool.query(
    `SELECT gender AS name, COUNT(*) AS value
     FROM students ${whereClause}
     GROUP BY gender
     ORDER BY value DESC`,
    params
  );
  return rows.map((r) => ({ name: r.name, value: Number(r.value) }));
}

async function getYearDistribution(filters) {
  const { whereClause, params } = buildFilterClause(filters);
  const [rows] = await pool.query(
    `SELECT CONCAT('Year ', year_of_study) AS name, COUNT(*) AS count
     FROM students ${whereClause}
     GROUP BY year_of_study
     ORDER BY year_of_study ASC`,
    params
  );
  return rows.map((r) => ({ name: r.name, count: Number(r.count) }));
}

async function getRecentActivity(filters) {
  const { whereClause, params } = buildFilterClause(filters);
  const [rows] = await pool.query(
    `SELECT id, student_id, full_name, department, course, created_at
     FROM students ${whereClause}
     ORDER BY created_at DESC
     LIMIT 8`,
    params
  );
  return rows;
}

module.exports = {
  getOverview,
  getEnrollmentTrends,
  getDepartmentDistribution,
  getGenderDistribution,
  getYearDistribution,
  getRecentActivity,
};
