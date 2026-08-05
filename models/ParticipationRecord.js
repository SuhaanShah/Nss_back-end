const mongoose = require('mongoose');

const participationRecordSchema = new mongoose.Schema(
  {
    volunteer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Volunteer',
      required: [true, 'Volunteer reference is required'],
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event reference is required'],
    },
    attended: {
      type: Boolean,
      default: false,
    },
    remarks: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index — one record per volunteer per event
participationRecordSchema.index({ volunteer: 1, event: 1 }, { unique: true });

module.exports = mongoose.model('ParticipationRecord', participationRecordSchema);
