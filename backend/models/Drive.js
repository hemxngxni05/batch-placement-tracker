const mongoose = require('mongoose');

const driveSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    ctc: {
      type: Number, // in LPA (e.g., 12.5)
      required: true,
    },
    minCgpa: {
      type: Number,
      default: 0,
    },
    eligibleBranches: {
      type: [String],
      default: ['CSE', 'DSAI', 'ECE'],
    },
    deadline: {
      type: Date,
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Drive', driveSchema);