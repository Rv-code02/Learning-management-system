import { useEffect, useState } from "react";

function ParentDashboard() {
  const token = localStorage.getItem("token");

  const [student, setStudent] = useState(null);
  const [reports, setReports] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await fetch(
          "http://localhost:5000/api/parent/reports",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await res.json();
        if (!res.ok) throw new Error(data.message);

        setStudent(data.student);
        setReports(data.reports);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchReports();
  }, []);

  return (
    <div>
      <h2>Parent Dashboard</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {student && (
        <>
          <h3>Child: {student.name}</h3>
          <p>Class: {student.className}</p>
        </>
      )}

      {reports.length > 0 ? (
        <table style={styles.table}>
          <thead>
            <tr>
              <th>Date</th>
              <th>Total</th>
              <th>Percentage</th>
              <th>Report</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r._id}>
                <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                <td>{r.total}</td>
                <td>{r.percentage.toFixed(2)}%</td>
                <td>
                  <a
                    href={`http://localhost:5000/${r.pdfPath}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View PDF
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No reports available</p>
      )}
    </div>
  );
}

const styles = {
  table: {
    width: "100%",
    background: "#fff",
    borderCollapse: "collapse",
    marginTop: "15px"
  }
};

export default ParentDashboard;
