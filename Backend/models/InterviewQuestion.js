const mongoose = require("mongoose");

const interviewQuestionSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    resumeFingerprint: {
      type: String,
      required: true
    },

    questions: [
      {
        question: {
          type: String,
          required: true,
          trim: true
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

        expectedTopics: {
          type: [String],
          default: []
        }
      }
    ],

    generatedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// Keep only one latest question set per student.
interviewQuestionSchema.index(
  { studentId: 1 },
  { unique: true }
);

const InterviewQuestion = mongoose.model(
  "InterviewQuestion",
  interviewQuestionSchema
);

module.exports = InterviewQuestion;