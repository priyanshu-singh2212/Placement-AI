const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const mongoose = require("mongoose");

const User = require("../models/user");
const RecruiterProfile = require("../models/RecruiterProfile");
const AdminInvitation = require("../models/adminInvitation");
const generateToken = require("../utils/generateToken");

// Validate email format
const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// Register Student
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid name, email and password"
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required"
      });
    }

    if (cleanName.length < 2 || cleanName.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 50 characters"
      });
    }

    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address"
      });
    }

    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 8 and 128 characters"
      });
    }

    const existingUser = await User.findOne({
      email: cleanEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Public student registration always creates a Student.
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      role: "Student",
      isSuperAdmin: false
    });

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: "Student registered successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        approvalStatus: user.approvalStatus,
        isApproved: user.isApproved
      }
    });

  } catch (error) {
    console.error("REGISTER ERROR:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists"
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error during registration"
    });
  }
};


// Register Recruiter
const registerRecruiter = async (req, res) => {
  let session;

  try {
    const {
      name,
      email,
      password,
      companyName,
      companyDescription,
      companyWebsite,
      industry,
      companySize,
      companyLocation,
      designation,
      phone,
      linkedin
    } = req.body || {};

    // Validate required fields
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      typeof companyName !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password and company name are required"
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanCompanyName = companyName.trim();

    if (
      !cleanName ||
      !cleanEmail ||
      !password ||
      !cleanCompanyName
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password and company name are required"
      });
    }

    // Validate name
    if (cleanName.length < 2 || cleanName.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 50 characters"
      });
    }

    // Validate email
    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address"
      });
    }

    // Validate password
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 8 and 128 characters"
      });
    }

    // Validate company name
    if (cleanCompanyName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Company name cannot exceed 100 characters"
      });
    }

    // Validate optional text fields
    const optionalFields = {
      companyDescription,
      companyWebsite,
      industry,
      companyLocation,
      designation,
      phone,
      linkedin
    };

    for (const [field, value] of Object.entries(optionalFields)) {
      if (value !== undefined && typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: `${field} must be a string`
        });
      }
    }

    // Validate company size against the schema enum
    const allowedCompanySizes = [
      "1-10",
      "11-50",
      "51-200",
      "201-500",
      "501-1000",
      "1000+"
    ];

    if (
      companySize !== undefined &&
      companySize !== "" &&
      !allowedCompanySizes.includes(companySize)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid company size"
      });
    }

    // Check whether email is already registered
    const existingUser = await User.findOne({
      email: cleanEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Create User and RecruiterProfile in one transaction.
    session = await mongoose.startSession();

    let createdUser = null;

    await session.withTransaction(async () => {
      const users = await User.create(
        [
          {
            name: cleanName,
            email: cleanEmail,
            password: hashedPassword,
            role: "Recruiter",
            isSuperAdmin: false,
            isBlocked: false,
            approvalStatus: "Pending",
            isApproved: false
          }
        ],
        { session }
      );

      createdUser = users[0];

      await RecruiterProfile.create(
        [
          {
            userId: createdUser._id,
            companyName: cleanCompanyName,
            companyDescription: companyDescription?.trim() || "",
            companyWebsite: companyWebsite?.trim() || "",
            industry: industry?.trim() || "",
            companySize: companySize || undefined,
            companyLocation: companyLocation?.trim() || "",
            designation: designation?.trim() || "",
            phone: phone?.trim() || "",
            linkedin: linkedin?.trim() || ""
          }
        ],
        { session }
      );
    });

    const token = generateToken(createdUser);

    return res.status(201).json({
      success: true,
      message: "Recruiter account registered successfully. Your account is awaiting Admin approval.",
      token,
      user: {
        id: createdUser._id,
        name: createdUser.name,
        email: createdUser.email,
        role: createdUser.role,
        approvalStatus: createdUser.approvalStatus,
        isApproved: createdUser.isApproved
      }
    });

  } catch (error) {
    console.error("RECRUITER REGISTER ERROR:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists"
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error during recruiter registration"
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};


// Login User
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password"
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address"
      });
    }

    const user = await User.findOne({
      email: cleanEmail
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked. Please contact the administrator."
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isSuperAdmin: user.isSuperAdmin,
        approvalStatus: user.approvalStatus,
        isApproved: user.isApproved
      }
    });

  } catch (error) {
    console.error("LOGIN ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error during login"
    });
  }
};


// Accept Admin Invitation
const acceptAdminInvitation = async (req, res) => {
  const { name, password, token } = req.body || {};

  let session;

  try {
    if (
      typeof name !== "string" ||
      typeof password !== "string" ||
      typeof token !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, password and invitation token are required"
      });
    }

    const cleanName = name.trim();

    if (cleanName.length < 2 || cleanName.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 50 characters"
      });
    }

    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 8 and 128 characters"
      });
    }

    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired invitation"
      });
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const hashedPassword = await bcrypt.hash(password, 10);

    session = await mongoose.startSession();

    let createdUser = null;

    await session.withTransaction(async () => {
      const now = new Date();

      // Atomically claim an unused, unexpired invitation.
      const invitation = await AdminInvitation.findOneAndUpdate(
        {
          tokenHash,
          usedAt: null,
          expiresAt: { $gt: now }
        },
        {
          $set: { usedAt: now }
        },
        {
          new: true,
          session
        }
      );

      if (!invitation) {
        const error = new Error("INVALID_INVITATION");
        error.code = "INVALID_INVITATION";
        throw error;
      }

      // Use the email stored in the invitation.
      const existingUser = await User.findOne({
        email: invitation.email
      }).session(session);

      if (existingUser) {
        const error = new Error("EMAIL_ALREADY_REGISTERED");
        error.code = "EMAIL_ALREADY_REGISTERED";
        throw error;
      }

      const users = await User.create(
        [
          {
            name: cleanName,
            email: invitation.email,
            password: hashedPassword,
            role: "Admin",
            isSuperAdmin: false,
            isBlocked: false,
            approvalStatus: "Approved",
            isApproved: true
          }
        ],
        { session }
      );

      createdUser = users[0];
    });

    const jwtToken = generateToken(createdUser);

    return res.status(201).json({
      success: true,
      message: "Admin account created successfully",
      token: jwtToken,
      user: {
        id: createdUser._id,
        name: createdUser.name,
        email: createdUser.email,
        role: createdUser.role,
        isSuperAdmin: createdUser.isSuperAdmin,
        approvalStatus: createdUser.approvalStatus,
        isApproved: createdUser.isApproved
      }
    });

  } catch (error) {
    console.error("ADMIN INVITATION ACCEPT ERROR:", error.message);

    if (error.code === "INVALID_INVITATION") {
      return res.status(400).json({
        success: false,
        message: "Invitation is invalid, expired or already used"
      });
    }

    if (
      error.code === "EMAIL_ALREADY_REGISTERED" ||
      error.code === 11000
    ) {
      return res.status(409).json({
        success: false,
        message: "An account with this invited email already exists"
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while accepting Admin invitation"
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};


module.exports = {
  registerUser,
  registerRecruiter,
  loginUser,
  acceptAdminInvitation
};