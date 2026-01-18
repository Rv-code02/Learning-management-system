import { NavLink, Outlet, useNavigate } from "react-router-dom";

function TeacherLayout() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div style={styles.container}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <h2 style={styles.logo}>EduSetu</h2>

        <nav style={styles.nav}>
          <NavLink to="/teacher" style={styles.link}>
            Dashboard
          </NavLink>
          <NavLink to="/teacher/attendance" style={styles.link}>
            Attendance
          </NavLink>
          <NavLink to="/teacher/notices" style={styles.link}>
            Notice Board
          </NavLink>
          <NavLink to="/teacher/reports" style={styles.link}>
            Reports
          </NavLink>
          <NavLink to="/teacher/exams" style={styles.link}>
            Exams
          </NavLink>
          <NavLink to="/teacher/chat" style={styles.link}>
            Chat
          </NavLink>
          <NavLink to="/teacher/settings" style={styles.link}>
            Settings
          </NavLink>
        </nav>
      </aside>

      {/* Main */}
      <main style={styles.main}>
        <header style={styles.header}>
          <span>👩‍🏫 {user?.name}</span>
          <button onClick={handleLogout} style={styles.logout}>
            Logout
          </button>
        </header>

        <section style={styles.content}>
          <Outlet />
        </section>
      </main>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    minHeight: "100vh",
    backgroundColor: "#f5f5f5"
  },
  sidebar: {
    width: "220px",
    backgroundColor: "var(--color-primary)",
    color: "#f200ff",
    padding: "20px"
  },
  logo: {
    marginBottom: "30px"
  },
  nav: {
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  },
  link: {
    color: "#000000",
    textDecoration: "none",
    fontSize: "15px"
  },
  main: {
    flex: 1
  },
  header: {
    background: "#40bd1e",
    padding: "15px 20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
  },
  logout: {
    backgroundColor: "var(--color-primary)",
    color: "#c30473",
    border: "none",
    padding: "6px 12px",
    borderRadius: "6px",
    cursor: "pointer"
  },
  content: {
    padding: "20px"
  }
};

// ✅ THIS LINE IS REQUIRED
export default TeacherLayout;
