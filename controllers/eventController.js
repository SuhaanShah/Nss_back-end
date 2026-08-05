const Event = require('../models/Event');
const Volunteer = require('../models/Volunteer');
const ApiResponse = require('../utils/ApiResponse');

/**
 * @desc    Get all events
 * @route   GET /api/events
 * @access  Public
 */
const getEvents = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Event.countDocuments();
    const events = await Event.find()
      .populate('assignedVolunteers', 'name email rollNumber department')
      .populate('createdBy', 'name email')
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    return ApiResponse.success(res, 'Events fetched successfully', {
      events,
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
 * @desc    Get single event by ID
 * @route   GET /api/events/:id
 * @access  Public
 */
const getEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('assignedVolunteers', 'name email rollNumber department year phone')
      .populate('createdBy', 'name email');

    if (!event) {
      return ApiResponse.error(res, 'Event not found', 404);
    }

    return ApiResponse.success(res, 'Event fetched successfully', event);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new event
 * @route   POST /api/events
 * @access  Private (Admin)
 */
const createEvent = async (req, res, next) => {
  try {
    // Attach the admin who created the event
    req.body.createdBy = req.user._id;

    const event = await Event.create(req.body);

    return ApiResponse.success(res, 'Event created successfully', event, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an event
 * @route   PUT /api/events/:id
 * @access  Private (Admin)
 */
const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('assignedVolunteers', 'name email rollNumber department')
      .populate('createdBy', 'name email');

    if (!event) {
      return ApiResponse.error(res, 'Event not found', 404);
    }

    return ApiResponse.success(res, 'Event updated successfully', event);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an event
 * @route   DELETE /api/events/:id
 * @access  Private (Admin)
 */
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return ApiResponse.error(res, 'Event not found', 404);
    }

    await Event.findByIdAndDelete(req.params.id);

    return ApiResponse.success(res, 'Event deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Assign volunteers to an event
 * @route   POST /api/events/:id/assign
 * @body    { volunteerIds: [id1, id2, ...] }
 * @access  Private (Admin)
 */
const assignVolunteers = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return ApiResponse.error(res, 'Event not found', 404);
    }

    const { volunteerIds } = req.body;

    // Validate that all volunteer IDs exist
    const volunteers = await Volunteer.find({ _id: { $in: volunteerIds } });

    if (volunteers.length !== volunteerIds.length) {
      return ApiResponse.error(
        res,
        'One or more volunteer IDs are invalid',
        400
      );
    }

    // Check max volunteer cap
    if (event.maxVolunteers) {
      const currentCount = event.assignedVolunteers.length;
      const newUniqueIds = volunteerIds.filter(
        (id) => !event.assignedVolunteers.map(String).includes(String(id))
      );

      if (currentCount + newUniqueIds.length > event.maxVolunteers) {
        return ApiResponse.error(
          res,
          `Cannot assign — event has a cap of ${event.maxVolunteers} volunteers (currently ${currentCount})`,
          400
        );
      }
    }

    // Use $addToSet to prevent duplicates
    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { assignedVolunteers: { $each: volunteerIds } } },
      { new: true }
    ).populate('assignedVolunteers', 'name email rollNumber department');

    return ApiResponse.success(
      res,
      'Volunteers assigned to event successfully',
      updatedEvent
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove a volunteer from an event
 * @route   DELETE /api/events/:id/unassign/:volunteerId
 * @access  Private (Admin)
 */
const unassignVolunteer = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return ApiResponse.error(res, 'Event not found', 404);
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      { $pull: { assignedVolunteers: req.params.volunteerId } },
      { new: true }
    ).populate('assignedVolunteers', 'name email rollNumber department');

    return ApiResponse.success(
      res,
      'Volunteer removed from event successfully',
      updatedEvent
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  assignVolunteers,
  unassignVolunteer,
};
