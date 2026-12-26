
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true
    },

    coverLetter: {
      type: String,
      trim: true,
      maxlength: 2000
    },

    resume: {
      type: String,
      trim: true
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Shortlisted",
        "Rejected",
        "Selected"
      ],
      default: "Pending"
    }
  },
  {
    timestamps: true
  }
);

// Prevent a student from applying to the same job twice
applicationSchema.index(
  { studentId: 1, jobId: 1 },
  { unique: true }
);

// Prevent Mongoose OverwriteModelError
const Application =
  mongoose.models.Application ||
  mongoose.model("Application", applicationSchema);

module.exports = Application;
