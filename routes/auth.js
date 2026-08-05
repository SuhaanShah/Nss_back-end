const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const { registerValidator, loginValidator } = require('../validators/authValidator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');

// POST /api/auth/register — Register admin
router.post('/register', registerValidator, validate, register);

// POST /api/auth/login — Login admin
router.post('/login', loginValidator, validate, login);

// GET /api/auth/me — Get current user (protected)
router.get('/me', protect, getMe);

module.exports = router;
