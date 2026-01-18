import { useEffect, useState } from "react";

function Attendance() {
  const token = localStorage.getItem("token");

  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  /* ============ LOAD CLASSES ============ */
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await fetch(
          "http://localhost:5000/api/users/students",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const data = await res.json();

        if (!res.ok) throw new Error(data.message);

        const uniqueClasses = [
          ...new Set(data.map((s) => s.className).filter(Boolean)),
        ];

        setClasses(uniqueClasses);
      } catch (err) {
        setError("Could not load classes");
      }
    };

    fetchClasses();
  }, []);

  /* ============ LOAD STUDENTS BY CLASS ============ */
  useEffect(() => {
    if (!selectedClass) return;

    const fetchStudents = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/users/students/class/${encodeURIComponent(
            selectedClass
          )}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const data = await res.json();
        if (!res.ok) throw new Error(data.message);

        setStudents(data);
        setAttendance({});
        setMessage("");
        setError("");
      } catch (err) {
        setError("Could not load students");
      }
    };

    fetchStudents();
  }, [selectedClass]);

  /* ============ MARK ATTENDANCE ============ */
  const markAttendance = (studentId, status) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  /* ============ SUBMIT ATTENDANCE (FIXED) ============ */
  const submitAttendance = async () => {
    setLoading(true);
    setMessage("");
    setError("");

    if (!selectedClass) {
      setError("Please select a class first");
      setLoading(false);
      return;
    }

    if (students.length === 0) {
      setError("No students found for this class");
      setLoading(false);
      return;
    }

    // Build records for ALL students
    const records = students.map((s) => ({
      studentId: s._id,
      status: attendance[s._id] || "Absent",
    }));

    try {
      const res = await fetch(
        "http://localhost:5000/api/attendance/submit",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            className: selectedClass,
            records: records,
          }),
        }
      );

      const text = await res.text(); // Read raw response first
      console.log("Raw server response:", text);

      let data;
      try {
        data = JSON.parse(text); // Convert to JSON safely
      } catch (e) {
        throw new Error("Server returned invalid response");
      }

      if (!res.ok) {
        throw new Error(data.message || "Failed to submit attendance");
      }

      setMessage(
        `Attendance submitted for ${data.count} students`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ============ VIEW ATTENDANCE BY DATE ============ */
  const viewAttendance = async () => {
    if (!selectedClass) {
      setError("Select a class first");
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:5000/api/attendance/class/${encodeURIComponent(
          selectedClass
        )}/date/${date}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      console.log("Attendance Records:", data);
      alert("Attendance loaded; check console");
    } catch (err) {
      setError("Could not load attendance");
    }
  };

  /* ============ DOWNLOAD EXCEL ============ */
  const downloadExcel = () => {
    if (!selectedClass) {
      setError("Select a class first");
      return;
    }

    window.open(
      `http://localhost:5000/api/attendance/export/class/${encodeURIComponent(
        selectedClass
      )}/date/${date}`
    );
  };

  return (
    <div>
      <h2>Attendance</h2>
      <p>Mark students present or absent</p>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {message && <p style={{ color: "green" }}>{message}</p>}

      <select
        value={selectedClass}
        onChange={(e) => setSelectedClass(e.target.value)}
        style={{ padding: "8px", marginBottom: "10px" }}
      >
        <option value="">Select Class</option>
        {classes.map((cls) => (
          <option key={cls} value={cls}>
            {cls}
          </option>
        ))}
      </select>

      <br />

      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        style={{ padding: "6px", marginBottom: "10px" }}
      />

      <br />

      <button onClick={viewAttendance} style={{ marginRight: "10px" }}>
        View Attendance
      </button>

      <button onClick={downloadExcel}>Download Excel</button>

      {students.length > 0 && (
        <table style={{ width: "100%", background: "#fff" }}>
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student._id}>
                <td>{student.name}</td>
                <td>
                  <button
                    onClick={() =>
                      markAttendance(student._id, "Present")
                    }
                    style={{
                      background:
                        attendance[student._id] === "Present"
                          ? "green"
                          : "#ccc",
                      marginRight: "8px",
                    }}
                  >
                    Present
                  </button>

                  <button
                    onClick={() =>
                      markAttendance(student._id, "Absent")
                    }
                    style={{
                      background:
                        attendance[student._id] === "Absent"
                          ? "red"
                          : "#ccc",
                    }}
                  >
                    Absent
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {students.length > 0 && (
        <button
          onClick={submitAttendance}
          disabled={loading}
          style={{ marginTop: "15px", padding: "10px" }}
        >
          {loading ? "Submitting..." : "Submit Attendance"}
        </button>
      )}
    </div>
  );
}

export default Attendance;
