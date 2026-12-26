const mongoose = require("mongoose");

const jobRecommendationSchema = new mongoose.Schema(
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

    matchScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },

    matchedSkills: {
      type: [String],
      default: []
    },

    missingSkills: {
      type: [String],
      default: []
    },

    explanation: {
      type: String,
      required: true,
      trim: true
    },

    generatedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

jobRecommendationSchema.index(
  { studentId: 1, jobId: 1 },
  { unique: true }
);

const JobRecommendation = mongoose.model(
  "JobRecommendation",
  jobRecommendationSchema
);

module.exports = JobRecommendation;