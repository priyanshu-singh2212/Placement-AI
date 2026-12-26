
const mongoose = require("mongoose");

const studentProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    phone: {
      type: String,
      trim: true
    },

    dateOfBirth: {
      type: Date
    },

    gender: {
      type: String,
      enum: ["Male", "Female", "Other", "Prefer not to say"]
    },

    location: {
      type: String,
      trim: true
    },

    education: [
      {
        degree: String,
        institution: String,
        fieldOfStudy: String,
        startYear: Number,
        endYear: Number,
        grade: String
      }
    ],

    skills: [
      {
        type: String,
        trim: true
      }
    ],

    experience: [
      {
        company: String,
        position: String,
        startDate: Date,
        endDate: Date,
        description: String,
        currentlyWorking: {
          type: Boolean,
          default: false
        }
      }
    ],

    projects: [
      {
        title: String,
        description: String,
        technologies: [String],
        projectLink: String
      }
    ],

    certifications: [
      {
        name: String,
        issuer: String,
        issueDate: Date,
        certificateLink: String
      }
    ],

    resume: {
      url: String,
      publicId: String,
      uploadedAt: Date
    },

    profileImage: {
      url: String,
      publicId: String
    },

    bio: {
      type: String,
      trim: true,
      maxlength: 500
    },

    linkedin: String,
    github: String,
    portfolio: String
  },
  {
    timestamps: true
  }
);

const StudentProfile = mongoose.model(
  "StudentProfile",
  studentProfileSchema
);

module.exports = StudentProfile;