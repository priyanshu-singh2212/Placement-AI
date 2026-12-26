
const recruiterApprovalMiddleware = (req, res, next) => {
  try {
    if (!req.user || req.user.role !== "Recruiter") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Recruiter account required."
      });
    }

    if (req.user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked."
      });
    }

    if (
      req.user.approvalStatus !== "Approved" ||
      req.user.isApproved !== true
    ) {
      return res.status(403).json({
        success: false,
        approvalStatus: req.user.approvalStatus,
        message:
          req.user.approvalStatus === "Rejected"
            ? "Your recruiter account has been rejected. Please contact the administrator."
            : "Your recruiter account is awaiting Admin approval."
      });
    }

    next();

  } catch (error) {
    console.error("Recruiter approval middleware error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while checking recruiter approval"
    });
  }
};

module.exports = recruiterApprovalMiddleware;
