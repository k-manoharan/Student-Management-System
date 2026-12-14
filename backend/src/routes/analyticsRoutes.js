const express = require('express');
const analyticsController = require('../controllers/analyticsController');

const router = express.Router();

router.get('/overview', analyticsController.getOverview);
router.get('/enrollment-trends', analyticsController.getEnrollmentTrends);
router.get('/department-distribution', analyticsController.getDepartmentDistribution);
router.get('/gender-distribution', analyticsController.getGenderDistribution);
router.get('/year-distribution', analyticsController.getYearDistribution);
router.get('/recent-activity', analyticsController.getRecentActivity);

module.exports = router;
