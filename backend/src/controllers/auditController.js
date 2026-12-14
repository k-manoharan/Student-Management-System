const auditModel = require('../models/auditModel');

async function getAuditLogs(req, res, next) {
  try {
    const result = await auditModel.findAll({
      action: String(req.query.action || '').trim(),
      studentIdentifier: String(req.query.studentId || '').trim(),
      startDate: String(req.query.startDate || '').trim(),
      endDate: String(req.query.endDate || '').trim(),
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20,
    });
    res.status(200).json({
      success: true,
      data: result.logs,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

async function getAuditLogById(req, res, next) {
  try {
    const log = await auditModel.findById(req.params.id);
    if (!log) {
      return res.status(404).json({ success: false, message: 'Audit log not found.' });
    }
    return res.status(200).json({ success: true, data: log });
  } catch (error) {
    return next(error);
  }
}

async function getAuditLogsByStudent(req, res, next) {
  try {
    const logs = await auditModel.findByStudentId(req.params.studentId);
    res.status(200).json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAuditLogs,
  getAuditLogById,
  getAuditLogsByStudent,
};
