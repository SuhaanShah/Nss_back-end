const express = require('express');
const router = express.Router();
const {
  getRecords,
  getRecord,
  createRecord,
  updateRecord,
  deleteRecord,
  getVolunteerHistory,
} = require('../controllers/participationController');
const {
  createParticipationValidator,
  updateParticipationValidator,
} = require('../validators/participationValidator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');

// GET  /api/participation                      — List all records (public)
// POST /api/participation                      — Create record (admin)
router
  .route('/')
  .get(getRecords)
  .post(protect, createParticipationValidator, validate, createRecord);

// GET /api/participation/volunteer/:volunteerId — Volunteer history (public)
// NOTE: This route MUST be defined before /:id to avoid conflict
router.get('/volunteer/:volunteerId', getVolunteerHistory);

// GET    /api/participation/:id — Get single record (public)
// PUT    /api/participation/:id — Update record (admin)
// DELETE /api/participation/:id — Delete record (admin)
router
  .route('/:id')
  .get(getRecord)
  .put(protect, updateParticipationValidator, validate, updateRecord)
  .delete(protect, deleteRecord);

module.exports = router;
