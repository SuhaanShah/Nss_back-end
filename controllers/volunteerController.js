const Volunteer = require('../models/Volunteer');
const ParticipationRecord = require('../models/ParticipationRecord');
const ApiResponse = require('../utils/ApiResponse');

/**
 * @desc    Get all volunteers with optional search & filter
 * @route   GET /api/volunteers
 * @query   department, year, search, minParticipation, page, limit
 * @access  Public
 */
const getVolunteers = async (req, res, next) => {
  try {
    const { department, year, search, minParticipation, page = 1, limit = 20 } = req.query;

    const filter = {};

    if (department) {
      filter.department = department.toUpperCase();
    }

    if (year) {
      filter.year = parseInt(year);
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { rollNumber: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    // If filtering by minimum participation count, use aggregation
    if (minParticipation) {
      const minCount = parseInt(minParticipation);

      const pipeline = [
        { $match: filter },
        {
          $lookup: {
            from: 'participationrecords',
            localField: '_id',
            foreignField: 'volunteer',
            as: 'records',
          },
        },
        {
          $addFields: {
            participationCount: { $size: '$records' },
          },
        },
        { $match: { participationCount: { $gte: minCount } } },
        { $project: { records: 0 } },
        { $sort: { participationCount: -1 } },
        { $skip: (parseInt(page) - 1) * parseInt(limit) },
        { $limit: parseInt(limit) },
      ];

      const volunteers = await Volunteer.aggregate(pipeline);

      return ApiResponse.success(res, 'Volunteers fetched successfully', volunteers);
    }

    // Standard query with pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Volunteer.countDocuments(filter);
    const volunteers = await Volunteer.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    return ApiResponse.success(res, 'Volunteers fetched successfully', {
      volunteers,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single volunteer by ID (with participation history)
 * @route   GET /api/volunteers/:id
 * @access  Public
 */
const getVolunteer = async (req, res, next) => {
  try {
    const volunteer = await Volunteer.findById(req.params.id);

    if (!volunteer) {
      return ApiResponse.error(res, 'Volunteer not found', 404);
    }

    // Fetch participation history
    const participationHistory = await ParticipationRecord.find({
      volunteer: volunteer._id,
    })
      .populate('event', 'title date location')
      .sort({ createdAt: -1 });

    const totalRecords = participationHistory.length;
    const attendedCount = participationHistory.filter((r) => r.attended).length;
    const attendancePercentage =
      totalRecords > 0 ? ((attendedCount / totalRecords) * 100).toFixed(2) : 0;

    return ApiResponse.success(res, 'Volunteer fetched successfully', {
      volunteer,
      participationHistory,
      stats: {
        totalEvents: totalRecords,
        attendedEvents: attendedCount,
        attendancePercentage: parseFloat(attendancePercentage),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new volunteer
 * @route   POST /api/volunteers
 * @access  Private (Admin)
 */
const createVolunteer = async (req, res, next) => {
  try {
    const volunteer = await Volunteer.create(req.body);

    return ApiResponse.success(
      res,
      'Volunteer created successfully',
      volunteer,
      201
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a volunteer
 * @route   PUT /api/volunteers/:id
 * @access  Private (Admin)
 */
const updateVolunteer = async (req, res, next) => {
  try {
    const volunteer = await Volunteer.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!volunteer) {
      return ApiResponse.error(res, 'Volunteer not found', 404);
    }

    return ApiResponse.success(res, 'Volunteer updated successfully', volunteer);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a volunteer
 * @route   DELETE /api/volunteers/:id
 * @access  Private (Admin)
 */
const deleteVolunteer = async (req, res, next) => {
  try {
    const volunteer = await Volunteer.findById(req.params.id);

    if (!volunteer) {
      return ApiResponse.error(res, 'Volunteer not found', 404);
    }

    // Also remove all participation records for this volunteer
    await ParticipationRecord.deleteMany({ volunteer: volunteer._id });

    await Volunteer.findByIdAndDelete(req.params.id);

    return ApiResponse.success(res, 'Volunteer and related records deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getVolunteers,
  getVolunteer,
  createVolunteer,
  updateVolunteer,
  deleteVolunteer,
};
