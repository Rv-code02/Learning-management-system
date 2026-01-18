import express from "express";
import xlsx from "xlsx";
import User from "../models/User.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { uploadExcel } from "../middleware/uploadMiddleware.js";

const router = express.Router();

/* ===================================================
   HELPER: LINK STUDENT ↔ PARENT
=================================================== */
const linkStudentToParent = async (student) => {
  if (!student.parentEmail) return;

  const parent = await User.findOne({
    email: student.parentEmail,
    role: "parent"
  });

  if (!parent) return;

  student.parent = parent._id;
  await student.save({ validateBeforeSave: false });

  if (!parent.children.includes(student._id)) {
    parent.children.push(student._id);
    await parent.save({ validateBeforeSave: false });
  }
};

/* ===================================================
   POST: BULK USER UPLOAD
=================================================== */
router.post(
  "/bulk-upload",
  protect,
  adminOnly,
  uploadExcel.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const workbook = xlsx.read(req.file.buffer);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = xlsx.utils.sheet_to_json(sheet, { defval: "" });

      const createdUsers = [];
      const errors = [];

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];

        try {
          const name = row.name?.trim();
          const email = row.email?.trim().toLowerCase();
          const role = row.role?.trim().toLowerCase();

          if (!name || !email || !role) {
            throw new Error("Name, Email or Role missing");
          }

          if (!["student", "teacher", "parent"].includes(role)) {
            throw new Error("Invalid role");
          }

          const exists = await User.findOne({ email });
          if (exists) throw new Error("User already exists");

          const password =
            row.password?.toString().trim() ||
            Math.random().toString(36).slice(-8);

          const user = await User.create({
            name,
            email,
            password, // model hashes
            role,
            className: row.className?.trim() || "",
            parentEmail: row.parentEmail?.trim().toLowerCase() || "",
            isActive: true
          });

          if (role === "student") {
            await linkStudentToParent(user);
          }

          createdUsers.push({
            name: user.name,
            email: user.email,
            role: user.role,
            className: user.className || "-",
            password
          });
        } catch (err) {
          errors.push({
            row: i + 2,
            email: row.email || "N/A",
            error: err.message
          });
        }
      }

      res.json({
        message: "Bulk upload completed",
        createdCount: createdUsers.length,
        errorCount: errors.length,
        createdUsers,
        errors
      });
    } catch (error) {
      console.error("Bulk upload error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

/* ===================================================
   GET: LIST USERS (Search + Filter)
=================================================== */
router.get("/users", protect, adminOnly, async (req, res) => {
  try {
    const { role, search } = req.query;
    const query = {};

    if (role) query.role = role;

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }

    const users = await User.find(query)
      .select("-password")
      .populate("parent", "name email")
      .populate("children", "name className")
      .sort({ createdAt: -1 });

    res.json(users);
  } catch {
    res.status(500).json({ message: "Server error" });
  }
});

/* ===================================================
   GET: DASHBOARD STATS
=================================================== */
router.get("/stats", protect, adminOnly, async (req, res) => {
  try {
    const students = await User.countDocuments({ role: "student" });
    const teachers = await User.countDocuments({ role: "teacher" });
    const parents = await User.countDocuments({ role: "parent" });

    res.json({ students, teachers, parents });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
});

/* ===================================================
   PUT: EDIT / ACTIVATE / DEACTIVATE USER
=================================================== */
router.put("/users/:id", protect, adminOnly, async (req, res) => {
  try {
    const { name, role, className, parentEmail, isActive } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (role === "admin") {
      return res.status(400).json({ message: "Admin role not allowed" });
    }

    if (name !== undefined) user.name = name;
    if (role !== undefined) user.role = role;
    if (className !== undefined) user.className = className;
    if (parentEmail !== undefined)
      user.parentEmail = parentEmail.toLowerCase();
    if (isActive !== undefined) user.isActive = isActive;

    await user.save();

    if (user.role === "student") {
      await linkStudentToParent(user);
    }

    res.json({ message: "User updated successfully", user });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
});

/* ===================================================
   ✅ NEW: CLASS-WISE STUDENT VIEW
   GET /api/admin/classes/:className/students
=================================================== */
router.get(
  "/classes/:className/students",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const students = await User.find({
        role: "student",
        className: req.params.className
      })
        .select("-password")
        .populate("parent", "name email");

      res.json(students);
    } catch {
      res.status(500).json({ message: "Server error" });
    }
  }
);

export default router;
