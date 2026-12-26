
const mongoose = require("mongoose");
const crypto = require("crypto");

const User = require("../models/user");
const Job = require("../models/Job");
const Application = require("../models/application");
const StudentProfile = require("../models/StudentProfile");
const AdminInvitation = require("../models/adminInvitation");

// Check whether logged-in user is Super Admin
const isSuperAdmin = (req) => {
  return (
    req.user &&
    req.user.role === "Admin" &&
    req.user.isSuperAdmin === true
  );
};

// Create Admin invitation (Super Admin only)
const createAdminInvitation = async (req, res) => {
  try {
    if (!isSuperAdmin(req)) {
      return res.status(403).json({
        success: false,
        message: "Only the Super Admin can invite new Admins"
      });
    }

    const { email } = req.body || {};

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide an email address"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address"
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists"
      });
    }

    // Invalidate previous unused invitations
    await AdminInvitation.deleteMany({
      email: normalizedEmail,
      usedAt: null
    });

    // Generate secure invitation token
    const invitationToken = crypto.randomBytes(32).toString("hex");

    // Store only token hash
    const tokenHash = crypto
      .createHash("sha256")
      .update(invitationToken)
      .digest("hex");

    // Invitation expires after 24 hours
    const expiresAt = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    );

    await AdminInvitation.create({
      email: normalizedEmail,
      tokenHash,
      invitedBy: req.user._id,
      expiresAt
    });

    const frontendUrl = (
      process.env.FRONTEND_URL || "http://localhost:3000"
    ).replace(/\/+$/, "");

    const invitationLink =
      `${frontendUrl}/accept-admin-invitation?token=${invitationToken}`;

    return res.status(201).json({
      success: true,
      message: "Admin invitation created successfully",
      invitation: {
        email: normalizedEmail,
        expiresAt,
        invitationLink
      }
    });

  } catch (error) {
    console.error("Create Admin invitation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create Admin invitation"
    });
  }
};


// Get all registered users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users
    });

  } catch (error) {
    console.error("Get users error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve users"
    });
  }
};


// Get all students
const getAllStudents = async (req, res) => {
  try {
    const students = await User.find({ role: "Student" })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: students.length,
      students
    });

  } catch (error) {
    console.error("Get students error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve student data"
    });
  }
};


// Get all recruiters
const getAllRecruiters = async (req, res) => {
  try {
    const recruiters = await User.find({ role: "Recruiter" })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: recruiters.length,
      recruiters
    });

  } catch (error) {
    console.error("Get recruiters error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve recruiter data"
    });
  }
};


// Get individual user by ID
const getUserById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    const user = await User.findById(req.params.id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      user
    });

  } catch (error) {
    console.error("Get user details error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve user details"
    });
  }
};


// Delete user and related records
const deleteUser = async (req, res) => {
  let session;

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete your own account"
      });
    }

    if (user.isSuperAdmin === true) {
      return res.status(403).json({
        success: false,
        message: "The Super Admin account cannot be deleted"
      });
    }

    if (user.role === "Admin" && !isSuperAdmin(req)) {
      return res.status(403).json({
        success: false,
        message: "Only the Super Admin can delete an Admin account"
      });
    }

    if (user.role === "Admin") {
      const adminCount = await User.countDocuments({
        role: "Admin"
      });

      if (adminCount <= 1) {
        return res.status(403).json({
          success: false,
          message: "The last admin account cannot be deleted"
        });
      }
    }

    session = await mongoose.startSession();

    await session.withTransaction(async () => {
      let recruiterJobIds = [];

      if (user.role === "Recruiter") {
        const recruiterJobs = await Job.find({
          recruiterId: user._id
        })
          .select("_id")
          .session(session);

        recruiterJobIds = recruiterJobs.map(job => job._id);
      }

      const applicationConditions = [
        { studentId: user._id }
      ];

      if (recruiterJobIds.length > 0) {
        applicationConditions.push({
          jobId: { $in: recruiterJobIds }
        });
      }

      await Application.deleteMany({
        $or: applicationConditions
      }).session(session);

      if (user.role === "Recruiter") {
        await Job.deleteMany({
          recruiterId: user._id
        }).session(session);
      }

      if (user.role === "Student") {
        await StudentProfile.deleteOne({
          userId: user._id
        }).session(session);
      }

      await User.deleteOne({
        _id: user._id
      }).session(session);
    });

    return res.status(200).json({
      success: true,
      message: `${user.role} account and related records deleted successfully`
    });

  } catch (error) {
    console.error("Delete user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete user"
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};


// Block user
const blockUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot block your own account"
      });
    }

    if (user.role === "Admin" || user.isSuperAdmin === true) {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot be blocked"
      });
    }

    if (user.isBlocked === true) {
      return res.status(400).json({
        success: false,
        message: "User is already blocked"
      });
    }

    user.isBlocked = true;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "User blocked successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isBlocked: user.isBlocked
      }
    });

  } catch (error) {
    console.error("Block user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to block user"
    });
  }
};


