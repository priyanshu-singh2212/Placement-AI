
const express = require("express");

const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const {
  getAllUsers,
  getAllStudents,
  getAllRecruiters,
  getUserById,
  deleteUser,
  blockUser,
  unblockUser,
  getDashboardStats,
  createAdminInvitation,
  getPendingRecruiters,
  approveRecruiter,
  rejectRecruiter
} = require("../controllers/adminController");

const router = express.Router();

// ADMIN DASHBOARD
router.get(
  "/dashboard",
  authenticate,
  authorize("Admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to Admin Dashboard",
      user: req.user
    });
  }
);

// GET ALL USERS
router.get(
  "/users",
  authenticate,
  authorize("Admin"),
  getAllUsers
);

// GET ALL STUDENTS
router.get(
  "/students",
  authenticate,
  authorize("Admin"),
  getAllStudents
);

// GET ALL RECRUITERS
router.get(
  "/recruiters",
  authenticate,
  authorize("Admin"),
  getAllRecruiters
);

// GET INDIVIDUAL USER DETAILS
router.get(
  "/users/:id",
  authenticate,
  authorize("Admin"),
  getUserById
);

// DELETE USER
router.delete(
  "/users/:id",
  authenticate,
  authorize("Admin"),
  deleteUser
);

// BLOCK USER
router.put(
  "/users/:id/block",
  authenticate,
  authorize("Admin"),
  blockUser
);

// UNBLOCK USER
router.put(
  "/users/:id/unblock",
  authenticate,
  authorize("Admin"),
  unblockUser
);

// ADMIN DASHBOARD STATISTICS
router.get(
  "/stats",
  authenticate,
  authorize("Admin"),
  getDashboardStats
);

// CREATE ADMIN INVITATION (SUPER ADMIN ONLY)
router.post(
  "/invite-admin",
  authenticate,
  authorize("Admin"),
  createAdminInvitation
);

// GET PENDING RECRUITERS
router.get(
  "/pending-recruiters",
  authenticate,
  authorize("Admin"),
  getPendingRecruiters
);

// APPROVE RECRUITER
router.put(
  "/recruiters/:id/approve",
  authenticate,
  authorize("Admin"),
  approveRecruiter
);

// REJECT RECRUITER
router.put(
  "/recruiters/:id/reject",
  authenticate,
  authorize("Admin"),
  rejectRecruiter
);

module.exports = router;
