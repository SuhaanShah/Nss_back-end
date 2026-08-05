const express = require('express');
const router = express.Router();
const {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  assignVolunteers,
  unassignVolunteer,
} = require('../controllers/eventController');
const {
  createEventValidator,
  updateEventValidator,
  assignVolunteersValidator,
} = require('../validators/eventValidator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');

// GET  /api/events      — List all events (public)
// POST /api/events      — Create event (admin only)
router
  .route('/')
  .get(getEvents)
  .post(protect, createEventValidator, validate, createEvent);

// GET    /api/events/:id — Get single event (public)
// PUT    /api/events/:id — Update event (admin only)
// DELETE /api/events/:id — Delete event (admin only)
router
  .route('/:id')
  .get(getEvent)
  .put(protect, updateEventValidator, validate, updateEvent)
  .delete(protect, deleteEvent);

// POST   /api/events/:id/assign              — Assign volunteers (admin)
router.post(
  '/:id/assign',
  protect,
  assignVolunteersValidator,
  validate,
  assignVolunteers
);

// DELETE /api/events/:id/unassign/:volunteerId — Unassign volunteer (admin)
router.delete('/:id/unassign/:volunteerId', protect, unassignVolunteer);

module.exports = router;
