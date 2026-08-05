const { body } = require('express-validator');

const createParticipationValidator = [
  body('volunteer')
    .notEmpty()
    .withMessage('Volunteer ID is required')
    .isMongoId()
    .withMessage('Volunteer must be a valid MongoDB ObjectId'),

  body('event')
    .notEmpty()
    .withMessage('Event ID is required')
    .isMongoId()
    .withMessage('Event must be a valid MongoDB ObjectId'),

  body('attended')
    .optional()
    .isBoolean()
    .withMessage('attended must be a boolean'),

  body('remarks')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Remarks cannot exceed 500 characters'),
];

const updateParticipationValidator = [
  body('attended')
    .optional()
    .isBoolean()
    .withMessage('attended must be a boolean'),

  body('remarks')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Remarks cannot exceed 500 characters'),
];

module.exports = { createParticipationValidator, updateParticipationValidator };
