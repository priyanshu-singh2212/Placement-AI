const express = require("express");

const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const recruiterApprovalMiddleware = require("../middleware/recruiterApprovalMiddleware");

const {
  getRecruiterProfile,
  updateRecruiterProfile
} = require("../controllers/recruiterController");

const {
  createJob,
  getRecruiterJobs
} = require("../controllers/jobController");

const {
  getJobApplicants,
  updateApplicationStatus,
  downloadApplicationResume
} = require("../controllers/applicationController");

const router = express.Router();

router.get(
  "/dashboard",
  authenticate,
  authorize("Recruiter"),
  recruiterApprovalMiddleware,
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to Recruiter Dashboard",
      user: req.user
    });
  }
);

router.get(
  "/profile",
  authenticate,
  authorize("Recruiter"),
  getRecruiterProfile
);

router.put(
  "/profile",
  authenticate,
  authorize("Recruiter"),
  updateRecruiterProfile
);

router.post(
  "/jobs",
  authenticate,
  authorize("Recruiter"),
  recruiterApprovalMiddleware,
  createJob
);

router.get(
  "/jobs",
  authenticate,
  authorize("Recruiter"),
  recruiterApprovalMiddleware,
  getRecruiterJobs
);

router.get(
  "/jobs/:jobId/applicants",
  authenticate,
  authorize("Recruiter"),
  recruiterApprovalMiddleware,
  getJobApplicants
);

router.get(
  "/applications/:applicationId/resume",
  authenticate,
  authorize("Recruiter"),
  recruiterApprovalMiddleware,
  downloadApplicationResume
);

router.put(
  "/applications/:applicationId/status",
  authenticate,
  authorize("Recruiter"),
  recruiterApprovalMiddleware,
  updateApplicationStatus
);

module.exports = router;