import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createUser } from "../services/userService.js";

function AdminDashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  /* ---------------- STATS ---------------- */
  const [stats, setStats] = useState({ students: 0, teachers: 0, parents: 0 });

  /* ---------------- SEARCH ---------------- */
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [users, setUsers] = useState([]);

  /* ---------------- CREATE ---------------- */
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "teacher"
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  /* ---------------- BULK UPLOAD ---------------- */
  const [file, setFile] = useState(null);
  const [bulkStatus, setBulkStatus] = useState("");
  const [createdUsers, setCreatedUsers] = useState([]);
  const [uploadErrors, setUploadErrors] = useState([]);

  /* ---------------- EDIT ---------------- */
  const [editingUser, setEditingUser] = useState(null);

  /* ---------------- LOAD DATA ---------------- */
  useEffect(() => {
    loadStats();
    fetchUsers();
  }, []);

  const loadStats = async () => {
    const res = await fetch("http://localhost:5000/api/admin/stats", {
      headers: { Authorization: `Bearer ${token}` }
    });
    setStats(await res.json());
  };

  const fetchUsers = async () => {
    const res = await fetch(
      `http://localhost:5000/api/admin/users?search=${search}&role=${roleFilter}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setUsers(await res.json());
  };

  /* ---------------- CREATE USER ---------------- */
  const handleCreateUser = async () => {
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const data = await createUser(form);
      setMessage(`✅ Created ${data.name} (${data.role})`);
      setForm({ name: "", email: "", password: "", role: "teacher" });
      fetchUsers();
      loadStats();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- BULK UPLOAD ---------------- */
  const handleBulkUpload = async () => {
    if (!file) return setBulkStatus("❌ Please select an Excel file");

    setBulkStatus("Uploading...");
    setCreatedUsers([]);
    setUploadErrors([]);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(
        "http://localhost:5000/api/admin/bulk-upload",
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setBulkStatus(
        `✅ Created: ${data.createdCount}, Errors: ${data.errorCount}`
      );

      setCreatedUsers(data.createdUsers || []);
      setUploadErrors(data.errors || []);

      fetchUsers();
      loadStats();
    } catch (err) {
      setBulkStatus(`❌ ${err.message}`);
    }
  };

  /* ---------------- UPDATE USER ---------------- */
  const updateUser = async () => {
    await fetch(
      `http://localhost:5000/api/admin/users/${editingUser._id}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(editingUser)
      }
    );

    setEditingUser(null);
    fetchUsers();
    loadStats();
  };

  /* ---------------- TOGGLE ACTIVE ---------------- */
  const toggleActive = async (user) => {
    await fetch(
      `http://localhost:5000/api/admin/users/${user._id}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ isActive: !user.isActive })
      }
    );
    fetchUsers();
    loadStats();
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div style={{ padding: 40, maxWidth: 1200 }}>
      <h1>Admin Dashboard</h1>

      {/* STATS */}
      <div style={styles.stats}>
        <div style={styles.card}>Students<br />{stats.students}</div>
        <div style={styles.card}>Teachers<br />{stats.teachers}</div>
        <div style={styles.card}>Parents<br />{stats.parents}</div>
      </div>

      {/* CREATE USER */}
      <h2>Create User</h2>
      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <input placeholder="Name" value={form.name}
        onChange={e=>setForm({...form,name:e.target.value})} />
      <input placeholder="Email" value={form.email}
        onChange={e=>setForm({...form,email:e.target.value})} />
      <input placeholder="Password" value={form.password}
        onChange={e=>setForm({...form,password:e.target.value})} />

      <select value={form.role}
        onChange={e=>setForm({...form,role:e.target.value})}>
        <option value="teacher">Teacher</option>
        <option value="student">Student</option>
        <option value="parent">Parent</option>
      </select>

      <button onClick={handleCreateUser} disabled={loading}>
        {loading ? "Creating..." : "Create"}
      </button>

      {/* BULK UPLOAD */}
      <hr />
      <h2>📤 Bulk Excel Upload</h2>

      <input type="file" accept=".xlsx"
        onChange={e => setFile(e.target.files[0])} />
      <button onClick={handleBulkUpload}>Upload</button>

      {bulkStatus && <p>{bulkStatus}</p>}

      {/* CREATED USERS */}
      {createdUsers.length > 0 && (
        <>
          <h3>✅ Created Users</h3>
          <table style={styles.table}>
            <thead>
              <tr>
                <th>Name</th><th>Email</th><th>Role</th>
                <th>Class</th><th>Password</th>
              </tr>
            </thead>
            <tbody>
              {createdUsers.map((u, i) => (
                <tr key={i}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{u.className}</td>
                  <td><b>{u.password}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {/* ERRORS */}
      {uploadErrors.length > 0 && (
        <>
          <h3 style={{ color: "red" }}>❌ Errors</h3>
          <table style={styles.table}>
            <thead>
              <tr><th>Row</th><th>Email</th><th>Error</th></tr>
            </thead>
            <tbody>
              {uploadErrors.map((e, i) => (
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

      {/* SEARCH USERS */}
      <hr />
      <h2>🔍 Search Users</h2>

      <input placeholder="Search name/email"
        value={search}
        onChange={e=>setSearch(e.target.value)} />

      <select value={roleFilter}
        onChange={e=>setRoleFilter(e.target.value)}>
        <option value="">All</option>
        <option value="student">Student</option>
        <option value="teacher">Teacher</option>
        <option value="parent">Parent</option>
      </select>

      <button onClick={fetchUsers}>Search</button>

      <table style={styles.table}>
        <thead>
          <tr>
            <th>Name</th><th>Email</th><th>Role</th>
            <th>Class</th><th>Parent</th>
            <th>Status</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u._id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>{u.className || "-"}</td>
              <td>{u.parent?.name || u.parentEmail || "-"}</td>
              <td>{u.isActive ? "Active" : "Inactive"}</td>
              <td>
                <button onClick={()=>setEditingUser({...u})}>Edit</button>
                <button onClick={()=>toggleActive(u)}>
                  {u.isActive ? "Deactivate" : "Activate"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* EDIT MODAL */}
      {editingUser && (
        <div style={styles.modal}>
          <h3>Edit User</h3>

          <input value={editingUser.name}
            onChange={e=>setEditingUser({...editingUser,name:e.target.value})} />

          <input placeholder="Class"
            value={editingUser.className||""}
            onChange={e=>setEditingUser({...editingUser,className:e.target.value})} />

          <input placeholder="Parent Email"
            value={editingUser.parentEmail||""}
            onChange={e=>setEditingUser({...editingUser,parentEmail:e.target.value})} />

          <button onClick={updateUser}>Save</button>
          <button onClick={()=>setEditingUser(null)}>Cancel</button>
        </div>
      )}

      <br />
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}

const styles = {
  stats: { display: "flex", gap: 20, marginBottom: 30 },
  card: { flex: 1, padding: 20, background: "#f3f4f6", borderRadius: 10, textAlign: "center" },
  table: { width: "100%", marginTop: 20, borderCollapse: "collapse" },
  modal: {
    position: "fixed",
    top: "20%",
    left: "35%",
    background: "#fff",
    padding: 20,
    border: "1px solid #ccc",
    zIndex: 1000
  }
};

export default AdminDashboard;
