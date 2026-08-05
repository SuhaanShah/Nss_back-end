const { body } = require('express-validator');

const createEventValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Event title is required')
    .isLength({ min: 2, max: 200 })
    .withMessage('Title must be between 2 and 200 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),

  body('date')
    .notEmpty()
    .withMessage('Event date is required')
    .isISO8601()
    .withMessage('Please provide a valid date in ISO 8601 format'),

  body('location')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Location cannot exceed 200 characters'),

  body('maxVolunteers')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Max volunteers must be at least 1'),
];

const updateEventValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Title must be between 2 and 200 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),

  body('date')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid date in ISO 8601 format'),

  body('location')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Location cannot exceed 200 characters'),

  body('maxVolunteers')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Max volunteers must be at least 1'),
];

const assignVolunteersValidator = [
  body('volunteerIds')
    .isArray({ min: 1 })
    .withMessage('volunteerIds must be a non-empty array'),

  body('volunteerIds.*')
    .isMongoId()
    .withMessage('Each volunteer ID must be a valid MongoDB ObjectId'),
];

module.exports = {
  createEventValidator,
  updateEventValidator,
  assignVolunteersValidator,
};
