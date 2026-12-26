
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 8
    },

    role: {
      type: String,
      enum: ["Student", "Recruiter", "Admin"],
      default: "Student"
    },

    isSuperAdmin: {
      type: Boolean,
      default: false
    },

    isBlocked: {
      type: Boolean,
      default: false
    },

    // Recruiter approval system
    approvalStatus: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: function () {
        return this.role === "Recruiter" ? "Pending" : "Approved";
      }
    },

    isApproved: {
      type: Boolean,
      default: function () {
        return this.role !== "Recruiter";
      }
    }
  },
  {
    timestamps: true
  }
);

// Only one Super Admin can exist.
userSchema.index(
  { isSuperAdmin: 1 },
  {
    unique: true,
    partialFilterExpression: {
      isSuperAdmin: true
    }
  }
);

// A Super Admin must have the Admin role.
userSchema.pre("validate", function () {
  if (this.isSuperAdmin && this.role !== "Admin") {
    throw new Error("Only an Admin can be a Super Admin");
  }
});

// Keep recruiter approval fields consistent.
userSchema.pre("validate", function () {
  if (this.role === "Recruiter") {
    this.isApproved = this.approvalStatus === "Approved";
  } else {
    this.approvalStatus = "Approved";
    this.isApproved = true;
  }
});

const User = mongoose.model("User", userSchema);

module.exports = User;
