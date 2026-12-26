
const express = require("express");

const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");
const validatePdf = require("../middleware/validatePdfMiddleware");

const {
  getStudentProfile,
  updateStudentProfile
} = require("../controllers/StudentController");

const {
  applyForJob,
  getMyApplications
} = require("../controllers/applicationController");

const {
  uploadProfileResume
} = require("../controllers/resumeController");

const {
  getJobRecommendations
} = require("../controllers/jobRecommendationController");

const router = express.Router();


// ==========================================
// STUDENT DASHBOARD
// ==========================================

router.get(
  "/dashboard",
  authenticate,
  authorize("Student"),
  (req, res) => {
    return res.status(200).json({
      success: true,
      message: "Welcome to Student Dashboard",
      user: req.user
    });
  }
);


// ==========================================
// GET STUDENT PROFILE
// ==========================================

router.get(
  "/profile",
  authenticate,
  authorize("Student"),
  getStudentProfile
);


// ==========================================
// CREATE / UPDATE STUDENT PROFILE
// ==========================================

router.put(
  "/profile",
  authenticate,
  authorize("Student"),
  updateStudentProfile
);


// ==========================================
// UPLOAD STUDENT PROFILE RESUME
// ==========================================

router.post(
  "/resume",
  authenticate,
  authorize("Student"),
  upload.single("resume"),
  validatePdf,
  uploadProfileResume
);


// ==========================================
// GET PERSONALIZED JOB RECOMMENDATIONS
// ==========================================

router.get(
  "/recommendations",
  authenticate,
  authorize("Student"),
  getJobRecommendations
);


// ==========================================
// APPLY FOR A JOB WITH OPTIONAL RESUME
// ==========================================

router.post(
  "/applications",
  authenticate,
  authorize("Student"),
  upload.single("resume"),
  validatePdf,
  applyForJob
);


// ==========================================
// GET STUDENT'S OWN APPLICATIONS
// ==========================================

router.get(
  "/applications",
  authenticate,
  authorize("Student"),
  getMyApplications
);


module.exports = router;
