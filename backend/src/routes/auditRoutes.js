const express = require('express');
const auditController = require('../controllers/auditController');

const router = express.Router();

router.get('/', auditController.getAuditLogs);
router.get('/student/:studentId', auditController.getAuditLogsByStudent);
router.get('/:id', auditController.getAuditLogById);

module.exports = router;
