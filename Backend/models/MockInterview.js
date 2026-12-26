
const mongoose = require("mongoose");

const mockInterviewSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    resumeFingerprint: {
      type: String,
      required: true
    },

    status: {
      type: String,
      enum: ["In Progress", "Completed"],
      default: "In Progress"
    },

    questions: [
      {
        question: {
          type: String,
          required: true
        },

        category: {
          type: String,
          enum: [
            "Technical",
            "Behavioral",
            "Project",
            "Experience",
            "Situational"
          ],
          required: true
        },

        difficulty: {
          type: String,
          enum: ["Easy", "Medium", "Hard"],
          default: "Medium"
        },

        answer: {
          type: String,
          default: ""
        },

        feedback: {
          type: String,
          default: ""
        },

        score: {
          type: Number,
          min: 0,
          max: 100,
          default: null
        },

        strengths: {
          type: [String],
          default: []
        },

        improvements: {
          type: [String],
          default: []
        },

        answeredAt: {
          type: Date,
          default: null
        }
      }
    ],

    overallScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },

    completedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

const MockInterview = mongoose.model(
  "MockInterview",
  mockInterviewSchema
);

module.exports = MockInterview;
