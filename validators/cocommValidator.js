const { body } = require('express-validator');

const validRoles = [
  'President',
  'Vice President',
  'Secretary',
  'Joint Secretary',
  'Treasurer',
  'Technical Head',
  'Creative Head',
  'PR Head',
  'Event Coordinator',
  'Member',
];

const createCoCommValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),

  body('phone')
    .optional()
    .trim()
    .isMobilePhone()
    .withMessage('Please provide a valid phone number'),

  body('department')
    .trim()
    .notEmpty()
    .withMessage('Department is required'),

  body('role')
    .trim()
    .notEmpty()
    .withMessage('Role is required')
    .isIn(validRoles)
    .withMessage(`Role must be one of: ${validRoles.join(', ')}`),

  body('year')
    .notEmpty()
    .withMessage('Year is required')
    .isInt({ min: 1, max: 4 })
    .withMessage('Year must be between 1 and 4'),

  body('rollNumber')
    .trim()
    .notEmpty()
    .withMessage('Roll number is required'),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

const updateCoCommValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),

  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),

  body('phone')
    .optional()
    .trim()
    .isMobilePhone()
    .withMessage('Please provide a valid phone number'),

  body('department').optional().trim(),

  body('role')
    .optional()
    .trim()
    .isIn(validRoles)
    .withMessage(`Role must be one of: ${validRoles.join(', ')}`),

  body('year')
    .optional()
    .isInt({ min: 1, max: 4 })
    .withMessage('Year must be between 1 and 4'),

  body('rollNumber').optional().trim(),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

module.exports = { createCoCommValidator, updateCoCommValidator };
