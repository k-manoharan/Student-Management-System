const analyticsModel = require('../models/analyticsModel');

function extractFilters(query) {
  return {
    department: String(query.department || '').trim(),
    yearOfStudy: String(query.yearOfStudy || '').trim(),
    startDate: String(query.startDate || '').trim(),
    endDate: String(query.endDate || '').trim(),
  };
}

async function getOverview(req, res, next) {
  try {
    const data = await analyticsModel.getOverview(extractFilters(req.query));
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

async function getEnrollmentTrends(req, res, next) {
  try {
    const data = await analyticsModel.getEnrollmentTrends(extractFilters(req.query));
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

async function getDepartmentDistribution(req, res, next) {
  try {
    const data = await analyticsModel.getDepartmentDistribution(extractFilters(req.query));
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

async function getGenderDistribution(req, res, next) {
  try {
    const data = await analyticsModel.getGenderDistribution(extractFilters(req.query));
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

async function getYearDistribution(req, res, next) {
  try {
    const data = await analyticsModel.getYearDistribution(extractFilters(req.query));
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

async function getRecentActivity(req, res, next) {
  try {
    const data = await analyticsModel.getRecentActivity(extractFilters(req.query));
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getOverview,
  getEnrollmentTrends,
  getDepartmentDistribution,
  getGenderDistribution,
  getYearDistribution,
  getRecentActivity,
};
