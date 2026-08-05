const express = require('express');
const router = express.Router();
const {
  getVolunteers,
  getVolunteer,
  createVolunteer,
  updateVolunteer,
  deleteVolunteer,
} = require('../controllers/volunteerController');
const {
  createVolunteerValidator,
  updateVolunteerValidator,
} = require('../validators/volunteerValidator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');

// GET  /api/volunteers      — List all (public, supports filters)
// POST /api/volunteers      — Create (admin only)
router
  .route('/')
  .get(getVolunteers)
  .post(protect, createVolunteerValidator, validate, createVolunteer);

// GET    /api/volunteers/:id — Get one (public)
// PUT    /api/volunteers/:id — Update (admin only)
// DELETE /api/volunteers/:id — Delete (admin only)
router
  .route('/:id')
  .get(getVolunteer)
  .put(protect, updateVolunteerValidator, validate, updateVolunteer)
  .delete(protect, deleteVolunteer);

module.exports = router;
