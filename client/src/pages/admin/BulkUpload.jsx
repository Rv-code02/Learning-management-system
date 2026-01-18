import { useState } from "react";

function BulkUpload() {
  const token = localStorage.getItem("token");

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const uploadFile = async () => {
    if (!file) {
      setError("Please select an Excel file");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(
        "http://localhost:5000/api/admin/bulk-upload",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2>Bulk User Upload</h2>
      <p>Upload Excel to create Teachers, Students & Parents</p>

      <input
        type="file"
        accept=".xlsx"
        onChange={(e) => setFile(e.target.files[0])}
      />

      <br />
      <br />

      <button onClick={uploadFile} disabled={loading}>
        {loading ? "Uploading..." : "Upload Excel"}
      </button>

      {error && <p style={styles.error}>{error}</p>}

      {/* ================= RESULT SUMMARY ================= */}
      {result && (
        <>
          <div style={styles.summary}>
            <p>Total Rows: {result.totalRows}</p>
            <p style={{ color: "green" }}>
              Created: {result.createdCount}
            </p>
            <p style={{ color: "red" }}>
              Errors: {result.failedCount}
            </p>
          </div>

          {/* ================= CREATED USERS TABLE ================= */}
          {result.createdUsers.length > 0 && (
            <>
              <h3>✅ Created Users</h3>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Password</th>
                  </tr>
                </thead>
                <tbody>
                  {result.createdUsers.map((u, i) => (
                    <tr key={i}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.role}</td>
                      <td>
                        <strong>{u.password}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {/* ================= ERRORS TABLE ================= */}
          {result.errors.length > 0 && (
            <>
              <h3 style={{ color: "red" }}>❌ Errors</h3>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th>Row</th>
                    <th>Email</th>
                    <th>Error</th>
                  </tr>
                </thead>
                <tbody>
                  {result.errors.map((e, i) => (
                    <tr key={i}>
                      <td>{e.row}</td>
                      <td>{e.email}</td>
                      <td>{e.error}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </>
      )}
    </div>
  );
}

/* ---------------- STYLES ---------------- */

const styles = {
  container: {
    maxWidth: "900px",
    background: "#fff",
    padding: "20px",
    borderRadius: "8px"
  },
  summary: {
    marginTop: "20px",
    marginBottom: "20px",
    display: "flex",
    gap: "30px",
    fontWeight: "bold"
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "10px"
  },
  error: {
    color: "red",
    marginTop: "10px"
  }
};

export default BulkUpload;
