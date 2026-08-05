const Volunteer = require('../models/Volunteer');
const CoCommMember = require('../models/CoCommMember');
const Event = require('../models/Event');
const ParticipationRecord = require('../models/ParticipationRecord');
const ApiResponse = require('../utils/ApiResponse');

/**
 * @desc    Get overall dashboard statistics
 * @route   GET /api/dashboard/stats
 * @access  Public
 */
const getStats = async (req, res, next) => {
  try {
    const [
      totalVolunteers,
      activeVolunteers,
      totalCoComm,
      activeCoComm,
      totalEvents,
      totalParticipation,
      attendedRecords,
    ] = await Promise.all([
      Volunteer.countDocuments(),
      Volunteer.countDocuments({ isActive: true }),
      CoCommMember.countDocuments(),
      CoCommMember.countDocuments({ isActive: true }),
      Event.countDocuments(),
      ParticipationRecord.countDocuments(),
      ParticipationRecord.countDocuments({ attended: true }),
    ]);

    const overallAttendancePercentage =
      totalParticipation > 0
        ? ((attendedRecords / totalParticipation) * 100).toFixed(2)
        : 0;

    return ApiResponse.success(res, 'Dashboard statistics fetched', {
      totalVolunteers,
      activeVolunteers,
      inactiveVolunteers: totalVolunteers - activeVolunteers,
      totalCoCommMembers: totalCoComm,
      activeCoCommMembers: activeCoComm,
      totalEvents,
      totalParticipationRecords: totalParticipation,
      overallAttendancePercentage: parseFloat(overallAttendancePercentage),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get attendance percentage per volunteer
 * @route   GET /api/dashboard/attendance
 * @access  Public
 */
const getAttendance = async (req, res, next) => {
  try {
    const attendance = await ParticipationRecord.aggregate([
      {
        $group: {
          _id: '$volunteer',
          totalEvents: { $sum: 1 },
          attendedEvents: {
            $sum: { $cond: ['$attended', 1, 0] },
          },
        },
      },
      {
        $lookup: {
          from: 'volunteers',
          localField: '_id',
          foreignField: '_id',
          as: 'volunteerInfo',
        },
      },
      { $unwind: '$volunteerInfo' },
      {
        $project: {
          _id: 0,
          volunteerId: '$_id',
          name: '$volunteerInfo.name',
          rollNumber: '$volunteerInfo.rollNumber',
          department: '$volunteerInfo.department',
          totalEvents: 1,
          attendedEvents: 1,
          missedEvents: { $subtract: ['$totalEvents', '$attendedEvents'] },
          attendancePercentage: {
            $round: [
              {
                $multiply: [
                  { $divide: ['$attendedEvents', '$totalEvents'] },
                  100,
                ],
              },
              2,
            ],
          },
        },
      },
      { $sort: { attendancePercentage: -1 } },
    ]);

    return ApiResponse.success(
      res,
      'Attendance data fetched successfully',
      attendance
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get top volunteers by participation count
 * @route   GET /api/dashboard/top-volunteers
 * @query   limit (default 10)
 * @access  Public
 */
const getTopVolunteers = async (req, res, next) => {
  try {
    const topLimit = parseInt(req.query.limit) || 10;

    const topVolunteers = await ParticipationRecord.aggregate([
      { $match: { attended: true } },
      {
        $group: {
          _id: '$volunteer',
          participationCount: { $sum: 1 },
        },
      },
      { $sort: { participationCount: -1 } },
      { $limit: topLimit },
      {
        $lookup: {
          from: 'volunteers',
          localField: '_id',
          foreignField: '_id',
          as: 'volunteerInfo',
        },
      },
      { $unwind: '$volunteerInfo' },
      {
        $project: {
          _id: 0,
          volunteerId: '$_id',
          name: '$volunteerInfo.name',
          email: '$volunteerInfo.email',
          rollNumber: '$volunteerInfo.rollNumber',
          department: '$volunteerInfo.department',
          year: '$volunteerInfo.year',
          participationCount: 1,
        },
      },
    ]);

    return ApiResponse.success(
      res,
      'Top volunteers fetched successfully',
      topVolunteers
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get volunteer count per department
 * @route   GET /api/dashboard/department-breakdown
 * @access  Public
 */
const getDepartmentBreakdown = async (req, res, next) => {
  try {
    const breakdown = await Volunteer.aggregate([
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 },
          activeCount: {
            $sum: { $cond: ['$isActive', 1, 0] },
          },
        },
      },
      {
        $project: {
          _id: 0,
          department: '$_id',
          totalVolunteers: '$count',
          activeVolunteers: '$activeCount',
          inactiveVolunteers: { $subtract: ['$count', '$activeCount'] },
        },
      },
      { $sort: { totalVolunteers: -1 } },
    ]);

    return ApiResponse.success(
      res,
      'Department breakdown fetched successfully',
      breakdown
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStats,
  getAttendance,
  getTopVolunteers,
  getDepartmentBreakdown,
};
