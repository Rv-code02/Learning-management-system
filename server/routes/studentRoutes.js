import express from "express";
import User from "../models/User.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

/* =========================================
   GET STUDENTS BY CLASS (Teacher)
   GET /api/student/class/:className
========================================= */
router.get("/class/:className", protect, async (req, res) => {
  try {
    // Only teachers allowed
    if (req.user.role !== "teacher") {
      return res.status(403).json({ message: "Access denied" });
    }

    const students = await User.find({
      role: "student",
      className: req.params.className,
      isActive: true
    }).select("name email className");

    res.json(students);
  } catch (err) {
    console.error("Student fetch error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
