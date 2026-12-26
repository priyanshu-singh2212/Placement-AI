
const mongoose = require("mongoose");
const Job = require("../models/Job");

// CREATE JOB

const createJob = async (req, res) => {
  try {
    const {
      title,
      description,
      location,
      employmentType,
      salaryMin,
      salaryMax,
      requiredSkills,
      experienceRequired,
      educationRequired,
      applicationDeadline,
      resumeRequired,
      status
    } = req.body;

    if (!title || !description || !location || !employmentType) {
      return res.status(400).json({
        success: false,
        message:
          "Title, description, location and employment type are required"
      });
    }

    if (
      resumeRequired !== undefined &&
      typeof resumeRequired !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "resumeRequired must be true or false"
      });
    }

    const job = await Job.create({
      recruiterId: req.user._id,
      title,
      description,
      location,
      employmentType,
      salaryMin,
      salaryMax,
      requiredSkills,
      experienceRequired,
      educationRequired,
      applicationDeadline,
      resumeRequired:
        resumeRequired !== undefined ? resumeRequired : true,
      status: status || "Open"
    });

    return res.status(201).json({
      success: true,
      message: "Job created successfully",
      job
    });

  } catch (error) {
    console.error("Create job error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};


// GET RECRUITER'S OWN JOBS

const getRecruiterJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      recruiterId: req.user._id
    }).sort({
      createdAt: -1
    });

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs
    });

  } catch (error) {
    console.error("Get recruiter jobs error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};


// GET ALL OPEN JOBS

const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      status: "Open"
    })
      .populate("recruiterId", "name email")
      .sort({
        createdAt: -1
      });

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs
    });

  } catch (error) {
    console.error("Get all jobs error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};


// UPDATE RECRUITER'S OWN JOB

const updateJob = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Job ID"
      });
    }

    const allowedFields = [
      "title",
      "description",
      "location",
      "employmentType",
      "salaryMin",
      "salaryMax",
      "requiredSkills",
      "experienceRequired",
      "educationRequired",
      "applicationDeadline",
      "resumeRequired",
      "status"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update"
      });
    }

    if (
      updates.resumeRequired !== undefined &&
      typeof updates.resumeRequired !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "resumeRequired must be true or false"
      });
    }

    const job = await Job.findOneAndUpdate(
      {
        _id: id,
        recruiterId: req.user._id
      },
      {
        $set: updates
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you are not authorized to update it"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Job updated successfully",
      job
    });

  } catch (error) {
    console.error("Update job error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};


// DELETE RECRUITER'S OWN JOB

const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Job ID"
      });
    }

    const job = await Job.findOneAndDelete({
      _id: id,
      recruiterId: req.user._id
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you are not authorized to delete it"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Job deleted successfully",
      job
    });

  } catch (error) {
    console.error("Delete job error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};


// EXPORT FUNCTIONS

module.exports = {
  createJob,
  getRecruiterJobs,
  getAllJobs,
  updateJob,
  deleteJob
};
