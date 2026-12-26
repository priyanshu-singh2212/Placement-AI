const mongoose = require("mongoose");

const recruiterProfileSchema = new mongoose.Schema(
  {

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

   
    companyName: {
      type: String,
      required: [true, "Company name is required"],
      trim: true
    },

    companyDescription: {
      type: String,
      trim: true,
      maxlength: 1000
    },

    companyWebsite: {
      type: String,
      trim: true
    },

    industry: {
      type: String,
      trim: true
    },

    companySize: {
      type: String,
      enum: [
        "1-10",
        "11-50",
        "51-200",
        "201-500",
        "501-1000",
        "1000+"
      ]
    },

    companyLocation: {
      type: String,
      trim: true
    },

    // Recruiter's personal/job information
    designation: {
      type: String,
      trim: true
    },

    phone: {
      type: String,
      trim: true
    },

    linkedin: {
      type: String,
      trim: true
    },

    // Company logo
    companyLogo: {
      url: String,
      publicId: String
    }
  },
  {
    timestamps: true
  }
);

const RecruiterProfile = mongoose.model(
  "RecruiterProfile",
  recruiterProfileSchema
);

module.exports = RecruiterProfile;