// Unblock user
const unblockUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (user.role === "Admin" || user.isSuperAdmin === true) {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot be unblocked through this endpoint"
      });
    }

    if (user.isBlocked !== true) {
      return res.status(400).json({
        success: false,
        message: "User is not blocked"
      });
    }

    user.isBlocked = false;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "User unblocked successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isBlocked: user.isBlocked
      }
    });

  } catch (error) {
    console.error("Unblock user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to unblock user"
    });
  }
};


// Get Admin Dashboard Statistics
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalStudents,
      totalRecruiters,
      totalAdmins,
      totalBlockedUsers,
      totalJobs,
      openJobs,
      closedJobs,
      draftJobs,
      totalApplications,
      pendingApplications,
      shortlistedApplications,
      rejectedApplications,
      selectedApplications,
      pendingRecruiters,
      approvedRecruiters,
      rejectedRecruiters
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "Student" }),
      User.countDocuments({ role: "Recruiter" }),
      User.countDocuments({ role: "Admin" }),
      User.countDocuments({ isBlocked: true }),
      Job.countDocuments(),
      Job.countDocuments({ status: "Open" }),
      Job.countDocuments({ status: "Closed" }),
      Job.countDocuments({ status: "Draft" }),
      Application.countDocuments(),
      Application.countDocuments({ status: "Pending" }),
      Application.countDocuments({ status: "Shortlisted" }),
      Application.countDocuments({ status: "Rejected" }),
      Application.countDocuments({ status: "Selected" }),
      User.countDocuments({
        role: "Recruiter",
        approvalStatus: "Pending"
      }),
      User.countDocuments({
        role: "Recruiter",
        approvalStatus: "Approved"
      }),
      User.countDocuments({
        role: "Recruiter",
        approvalStatus: "Rejected"
      })
    ]);

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics fetched successfully",
      stats: {
        users: {
          total: totalUsers,
          students: totalStudents,
          recruiters: totalRecruiters,
          admins: totalAdmins,
          blocked: totalBlockedUsers
        },
        recruiters: {
          pending: pendingRecruiters,
          approved: approvedRecruiters,
          rejected: rejectedRecruiters
        },
        jobs: {
          total: totalJobs,
          open: openJobs,
          closed: closedJobs,
          draft: draftJobs
        },
        applications: {
          total: totalApplications,
          pending: pendingApplications,
          shortlisted: shortlistedApplications,
          rejected: rejectedApplications,
          selected: selectedApplications
        }
      }
    });

  } catch (error) {
    console.error("Dashboard statistics error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics"
    });
  }
};


// Get all pending recruiters
const getPendingRecruiters = async (req, res) => {
  try {
    const recruiters = await User.find({
      role: "Recruiter",
      $or: [
        { approvalStatus: "Pending" },
        { approvalStatus: { $exists: false } }
      ]
    })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: recruiters.length,
      recruiters
    });

  } catch (error) {
    console.error("Get pending recruiters error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve pending recruiters"
    });
  }
};


// Approve recruiter
const approveRecruiter = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid recruiter ID"
      });
    }

    const recruiter = await User.findOne({
      _id: id,
      role: "Recruiter"
    });

    if (!recruiter) {
      return res.status(404).json({
        success: false,
        message: "Recruiter not found"
      });
    }

    if (recruiter.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Blocked recruiters cannot be approved"
      });
    }

    if (
      recruiter.approvalStatus === "Approved" &&
      recruiter.isApproved === true
    ) {
      return res.status(400).json({
        success: false,
        message: "Recruiter is already approved"
      });
    }

    recruiter.approvalStatus = "Approved";
    await recruiter.save();

    return res.status(200).json({
      success: true,
      message: "Recruiter approved successfully",
      recruiter: {
        id: recruiter._id,
        name: recruiter.name,
        email: recruiter.email,
        role: recruiter.role,
        approvalStatus: recruiter.approvalStatus,
        isApproved: recruiter.isApproved
      }
    });

  } catch (error) {
    console.error("Approve recruiter error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to approve recruiter"
    });
  }
};


// Reject recruiter
const rejectRecruiter = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid recruiter ID"
      });
    }

    const recruiter = await User.findOne({
      _id: id,
      role: "Recruiter"
    });

    if (!recruiter) {
      return res.status(404).json({
        success: false,
        message: "Recruiter not found"
      });
    }

    if (recruiter.approvalStatus === "Rejected") {
      return res.status(400).json({
        success: false,
        message: "Recruiter is already rejected"
      });
    }

    recruiter.approvalStatus = "Rejected";
    await recruiter.save();

    return res.status(200).json({
      success: true,
      message: "Recruiter rejected successfully",
      recruiter: {
        id: recruiter._id,
        name: recruiter.name,
        email: recruiter.email,
        role: recruiter.role,
        approvalStatus: recruiter.approvalStatus,
        isApproved: recruiter.isApproved
      }
    });

  } catch (error) {
    console.error("Reject recruiter error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to reject recruiter"
    });
  }
};


module.exports = {
  createAdminInvitation,
  getAllUsers,
  getAllStudents,
  getAllRecruiters,
  getUserById,
  deleteUser,
  blockUser,
  unblockUser,
  getDashboardStats,
  getPendingRecruiters,
  approveRecruiter,
  rejectRecruiter
};
