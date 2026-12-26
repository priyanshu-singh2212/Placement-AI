
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const User = require("./models/user");

dotenv.config();

const createSuperAdmin = async () => {
  try {
    const {
      SUPER_ADMIN_NAME,
      SUPER_ADMIN_EMAIL,
      SUPER_ADMIN_PASSWORD
    } = process.env;

    if (
      !SUPER_ADMIN_NAME ||
      !SUPER_ADMIN_EMAIL ||
      !SUPER_ADMIN_PASSWORD
    ) {
      throw new Error(
        "Please configure SUPER_ADMIN_NAME, SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD in .env"
      );
    }

    const name = SUPER_ADMIN_NAME.trim();
    const email = SUPER_ADMIN_EMAIL.trim().toLowerCase();

    if (name.length < 2 || name.length > 50) {
      throw new Error("Name must be between 2 and 50 characters");
    }

    if (SUPER_ADMIN_PASSWORD.length < 8) {
      throw new Error("Password must contain at least 8 characters");
    }

    await mongoose.connect(process.env.MONGO_URI);

    // Prevent creating a second Super Admin.
    const existingSuperAdmin = await User.findOne({
      isSuperAdmin: true
    });

    if (existingSuperAdmin) {
      throw new Error("A Super Admin already exists");
    }

    // Prevent duplicate email accounts.
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error(
        "An account with this email already exists. Choose another email."
      );
    }

    const hashedPassword = await bcrypt.hash(
      SUPER_ADMIN_PASSWORD,
      12
    );

    await User.create({
      name,
      email,
      password: hashedPassword,
      role: "Admin",
      isSuperAdmin: true,
      isBlocked: false
    });

    console.log("Super Admin created successfully!");
    console.log("Name:", name);
    console.log("Email:", email);
    console.log("Role: Admin (Super Admin)");
  } catch (error) {
    console.error("SUPER ADMIN CREATION ERROR:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

createSuperAdmin();
