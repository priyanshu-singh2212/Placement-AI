const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");

const Application = require("../models/Application");
const Job = require("../models/Job");
const User = require("../models/user");

// ==========================================
// STUDENT APPLIES FOR A JOB
// ==========================================

const applyForJob = async (req, res) => {
  try {
    const { jobId, coverLetter } = req.body;

    if (!jobId || !mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: "A valid Job ID is required"
      });
    }

    if (
      coverLetter !== undefined &&
      (typeof coverLetter !== "string" || coverLetter.length > 2000)
    ) {
      return res.status(400).json({
        success: false,
        message: "Cover letter must be a string of maximum 2000 characters"
      });
    }

    const job = await Job.findOne({
      _id: jobId,
      status: "Open"
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or applications are closed"
      });
    }

    const recruiter = await User.findOne({
      _id: job.recruiterId,
      role: "Recruiter"
    }).select("approvalStatus isApproved isBlocked");

    if (
      !recruiter ||
      recruiter.isBlocked ||
      recruiter.approvalStatus !== "Approved" ||
      recruiter.isApproved !== true
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot apply for a job posted by an unapproved recruiter"
      });
    }

    const existingApplication = await Application.findOne({
      studentId: req.user._id,
      jobId
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job"
      });
    }

    const resumeRequired = job.resumeRequired !== false;

    if (resumeRequired && !req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload your resume to apply for this job"
      });
    }

    const resumePath = req.file
      ? `uploads/${req.file.filename}`
      : undefined;

    const application = await Application.create({
      studentId: req.user._id,
      jobId,
      coverLetter,
      resume: resumePath
    });

    return res.status(201).json({
      success: true,
      message: "Job application submitted successfully",
      application
    });

  } catch (error) {
    console.error("Apply for job error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};


// ==========================================
// STUDENT GETS THEIR OWN APPLICATIONS
// ==========================================

const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      studentId: req.user._id
    })
      .populate("jobId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });

  } catch (error) {
    console.error("Get applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};


// ==========================================
// RECRUITER GETS APPLICANTS FOR THEIR JOBS
// ==========================================

const getJobApplicants = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Job ID"
      });
    }

    const job = await Job.findOne({
      _id: jobId,
      recruiterId: req.user._id
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you are not authorized to view applicants"
      });
    }

    const applications = await Application.find({ jobId })
      .populate("studentId", "-password")
      .populate("jobId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      job,
      applications
    });

  } catch (error) {
    console.error("Get job applicants error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};


// ==========================================
// RECRUITER UPDATES APPLICATION STATUS
// ==========================================

const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Application ID"
      });
    }

    const allowedStatuses = [
      "Pending",
      "Shortlisted",
      "Rejected",
      "Selected"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Allowed values: Pending, Shortlisted, Rejected, Selected"
      });
    }

    const application = await Application.findById(applicationId)
      .populate("jobId");

    if (!application || !application.jobId) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    if (
      application.jobId.recruiterId.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this application"
      });
    }

    application.status = status;
    await application.save();

    return res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      application
    });

  } catch (error) {
    console.error("Update application status error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};


// ==========================================
// RECRUITER DOWNLOADS APPLICANT RESUME
// ==========================================

const downloadApplicationResume = async (req, res) => {
  try {
    const { applicationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Application ID"
      });
    }

    const application = await Application.findById(applicationId)
      .populate("jobId");

    if (!application || !application.jobId) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    // Verify that the logged-in recruiter owns this job.
    if (
      application.jobId.recruiterId.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to download this resume"
      });
    }

    if (!application.resume) {
      return res.status(404).json({
        success: false,
        message: "No resume was uploaded for this application"
      });
    }

    // Use only the stored filename, not the stored directory path.
    const filename = path.basename(application.resume);

    const uploadDirectory = path.resolve(process.cwd(), "uploads");
    const filePath = path.resolve(uploadDirectory, filename);

    // Ensure the resolved path remains inside the uploads directory.
    if (!filePath.startsWith(uploadDirectory + path.sep)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resume file path"
      });
    }

    // Check that the resume exists and is a file.
    let fileStats;

    try {
      fileStats = await fs.promises.stat(filePath);
    } catch (error) {
      if (error.code === "ENOENT") {
        return res.status(404).json({
          success: false,
          message: "Resume file not found on the server"
        });
      }
      throw error;
    }

    if (!fileStats.isFile()) {
      return res.status(404).json({
        success: false,
        message: "Resume file not found"
      });
    }

    return res.download(filePath, filename, (error) => {
      if (error) {
        console.error("Resume download error:", error);

        if (!res.headersSent) {
          res.status(500).json({
            success: false,
            message: "Failed to download resume"
          });
        }
      }
    });

  } catch (error) {
    console.error("Download resume error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Failed to download resume"
      });
    }
  }
};


// ==========================================
// EXPORT CONTROLLER FUNCTIONS
// ==========================================

module.exports = {
  applyForJob,
  getMyApplications,
  getJobApplicants,
  updateApplicationStatus,
  downloadApplicationResume
};