function TeacherHome() {
  return (
    <div>
      <h2>Teacher Dashboard</h2>
      <p>Quick overview of today’s activity</p>

      <div style={{ display: "flex", gap: "20px", marginTop: "20px" }}>
        <div style={card}>Today’s Classes: 3</div>
        <div style={card}>Attendance: 92%</div>
        <div style={card}>Homework Pending: 5</div>
      </div>
    </div>
  );
}

const card = {
  background: "#e70d0d",
  padding: "20px",
  borderRadius: "8px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  minWidth: "180px"
};

export default TeacherHome;
