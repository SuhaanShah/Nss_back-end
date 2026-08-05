const express = require('express');
const router = express.Router();
const {
  getCoCommMembers,
  getCoCommMember,
  createCoCommMember,
  updateCoCommMember,
  deleteCoCommMember,
} = require('../controllers/cocommController');
const {
  createCoCommValidator,
  updateCoCommValidator,
} = require('../validators/cocommValidator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');

// GET  /api/cocomm      — List all (public, supports filters)
// POST /api/cocomm      — Create (admin only)
router
  .route('/')
  .get(getCoCommMembers)
  .post(protect, createCoCommValidator, validate, createCoCommMember);

// GET    /api/cocomm/:id — Get one (public)
// PUT    /api/cocomm/:id — Update (admin only)
// DELETE /api/cocomm/:id — Delete (admin only)
router
  .route('/:id')
  .get(getCoCommMember)
  .put(protect, updateCoCommValidator, validate, updateCoCommMember)
  .delete(protect, deleteCoCommMember);

module.exports = router;
