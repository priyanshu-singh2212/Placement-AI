
const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs");

// Upload directory
const uploadDirectory = path.join(__dirname, "../uploads");

// Create uploads directory if it does not exist
if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

// Store uploaded resumes
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (req, file, cb) => {
    const uniqueName = crypto.randomBytes(16).toString("hex") + ".pdf";
    cb(null, uniqueName);
  }
});

// Check PDF extension and MIME type
const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();

  if (
    extension === ".pdf" &&
    file.mimetype === "application/pdf"
  ) {
    return cb(null, true);
  }

  return cb(new Error("Only PDF files are allowed"));
};

// Configure Multer
const upload = multer({
  storage,
  fileFilter,

  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
    files: 1,
    fields: 10,
    parts: 11
  }
});

module.exports = upload;
