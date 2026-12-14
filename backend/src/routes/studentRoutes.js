const express = require('express');
const studentController = require('../controllers/studentController');
const {
  studentValidationRules,
  idParamValidation,
} = require('../validators/studentValidator');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();

router.get('/search', studentController.searchStudents);
router.get('/', studentController.getAllStudents);
router.get('/:id', idParamValidation, validateRequest, studentController.getStudentById);
router.post('/', studentValidationRules, validateRequest, studentController.createStudent);
router.put(
  '/:id',
  [...idParamValidation, ...studentValidationRules],
  validateRequest,
  studentController.updateStudent
);
router.delete('/:id', idParamValidation, validateRequest, studentController.deleteStudent);

module.exports = router;
