
const express = require("express");

const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const recruiterApproval = require("../middleware/recruiterApprovalMiddleware");

const {
  createJob,
  getRecruiterJobs,
  getAllJobs,
  updateJob,
  deleteJob
} = require("../controllers/jobController");

const router = express.Router();


// ==========================================
// CREATE JOB (APPROVED RECRUITER ONLY)
// ==========================================

router.post(
  "/",
  authenticate,
  authorize("Recruiter"),
  recruiterApproval,
  createJob
);


// ==========================================
// GET RECRUITER'S OWN JOBS
// (APPROVED RECRUITER ONLY)
// ==========================================

router.get(
  "/recruiter",
  authenticate,
  authorize("Recruiter"),
  recruiterApproval,
  getRecruiterJobs
);


// ==========================================
// GET ALL OPEN JOBS (STUDENT)
// ==========================================

router.get(
  "/",
  authenticate,
  authorize("Student"),
  getAllJobs
);


// ==========================================
// UPDATE RECRUITER'S OWN JOB
// (APPROVED RECRUITER ONLY)
// ==========================================

router.put(
  "/:id",
  authenticate,
  authorize("Recruiter"),
  recruiterApproval,
  updateJob
);


// ==========================================
// DELETE RECRUITER'S OWN JOB
// (APPROVED RECRUITER ONLY)
// ==========================================

router.delete(
  "/:id",
  authenticate,
  authorize("Recruiter"),
  recruiterApproval,
  deleteJob
);


module.exports = router;
