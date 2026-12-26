
const extractPdfText = require("./utils/extractPdfText");

const testPdfExtraction = async () => {
  try {
    // Change this filename to your actual PDF filename
    const filePath = "./uploads/1795195993654-394388274.pdf";

    console.log("Starting PDF text extraction...");

    const extractedText = await extractPdfText(filePath);

    console.log("\nPDF TEXT EXTRACTION SUCCESSFUL!\n");
    console.log("--------------------------------");
    console.log(extractedText);
    console.log("--------------------------------");

  } catch (error) {
    console.error("\nPDF TEXT EXTRACTION FAILED:");
    console.error(error.message);
  }
};

testPdfExtraction();
