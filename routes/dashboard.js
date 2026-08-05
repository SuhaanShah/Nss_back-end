const express = require('express');
const router = express.Router();
const {
  getStats,
  getAttendance,
  getTopVolunteers,
  getDepartmentBreakdown,
} = require('../controllers/dashboardController');

// GET /api/dashboard/stats                — Overall stats
router.get('/stats', getStats);

// GET /api/dashboard/attendance           — Attendance % per volunteer
router.get('/attendance', getAttendance);

// GET /api/dashboard/top-volunteers       — Top volunteers by participation
router.get('/top-volunteers', getTopVolunteers);

// GET /api/dashboard/department-breakdown — Volunteer count per department
router.get('/department-breakdown', getDepartmentBreakdown);

module.exports = router;
