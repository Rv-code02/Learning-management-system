import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import User from "../models/User.js";

const router = express.Router();

/* ===========================================
   GET STUDENTS (for Teachers / Reports / Attendance)
   GET /api/users/students
=========================================== */
router.get("/students", protect, async (req, res) => {
  try {
    const students = await User.find({ role: "student" })
      .select("name email className");

    res.json(students);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ===========================================
   GET STUDENTS BY CLASS
   GET /api/users/students/class/:className
=========================================== */
router.get("/students/class/:className", protect, async (req, res) => {
  try {
    const students = await User.find({
      role: "student",
      className: req.params.className
    }).select("name email className");

    res.json(students);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
