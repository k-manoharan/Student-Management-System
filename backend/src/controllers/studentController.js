const studentModel = require('../models/studentModel');
const auditModel = require('../models/auditModel');

async function getAllStudents(req, res, next) {
  try {
    const {
      search = '',
      department = '',
      gender = '',
      sortBy = 'created_at',
      sortOrder = 'DESC',
      page = 1,
      limit = 10,
    } = req.query;

    const result = await studentModel.findAll({
      search: String(search).trim(),
      department: String(department).trim(),
      gender: String(gender).trim(),
      sortBy: String(sortBy).trim(),
      sortOrder: String(sortOrder).trim(),
      page: Number(page) || 1,
      limit: Number(limit) || 10,
    });

    res.status(200).json({
      success: true,
      data: result.students,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

async function searchStudents(req, res, next) {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) {
      return res.status(200).json({ success: true, data: [] });
    }
    const students = await studentModel.search(q);
    return res.status(200).json({ success: true, data: students });
  } catch (error) {
    return next(error);
  }
}

async function getStudentById(req, res, next) {
  try {
    const student = await studentModel.findById(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }
    return res.status(200).json({ success: true, data: student });
  } catch (error) {
    return next(error);
  }
}

async function createStudent(req, res, next) {
  try {
    const existing = await studentModel.findByEmail(req.body.email);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A student with this email address already exists.',
      });
    }

    const created = await studentModel.create(req.body);
    await auditModel.logAction({
      studentId: created.id,
      studentIdentifier: created.student_id,
      action: 'STUDENT_REGISTERED',
      description: `Registered student ${created.full_name} (${created.student_id})`,
      newValues: {
        student_id: created.student_id,
        full_name: created.full_name,
        department: created.department,
        course: created.course,
        year_of_study: created.year_of_study,
      },
    }).catch(() => {});

    return res.status(201).json({
      success: true,
      message: 'Student registered successfully.',
      data: created,
    });
  } catch (error) {
    return next(error);
  }
}

async function updateStudent(req, res, next) {
  try {
    const existingStudent = await studentModel.findById(req.params.id);
    if (!existingStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    const emailConflict = await studentModel.findByEmail(req.body.email, req.params.id);
    if (emailConflict) {
      return res.status(409).json({
        success: false,
        message: 'Another student with this email address already exists.',
      });
    }

    const updated = await studentModel.update(req.params.id, req.body);
    await auditModel.logAction({
      studentId: updated.id,
      studentIdentifier: updated.student_id,
      action: 'STUDENT_UPDATED',
      description: `Updated student ${updated.full_name} (${updated.student_id})`,
      oldValues: {
        full_name: existingStudent.full_name,
        department: existingStudent.department,
        course: existingStudent.course,
        year_of_study: existingStudent.year_of_study,
      },
      newValues: {
        full_name: updated.full_name,
        department: updated.department,
        course: updated.course,
        year_of_study: updated.year_of_study,
      },
    }).catch(() => {});

    return res.status(200).json({
      success: true,
      message: 'Student updated successfully.',
      data: updated,
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteStudent(req, res, next) {
  try {
    const existingStudent = await studentModel.findById(req.params.id);
    if (!existingStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    const deleted = await studentModel.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    await auditModel.logAction({
      studentId: existingStudent.id,
      studentIdentifier: existingStudent.student_id,
      action: 'STUDENT_DELETED',
      description: `Deleted student ${existingStudent.full_name} (${existingStudent.student_id})`,
      oldValues: {
        student_id: existingStudent.student_id,
        full_name: existingStudent.full_name,
        department: existingStudent.department,
      },
    }).catch(() => {});

    return res.status(200).json({
      success: true,
      message: 'Student deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAllStudents,
  searchStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
