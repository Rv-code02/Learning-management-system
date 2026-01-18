import express from "express";
import Report from "../models/Report.js";
import User from "../models/User.js";
import { protect, parentOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * GET /api/parent/reports
 * Parent fetches child's report cards
 */
router.get("/reports", protect, parentOnly, async (req, res) => {
  try {
    // Find student linked to this parent
    const student = await User.findOne({ parent: req.user._id });

    if (!student) {
      return res.status(404).json({ message: "No child linked" });
    }

    const reports = await Report.find({ student: student._id })
      .sort({ createdAt: -1 });

    res.json({
      student: {
        name: student.name,
        className: student.className
      },
      reports
    });
  } catch (error) {
    console.error("Parent report error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
