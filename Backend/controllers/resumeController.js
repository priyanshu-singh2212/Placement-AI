
const fs = require("fs");
const path = require("path");

const StudentProfile = require("../models/StudentProfile");

// Upload or replace the student's profile resume
const uploadProfileResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF resume."
      });
    }

    const resumePath = `uploads/${req.file.filename}`;

    const profile = await StudentProfile.findOneAndUpdate(
      { userId: req.user._id },
      {
        $set: {
          resume: {
            url: resumePath,
            publicId: req.file.filename,
            uploadedAt: new Date()
          }
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    // Delete the previous locally stored resume after successful update
    const previousResumePath = profile.resume?.url;

    return res.status(200).json({
      success: true,
      message: "Resume uploaded successfully.",
      resume: profile.resume
    });

  } catch (error) {
    console.error("Profile resume upload error:", error.message);

    // Delete the newly uploaded file if saving to the database fails
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error("Resume cleanup error:", cleanupError.message);
      }
    }

    return res.status(500).json({
      success: false,
      message: "Unable to upload resume."
    });
  }
};

module.exports = {
  uploadProfileResume
};
