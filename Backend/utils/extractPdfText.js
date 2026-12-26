
const fs = require("fs");
const { PDFParse } = require("pdf-parse");

const extractPdfText = async (filePath) => {
  let parser;

  try {
    // Read the uploaded PDF file
    const fileBuffer = fs.readFileSync(filePath);

    // Initialize the PDF parser
    parser = new PDFParse({
      data: fileBuffer
    });

    // Extract text from the PDF
    const result = await parser.getText();

    const extractedText = result.text.trim();

    if (!extractedText) {
      throw new Error(
        "No readable text found in the PDF. The resume may be scanned."
      );
    }

    return extractedText;

  } finally {
    // Release parser resources
    if (parser) {
      await parser.destroy();
    }
  }
};

module.exports = extractPdfText;
