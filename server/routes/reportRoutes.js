import express from "express";
import Report from "../models/Report.js";
import User from "../models/User.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

/* =====================================================
   POST: Submit Multiple Reports (from Reports.jsx)
   POST /api/reports/submit
===================================================== */
router.post("/submit", protect, async (req, res) => {
  try {
    const { className, reports } = req.body;

    if (!className || !Array.isArray(reports)) {
      return res.status(400).json({
        message: "className and reports array are required"
      });
    }

    let savedCount = 0;

    for (const r of reports) {
      // Find student by MongoDB _id (NOT stu1, stu2 etc.)
      const student = await User.findById(r.studentId);

      if (!student) continue; // skip invalid students

      await Report.create({
        className,
        student: student._id,
        subjects: r.subjects,
        createdBy: req.user._id
      });

      savedCount++;
    }

    res.json({
      message: "Reports submitted successfully",
      count: savedCount
    });
  } catch (error) {
    console.error("REPORT ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/* =====================================================
   GET: All Reports (Admin / Teacher)
   GET /api/reports
===================================================== */
router.get("/", protect, async (req, res) => {
  try {
    const reports = await Report.find()
      .populate("student", "name email className")
      .populate("createdBy", "name email role")
      .sort({ createdAt: -1 });

    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/* =====================================================
   GET: Class-wise Reports
   GET /api/reports/class/:className
===================================================== */
router.get("/class/:className", protect, async (req, res) => {
  try {
    const reports = await Report.find({
      className: req.params.className
    })
      .populate("student", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
