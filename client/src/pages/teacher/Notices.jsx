import { useState } from "react";

function Notices() {
  const classes = ["All", "Class 6A", "Class 7B", "Class 8C"];
  const recipients = ["Students", "Parents", "Both"];

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState("All");
  const [recipientType, setRecipientType] = useState("Students");
  const [translated, setTranslated] = useState("");
  const [status, setStatus] = useState("");

  const handleTranslate = () => {
    // Mock AI translation (backend later)
    setTranslated(`📘 Translated Notice (Mock):\n${message}`);
  };

  const handleSend = () => {
    if (!title || !message) {
      setStatus("❌ Please enter title and message");
      return;
    }

    // Backend-ready notice payload
    const noticeData = {
      title,
      message,
      audience,          // All / Class
      recipientType      // Students / Parents / Both
    };

    console.log("Notice Sent:", noticeData);

    setStatus(
      `✅ Notice sent to ${recipientType.toLowerCase()} (${audience})`
    );

    setTitle("");
    setMessage("");
    setAudience("All");
    setRecipientType("Students");
    setTranslated("");
  };

  return (
    <div>
      <h2>Notice Board</h2>
      <p>Create and send notices to students and parents</p>

      <div style={styles.card}>
        {/* Title */}
        <div style={styles.field}>
          <label>Notice Title</label>
          <input
            type="text"
            placeholder="Holiday Announcement"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={styles.input}
          />
        </div>

        {/* Message */}
        <div style={styles.field}>
          <label>Notice Message</label>
          <textarea
            rows="4"
            placeholder="School will remain closed tomorrow..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            style={styles.textarea}
          />
        </div>

        {/* Audience */}
        <div style={styles.field}>
          <label>Send To Class</label>
          <select
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            style={styles.select}
          >
            {classes.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </select>
        </div>

        {/* Recipient Type */}
        <div style={styles.field}>
          <label>Recipients</label>
          <select
            value={recipientType}
            onChange={(e) => setRecipientType(e.target.value)}
            style={styles.select}
          >
            {recipients.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={handleTranslate} style={styles.secondaryBtn}>
            Translate with AI
          </button>
          <button onClick={handleSend} style={styles.primaryBtn}>
            Send Notice
          </button>
        </div>

        {/* Translated Preview */}
        {translated && <pre style={styles.preview}>{translated}</pre>}

        {status && <p style={styles.status}>{status}</p>}
      </div>
    </div>
  );
}

const styles = {
  card: {
    background: "#fff",
    padding: "20px",
    borderRadius: "8px",
    maxWidth: "600px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)"
  },
  field: {
    display: "flex",
    flexDirection: "column",
    marginBottom: "14px"
  },
  input: {
    padding: "8px",
    borderRadius: "6px",
    border: "1px solid #ccc"
  },
  textarea: {
    padding: "8px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    resize: "none"
  },
  select: {
    padding: "8px",
    borderRadius: "6px",
    border: "1px solid #ccc"
  },
  primaryBtn: {
    backgroundColor: "var(--color-primary)",
    color: "#fff",
    border: "none",
    padding: "10px 16px",
    borderRadius: "6px",
    cursor: "pointer"
  },
  secondaryBtn: {
    backgroundColor: "#6c757d",
    color: "#fff",
    border: "none",
    padding: "10px 16px",
    borderRadius: "6px",
    cursor: "pointer"
  },
  preview: {
    marginTop: "15px",
    background: "#f7f7f7",
    padding: "10px",
    borderRadius: "6px",
    whiteSpace: "pre-wrap"
  },
  status: {
    marginTop: "10px",
    fontWeight: "bold"
  }
};

export default Notices;
