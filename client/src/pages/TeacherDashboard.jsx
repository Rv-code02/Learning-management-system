import { useNavigate } from "react-router-dom";

function TeacherDashboard() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div style={{ padding: "40px" }}>
      <h1>Teacher Dashboard</h1>
      <p>Welcome, Teacher 👩‍🏫👨‍🏫</p>

      <button
        onClick={handleLogout}
        style={{
          marginTop: "20px",
          padding: "10px 16px",
          backgroundColor: "var(--color-primary)",
          color: "#450202",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer"
        }}
      >
        Logout
      </button>
    </div>
  );
}

export default TeacherDashboard;
