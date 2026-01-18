import PDFDocument from "pdfkit";
import fs from "fs-extra";
import path from "path";

export const generateReportPDF = async ({
  studentName,
  className,
  subjects,
  outputPath
}) => {
  await fs.ensureDir(path.dirname(outputPath));

  const doc = new PDFDocument({ margin: 40 });
  doc.pipe(fs.createWriteStream(outputPath));

  doc.fontSize(18).text("EduSetu Report Card", { align: "center" });
  doc.moveDown();

  doc.fontSize(12).text(`Student Name: ${studentName}`);
  doc.text(`Class: ${className}`);
  doc.moveDown();

  let total = 0;

  for (const subject in subjects) {
    const marks = subjects[subject];
    total += marks;
    doc.text(`${subject}: ${marks}`);
  }

  const percentage = (total / (Object.keys(subjects).length * 100)) * 100;

  doc.moveDown();
  doc.text(`Total Marks: ${total}`);
  doc.text(`Percentage: ${percentage.toFixed(2)}%`);

  doc.end();

  return { total, percentage };
};
