
const express = require("express");

const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const {
  testGemini,
  analyzeResume,
  getResumeAnalysis,
  generateInterviewQuestions,
  getInterviewQuestions,
  startMockInterview,
  submitMockInterviewAnswer,
  getMockInterviewHistory,
  getMockInterviewById
} = require("../controllers/aiController");

const {
  getJobRecommendations
} = require("../controllers/jobRecommendationController");

const router = express.Router();

router.get(
  "/test",
  authenticate,
  authorize("Admin"),
  testGemini
);

router.post(
  "/resume-analysis",
  authenticate,
  authorize("Student"),
  analyzeResume
);

router.get(
  "/resume-analysis",
  authenticate,
  authorize("Student"),
  getResumeAnalysis
);

router.post(
  "/interview-questions",
  authenticate,
  authorize("Student"),
  generateInterviewQuestions
);

router.get(
  "/interview-questions",
  authenticate,
  authorize("Student"),
  getInterviewQuestions
);

router.post(
  "/mock-interview",
  authenticate,
  authorize("Student"),
  startMockInterview
);

router.post(
  "/mock-interview/:interviewId/questions/:questionId/answer",
  authenticate,
  authorize("Student"),
  submitMockInterviewAnswer
);

router.get(
  "/mock-interview",
  authenticate,
  authorize("Student"),
  getMockInterviewHistory
);

router.get(
  "/mock-interview/:interviewId",
  authenticate,
  authorize("Student"),
  getMockInterviewById
);

router.get(
  "/job-recommendations",
  authenticate,
  authorize("Student"),
  getJobRecommendations
);

module.exports = router;
