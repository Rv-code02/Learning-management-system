import express from "express";
import ExcelJS from "exceljs";
import { protect } from "../middleware/authMiddleware.js";
import Attendance from "../models/Attendance.js";

const router = express.Router();

/* ===================================================
   1️⃣ SUBMIT ATTENDANCE
   POST /api/attendance/submit
=================================================== */
router.post("/submit", protect, async (req, res) => {
  try {
    const { className, records } = req.body;

    if (!className || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({
        message: "className and records are required",
      });
    }

    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

    const exists = await Attendance.findOne({
      className,
      date: today,
    });

    if (exists) {
      return res.status(400).json({
        message: "Attendance already submitted for this class today",
      });
    }

    await Attendance.create({
      className,
      date: today,
      records,
      markedBy: req.user.id,
    });

    res.status(201).json({
      message: "Attendance saved successfully",
      count: records.length,
      date: today,
    });
  } catch (err) {
    console.error("Attendance error:", err);
    res.status(500).json({ message: "Server error saving attendance" });
  }
});

/* ===================================================
   2️⃣ VIEW ATTENDANCE BY DATE
   GET /api/attendance/class/:className/date/:date
=================================================== */
router.get("/class/:className/date/:date", protect, async (req, res) => {
  try {
    const { className, date } = req.params;

    const record = await Attendance.findOne({
      className,
      date,
    }).populate("records.studentId", "name email className");

    if (!record) {
      return res.status(404).json({ message: "No attendance found" });
    }

    res.json(record);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ===================================================
   3️⃣ EXPORT TO EXCEL
   GET /api/attendance/export/class/:className/date/:date
=================================================== */
router.get(
  "/export/class/:className/date/:date",
  protect,
  async (req, res) => {
    try {
      const { className, date } = req.params;

      const record = await Attendance.findOne({
        className,
        date,
      }).populate("records.studentId", "name email");

      if (!record) {
        return res.status(404).json({ message: "No data found" });
      }

      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet("Attendance");

      sheet.columns = [
        { header: "Student Name", key: "name", width: 25 },
        { header: "Email", key: "email", width: 30 },
        { header: "Status", key: "status", width: 15 },
        { header: "Class", key: "className", width: 15 },
        { header: "Date", key: "date", width: 15 },
      ];

      record.records.forEach((r) => {
        sheet.addRow({
          name: r.studentId?.name || "N/A",
          email: r.studentId?.email || "N/A",
          status: r.status,
          className,
          date,
        });
      });

      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=attendance-${className}-${date}.xlsx`
      );

      await workbook.xlsx.write(res);
      res.end();
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Excel export failed" });
    }
  }
);

/* ===================================================
   4️⃣ MONTHLY ATTENDANCE REPORT
   GET /api/attendance/monthly/:className/:month
   Example month = 2026-01
=================================================== */
router.get("/monthly/:className/:month", protect, async (req, res) => {
  try {
    const { className, month } = req.params; // e.g. "2026-01"

    const records = await Attendance.find({
      className,
      date: { $regex: `^${month}` },
    }).populate("records.studentId", "name");

    if (!records.length) {
      return res.status(404).json({ message: "No data found" });
    }

    const summary = {};

    records.forEach((day) => {
      day.records.forEach((r) => {
        const sid = r.studentId?._id?.toString();
        if (!sid) return;

        if (!summary[sid]) {
          summary[sid] = {
            name: r.studentId.name,
            present: 0,
            absent: 0,
          };
        }

        if (r.status === "Present") summary[sid].present++;
        else summary[sid].absent++;
      });
    });

    res.json(summary);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ===================================================
   5️⃣ PARENT VIEW (SEE CHILD ATTENDANCE)
   GET /api/attendance/parent
=================================================== */
router.get("/parent", protect, async (req, res) => {
  try {
    const records = await Attendance.find({
      "records.studentId": { $in: req.user.children || [] },
    })
      .populate("records.studentId", "name className")
      .sort({ date: -1 });

    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
