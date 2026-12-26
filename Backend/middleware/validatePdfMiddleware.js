
const fs = require("fs");

const validatePdfMiddleware = (req, res, next) => {
  try {
    // Resume is optional for some jobs
    if (!req.file) {
      return next();
    }

    const filePath = req.file.path;
    const fd = fs.openSync(filePath, "r");

    let isValidPdf = false;

    try {
      // Read the first 5 bytes
      const fileBuffer = Buffer.alloc(5);
      const bytesRead = fs.readSync(fd, fileBuffer, 0, 5, 0);

      // Check the actual PDF signature
      isValidPdf =
        bytesRead === 5 &&
        fileBuffer.toString("ascii") === "%PDF-";
    } finally {
      fs.closeSync(fd);
    }

    if (!isValidPdf) {
      // Delete the invalid uploaded file
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      return res.status(400).json({
        success: false,
        message: "Invalid PDF file. Please upload a genuine PDF."
      });
    }

    return next();

  } catch (error) {
    console.error("PDF validation error:", error.message);

    // Clean up the uploaded file if validation fails
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error("Uploaded file cleanup error:", cleanupError.message);
      }
    }

    return res.status(500).json({
      success: false,
      message: "Unable to validate uploaded file."
    });
  }
};

module.exports = validatePdfMiddleware;
