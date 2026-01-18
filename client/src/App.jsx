import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import StudentDashboard from "./pages/StudentDashboard.jsx";
import ParentDashboard from "./pages/ParentDashboard.jsx";

import ProtectedRoute from "./components/ProtectedRoute.jsx";

// Layouts
import AdminLayout from "./layouts/AdminLayout.jsx";
import TeacherLayout from "./layouts/TeacherLayout.jsx";
import BulkUpload from "./pages/admin/BulkUpload.jsx";

// Teacher pages
import TeacherHome from "./pages/teacher/TeacherHome.jsx";
import Attendance from "./pages/teacher/Attendance.jsx";
import Notices from "./pages/teacher/Notices.jsx";
import Reports from "./pages/teacher/Reports.jsx";
import Exams from "./pages/teacher/Exams.jsx";
import Chat from "./pages/teacher/Chat.jsx";
import Settings from "./pages/teacher/Settings.jsx";

function App() {
  return (
    <Routes>
      {/* Login */}
      <Route path="/" element={<Login />} />

      {/* ================= ADMIN ================= */}
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        {/* later:
            <Route path="teachers" element={<Teachers />} />
            <Route path="students" element={<Students />} />
            <Route path="parents" element={<Parents />} />
            <Route path="bulk-upload" element={<BulkUpload />} />
        */}
      </Route>

      {/* ================= TEACHER ================= */}
      <Route
        path="/teacher/*"
        element={
          <ProtectedRoute allowedRoles={["teacher"]}>
            <TeacherLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<TeacherHome />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="notices" element={<Notices />} />
        <Route path="reports" element={<Reports />} />
        <Route path="exams" element={<Exams />} />
        <Route path="chat" element={<Chat />} />
        <Route path="settings" element={<Settings />} />
        <Route path="bulk-upload" element={<BulkUpload />} />

      </Route>

      {/* ================= STUDENT ================= */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />

      {/* ================= PARENT ================= */}
      <Route
        path="/parent"
        element={
          <ProtectedRoute allowedRoles={["parent"]}>
            <ParentDashboard />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
