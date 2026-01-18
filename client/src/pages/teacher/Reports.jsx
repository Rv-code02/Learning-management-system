import { useEffect, useState } from "react";

function Reports() {
  const token = localStorage.getItem("token");

  const classes = ["Class 6A", "Class 7B", "Class 8C"];

  const [selectedClass, setSelectedClass] = useState("");
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState({});
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  /* ---------------- LOAD STUDENTS (TEACHER API) ---------------- */
  useEffect(() => {
    if (!selectedClass) return;

    const fetchStudents = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/student/class/${selectedClass}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await res.json();

        if (!res.ok) throw new Error(data.message || "Failed to load students");

        setStudents(Array.isArray(data) ? data : []);

        // Initialize marks object
        const initialMarks = {};
        data.forEach((s) => {
          initialMarks[s._id] = {
            Maths: "",
            Science: "",
            English: ""
          };
        });

        setMarks(initialMarks);
      } catch (err) {
        console.error("Student load error:", err.message);
        setStudents([]);
      }
    };

    fetchStudents();
  }, [selectedClass]);

  const handleMarksChange = (studentId, subject, value) => {
    setMarks((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [subject]: Number(value)
      }
    }));
  };

  const submitReports = async () => {
    setLoading(true);
    setStatus("");

    const payload = {
      className: selectedClass,
      reports: students.map((s) => ({
        studentId: s._id,
        subjects: marks[s._id]
      }))
    };

    try {
      const res = await fetch(
        "http://localhost:5000/api/reports/submit",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setStatus(`✅ Reports submitted for ${data.count} students`);
    } catch (err) {
      setStatus(`❌ ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Reports</h2>

      <select
        value={selectedClass}
        onChange={(e) => setSelectedClass(e.target.value)}
      >
        <option value="">Select Class</option>
        {classes.map((cls) => (
          <option key={cls} value={cls}>
            {cls}
          </option>
        ))}
      </select>

      {students.length > 0 && (
        <>
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Maths</th>
                <th>Science</th>
                <th>English</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s._id}>
                  <td>{s.name}</td>
                  {["Maths", "Science", "English"].map((sub) => (
                    <td key={sub}>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={marks[s._id]?.[sub] || ""}
                        onChange={(e) =>
                          handleMarksChange(s._id, sub, e.target.value)
                        }
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <button onClick={submitReports} disabled={loading}>
            {loading ? "Submitting..." : "Submit Reports"}
          </button>
        </>
      )}

      {status && <p>{status}</p>}
    </div>
  );
}

export default Reports;
