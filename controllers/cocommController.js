const CoCommMember = require('../models/CoCommMember');
const ApiResponse = require('../utils/ApiResponse');

/**
 * @desc    Get all CoComm members with optional search & filter
 * @route   GET /api/cocomm
 * @query   department, role, search, page, limit
 * @access  Public
 */
const getCoCommMembers = async (req, res, next) => {
  try {
    const { department, role, search, page = 1, limit = 20 } = req.query;

    const filter = {};

    if (department) {
      filter.department = department.toUpperCase();
    }

    if (role) {
      filter.role = role;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { rollNumber: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await CoCommMember.countDocuments(filter);
    const members = await CoCommMember.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    return ApiResponse.success(res, 'CoComm members fetched successfully', {
      members,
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
 * @desc    Get single CoComm member by ID
 * @route   GET /api/cocomm/:id
 * @access  Public
 */
const getCoCommMember = async (req, res, next) => {
  try {
    const member = await CoCommMember.findById(req.params.id);

    if (!member) {
      return ApiResponse.error(res, 'CoComm member not found', 404);
    }

    return ApiResponse.success(res, 'CoComm member fetched successfully', member);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new CoComm member
 * @route   POST /api/cocomm
 * @access  Private (Admin)
 */
const createCoCommMember = async (req, res, next) => {
  try {
    const member = await CoCommMember.create(req.body);

    return ApiResponse.success(
      res,
      'CoComm member created successfully',
      member,
      201
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a CoComm member
 * @route   PUT /api/cocomm/:id
 * @access  Private (Admin)
 */
const updateCoCommMember = async (req, res, next) => {
  try {
    const member = await CoCommMember.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!member) {
      return ApiResponse.error(res, 'CoComm member not found', 404);
    }

    return ApiResponse.success(res, 'CoComm member updated successfully', member);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a CoComm member
 * @route   DELETE /api/cocomm/:id
 * @access  Private (Admin)
 */
const deleteCoCommMember = async (req, res, next) => {
  try {
    const member = await CoCommMember.findById(req.params.id);

    if (!member) {
      return ApiResponse.error(res, 'CoComm member not found', 404);
    }

    await CoCommMember.findByIdAndDelete(req.params.id);

    return ApiResponse.success(res, 'CoComm member deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCoCommMembers,
  getCoCommMember,
  createCoCommMember,
  updateCoCommMember,
  deleteCoCommMember,
};
