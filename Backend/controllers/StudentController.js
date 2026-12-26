
const StudentProfile = require("../models/StudentProfile");

const getStudentProfile = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({
      userId: req.user._id
    }).populate("userId", "name email role");

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found"
      });
    }

    return res.status(200).json({
      success: true,
      profile
    });
  } catch (error) {
    console.error("Get student profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

const updateStudentProfile = async (req, res) => {
  try {
    const {
      phone,
      dateOfBirth,
      gender,
      location,
      education,
      skills,
      experience,
      projects,
      certifications,
      bio,
      linkedin,
      github,
      portfolio
    } = req.body;

    const profileData = {
      userId: req.user._id,
      phone,
      dateOfBirth,
      gender,
      location,
      education,
      skills,
      experience,
      projects,
      certifications,
      bio,
      linkedin,
      github,
      portfolio
    };

    const profile = await StudentProfile.findOneAndUpdate(
      { userId: req.user._id },
      { $set: profileData },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    ).populate("userId", "name email role");

    return res.status(200).json({
      success: true,
      message: "Student profile updated successfully",
      profile
    });
  } catch (error) {
    console.error("Update student profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

module.exports = {
  getStudentProfile,
  updateStudentProfile
};
