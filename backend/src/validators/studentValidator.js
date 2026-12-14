const { body, param } = require('express-validator');

const ALLOWED_GENDERS = ['Female', 'Male', 'Non-binary', 'Prefer not to say'];

const studentValidationRules = [
  body('full_name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must be between 2 and 120 characters.'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),

  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required.')
    .matches(/^[+]?[\d\s\-()]{7,20}$/)
    .withMessage('Please provide a valid phone number.'),

  body('gender')
    .trim()
    .notEmpty()
    .withMessage('Gender is required.')
    .isIn(ALLOWED_GENDERS)
    .withMessage('Invalid gender selection.'),

  body('date_of_birth')
    .notEmpty()
    .withMessage('Date of birth is required.')
    .isISO8601()
    .withMessage('Date of birth must be a valid date (YYYY-MM-DD).')
    .custom((value) => {
      const dob = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (dob >= today) {
        throw new Error('Date of birth must be in the past.');
      }
      return true;
    }),

  body('department')
    .trim()
    .notEmpty()
    .withMessage('Department is required.')
    .isLength({ max: 100 })
    .withMessage('Department must not exceed 100 characters.'),

  body('course')
    .trim()
    .notEmpty()
    .withMessage('Course is required.')
    .isLength({ max: 120 })
    .withMessage('Course must not exceed 120 characters.'),

  body('year_of_study')
    .notEmpty()
    .withMessage('Year of study is required.')
    .isInt({ min: 1, max: 6 })
    .withMessage('Year of study must be between 1 and 6.'),

  body('address')
    .trim()
    .notEmpty()
    .withMessage('Address is required.')
    .isLength({ min: 5, max: 500 })
    .withMessage('Address must be between 5 and 500 characters.'),
];

const idParamValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Student ID must be a positive integer.'),
];

module.exports = {
  studentValidationRules,
  idParamValidation,
};
