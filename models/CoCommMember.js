const mongoose = require('mongoose');

const coCommMemberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    phone: {
      type: String,
      trim: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      uppercase: true,
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
      enum: {
        values: [
          'President',
          'Vice President',
          'Secretary',
          'Joint Secretary',
          'Treasurer',
          'Technical Head',
          'Creative Head',
          'PR Head',
          'Event Coordinator',
          'Member',
        ],
        message: '{VALUE} is not a valid CoComm role',
      },
    },
    year: {
      type: Number,
      required: [true, 'Year is required'],
      min: [1, 'Year must be between 1 and 4'],
      max: [4, 'Year must be between 1 and 4'],
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      unique: true,
      trim: true,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
coCommMemberSchema.index({ department: 1 });
coCommMemberSchema.index({ role: 1 });
coCommMemberSchema.index({ name: 'text', rollNumber: 'text' });

module.exports = mongoose.model('CoCommMember', coCommMemberSchema);
