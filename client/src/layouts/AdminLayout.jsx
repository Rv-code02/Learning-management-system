import { Outlet, useNavigate } from "react-router-dom";

function AdminLayout() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div style={styles.container}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <h2 style={styles.logo}>EduSetu</h2>

        <nav style={styles.nav}>
          <button onClick={() => navigate("/admin")}>Dashboard</button>
          <button onClick={() => navigate("/admin/bulk-upload")}>
            Bulk Upload
          </button>
          <button onClick={logout} style={styles.logout}>
            Logout
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main style={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    minHeight: "100vh",
    background: "#f7f9fc"
  },
  sidebar: {
    width: "240px",
    background: "#2f3e46",
    color: "#fff",
    padding: "20px"
  },
  logo: {
    marginBottom: "20px"
  },
  nav: {
    display: "flex",
    flexDirection: "column",
    gap: "10px"
  },
  logout: {
    marginTop: "20px",
    background: "#e63946",
    color: "#fff",
    border: "none",
    padding: "8px",
    cursor: "pointer"
  },
  main: {
    flex: 1,
    padding: "30px"
  }
};

export default AdminLayout;
