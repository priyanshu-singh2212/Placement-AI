
const mongoose = require("mongoose");
const RecruiterProfile = require("../models/RecruiterProfile");


// ==========================================
// GET RECRUITER PROFILE
// ==========================================

const getRecruiterProfile = async (req, res) => {
  try {
    const profile = await RecruiterProfile.findOne({
      userId: req.user._id
    }).populate("userId", "name email role");

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Recruiter profile not found"
      });
    }

    return res.status(200).json({
      success: true,
      profile
    });

  } catch (error) {
    console.error("Get recruiter profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve recruiter profile"
    });
  }
};


// ==========================================
// UPDATE RECRUITER PROFILE
// ==========================================

const updateRecruiterProfile = async (req, res) => {
  try {
    const {
      companyName,
      companyDescription,
      companyWebsite,
      industry,
      companySize,
      companyLocation,
      designation,
      phone,
      linkedin
    } = req.body;

    // Company name is required
    if (
      typeof companyName !== "string" ||
      !companyName.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Company name is required"
      });
    }

    const profileData = {
      userId: req.user._id,
      companyName: companyName.trim(),
      companyDescription,
      companyWebsite,
      industry,
      companySize,
      companyLocation,
      designation,
      phone,
      linkedin
    };

    const profile = await RecruiterProfile.findOneAndUpdate(
      {
        userId: req.user._id
      },
      {
        $set: profileData
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    ).populate("userId", "name email role");

    return res.status(200).json({
      success: true,
      message: "Recruiter profile updated successfully",
      profile
    });

  } catch (error) {
    console.error("Update recruiter profile error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Recruiter profile already exists"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update recruiter profile"
    });
  }
};


module.exports = {
  getRecruiterProfile,
  updateRecruiterProfile
};
