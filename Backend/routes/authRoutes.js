const express = require("express");
const router = express.Router();

const {
  registerUser,
  registerRecruiter,
  loginUser,
  acceptAdminInvitation
} = require("../controllers/authController");

// Public Student registration
router.post("/register", registerUser);

// Public Recruiter registration
router.post("/register-recruiter", registerRecruiter);

// Login for all account types
router.post("/login", loginUser);

// Accept invitation and create an Admin account
router.post("/accept-admin-invitation", acceptAdminInvitation);

module.exports = router;