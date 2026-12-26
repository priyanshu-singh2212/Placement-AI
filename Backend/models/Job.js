
const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true
    },

    description: {
      type: String,
      required: [true, "Job description is required"],
      trim: true
    },

    location: {
      type: String,
      required: [true, "Job location is required"],
      trim: true
    },

    employmentType: {
      type: String,
      enum: [
        "Full-time",
        "Part-time",
        "Internship",
        "Contract"
      ],
      required: true
    },

    salaryMin: {
      type: Number,
      min: 0
    },

    salaryMax: {
      type: Number,
      min: 0
    },

    requiredSkills: [
      {
        type: String,
        trim: true
      }
    ],

    experienceRequired: {
      type: String,
      trim: true
    },

    educationRequired: {
      type: String,
      trim: true
    },

    applicationDeadline: {
      type: Date
    },

    resumeRequired: {
      type: Boolean,
      default: true
    },

    status: {
      type: String,
      enum: ["Open", "Closed", "Draft"],
      default: "Open"
    }
  },
  {
    timestamps: true
  }
);

const Job = mongoose.model("Job", jobSchema);

module.exports = Job;
