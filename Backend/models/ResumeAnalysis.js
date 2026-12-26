
const mongoose = require("mongoose");

const resumeAnalysisSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    resumeFingerprint: {
      type: String,
      required: true
    },

    atsScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },

    summary: {
      type: String,
      required: true,
      trim: true
    },

    technicalSkills: {
      type: [String],
      default: []
    },

    softSkills: {
      type: [String],
      default: []
    },

    strengths: {
      type: [String],
      default: []
    },

    weaknesses: {
      type: [String],
      default: []
    },

    missingInformation: {
      type: [String],
      default: []
    },

    improvementSuggestions: {
      type: [String],
      default: []
    },

    analyzedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

const ResumeAnalysis = mongoose.model(
  "ResumeAnalysis",
  resumeAnalysisSchema
);

module.exports = ResumeAnalysis;
