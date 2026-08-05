const ParticipationRecord = require('../models/ParticipationRecord');
const Volunteer = require('../models/Volunteer');
const Event = require('../models/Event');
const ApiResponse = require('../utils/ApiResponse');

/**
 * @desc    Get all participation records
 * @route   GET /api/participation
 * @query   volunteer, event, attended, page, limit
 * @access  Public
 */
const getRecords = async (req, res, next) => {
  try {
    const { volunteer, event, attended, page = 1, limit = 20 } = req.query;

    const filter = {};

    if (volunteer) filter.volunteer = volunteer;
    if (event) filter.event = event;
    if (attended !== undefined) filter.attended = attended === 'true';

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await ParticipationRecord.countDocuments(filter);
    const records = await ParticipationRecord.find(filter)
      .populate('volunteer', 'name email rollNumber department')
      .populate('event', 'title date location')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    return ApiResponse.success(res, 'Participation records fetched successfully', {
      records,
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
 * @desc    Get single participation record
 * @route   GET /api/participation/:id
 * @access  Public
 */
const getRecord = async (req, res, next) => {
  try {
    const record = await ParticipationRecord.findById(req.params.id)
      .populate('volunteer', 'name email rollNumber department year')
      .populate('event', 'title date location description');

    if (!record) {
      return ApiResponse.error(res, 'Participation record not found', 404);
    }

    return ApiResponse.success(
      res,
      'Participation record fetched successfully',
      record
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a participation record
 * @route   POST /api/participation
 * @access  Private (Admin)
 */
const createRecord = async (req, res, next) => {
  try {
    const { volunteer, event } = req.body;

    // Verify volunteer exists
    const volunteerExists = await Volunteer.findById(volunteer);
    if (!volunteerExists) {
      return ApiResponse.error(res, 'Volunteer not found', 404);
    }

    // Verify event exists
    const eventExists = await Event.findById(event);
    if (!eventExists) {
      return ApiResponse.error(res, 'Event not found', 404);
    }

    // Check for duplicate
    const existing = await ParticipationRecord.findOne({ volunteer, event });
    if (existing) {
      return ApiResponse.error(
        res,
        'Participation record already exists for this volunteer and event',
        400
      );
    }

    const record = await ParticipationRecord.create(req.body);

    const populated = await ParticipationRecord.findById(record._id)
      .populate('volunteer', 'name email rollNumber')
      .populate('event', 'title date');

    return ApiResponse.success(
      res,
      'Participation record created successfully',
      populated,
      201
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a participation record (mark attendance / add remarks)
 * @route   PUT /api/participation/:id
 * @access  Private (Admin)
 */
const updateRecord = async (req, res, next) => {
  try {
    const record = await ParticipationRecord.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('volunteer', 'name email rollNumber')
      .populate('event', 'title date');

    if (!record) {
      return ApiResponse.error(res, 'Participation record not found', 404);
    }

    return ApiResponse.success(
      res,
      'Participation record updated successfully',
      record
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a participation record
 * @route   DELETE /api/participation/:id
 * @access  Private (Admin)
 */
const deleteRecord = async (req, res, next) => {
  try {
    const record = await ParticipationRecord.findById(req.params.id);

    if (!record) {
      return ApiResponse.error(res, 'Participation record not found', 404);
    }

    await ParticipationRecord.findByIdAndDelete(req.params.id);

    return ApiResponse.success(res, 'Participation record deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get full participation history for a specific volunteer
 * @route   GET /api/participation/volunteer/:volunteerId
 * @access  Public
 */
const getVolunteerHistory = async (req, res, next) => {
  try {
    const volunteer = await Volunteer.findById(req.params.volunteerId);

    if (!volunteer) {
      return ApiResponse.error(res, 'Volunteer not found', 404);
    }

    const records = await ParticipationRecord.find({
      volunteer: req.params.volunteerId,
    })
      .populate('event', 'title date location description')
      .sort({ createdAt: -1 });

    const totalRecords = records.length;
    const attendedCount = records.filter((r) => r.attended).length;
    const attendancePercentage =
      totalRecords > 0 ? ((attendedCount / totalRecords) * 100).toFixed(2) : 0;

    return ApiResponse.success(
      res,
      `Participation history for ${volunteer.name}`,
      {
        volunteer: {
          id: volunteer._id,
          name: volunteer.name,
          rollNumber: volunteer.rollNumber,
          department: volunteer.department,
        },
        records,
        stats: {
          totalEvents: totalRecords,
          attendedEvents: attendedCount,
          missedEvents: totalRecords - attendedCount,
          attendancePercentage: parseFloat(attendancePercentage),
        },
      }
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRecords,
  getRecord,
  createRecord,
  updateRecord,
  deleteRecord,
  getVolunteerHistory,
};
