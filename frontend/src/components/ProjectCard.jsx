import { useNavigate } from "react-router-dom";

export default function ProjectCard({ project, onDelete }) {
  const navigate = useNavigate();

  const priorityColor = {
    low: { bg: "#dcfce7", text: "#16a34a" },
    medium: { bg: "#fef3c7", text: "#d97706" },
    high: { bg: "#fee2e2", text: "#dc2626" },
  };

  const statusConfig = {
    todo: { label: "TO DO", bg: "#eff6ff", text: "#3b82f6" },
    in_progress: { label: "IN PROGRESS", bg: "#fffbeb", text: "#f59e0b" },
    done: { label: "DONE", bg: "#f0fdf4", text: "#16a34a" },
  };

  const priority = priorityColor[project.priority];
  const status = statusConfig[project.status];

  return (
    <div style={styles.card}>
      {/* Priority banner */}
      <div style={{ ...styles.priorityBanner, backgroundColor: priority.bg }}>
        <span style={{ ...styles.priorityText, color: priority.text }}>
          {project.priority.toUpperCase()} PRIORITY
        </span>
      </div>

      <div style={styles.body}>
        <h3 style={styles.title}>{project.title}</h3>
        <p style={styles.id}>PROJECT ID: PROJ-{String(project.id).padStart(4, "0")}</p>
        <p style={styles.description}>
          {project.description || "No description provided."}
        </p>

        {/* Progress bar — visual indicator */}
        <div style={styles.progressSection}>
          <div style={styles.progressLabel}>
            <span style={styles.progressText}>Progress</span>
            <span style={styles.progressPct}>
              {project.status === "done" ? "100%" : project.status === "in_progress" ? "50%" : "0%"}
            </span>
          </div>
          <div style={styles.progressBar}>
            <div style={{
              ...styles.progressFill,
              width: project.status === "done" ? "100%" : project.status === "in_progress" ? "50%" : "0%",
            }} />
          </div>
        </div>

        <div style={styles.footer}>
          <span style={{ ...styles.statusBadge, backgroundColor: status.bg, color: status.text }}>
            {status.label}
          </span>

          <div style={styles.actions}>
            <button onClick={() => navigate(`/projects/${project.id}`)} style={styles.viewBtn}>
              View
            </button>
            <button onClick={() => onDelete(project.id)} style={styles.deleteBtn}>
              ✕
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: {
    backgroundColor: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    overflow: "hidden",
    boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
    transition: "box-shadow 0.2s",
  },
  priorityBanner: {
    padding: "6px 14px",
  },
  priorityText: {
    fontSize: "10px",
    fontWeight: "700",
    letterSpacing: "1px",
  },
  body: {
    padding: "14px 16px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  title: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#1a1a2e",
    margin: 0,
  },
  id: {
    fontSize: "11px",
    color: "#9ca3af",
    fontWeight: "500",
    letterSpacing: "0.3px",
  },
  description: {
    fontSize: "12px",
    color: "#6b7280",
    lineHeight: "1.5",
    margin: 0,
  },
  progressSection: {
    marginTop: "4px",
  },
  progressLabel: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "4px",
  },
  progressText: {
    fontSize: "11px",
    color: "#9ca3af",
    fontWeight: "500",
  },
  progressPct: {
    fontSize: "11px",
    color: "#374151",
    fontWeight: "600",
  },
  progressBar: {
    height: "4px",
    backgroundColor: "#f3f4f6",
    borderRadius: "2px",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#f59e0b",
    borderRadius: "2px",
    transition: "width 0.3s ease",
  },
  footer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "4px",
  },
  statusBadge: {
    padding: "3px 10px",
    borderRadius: "4px",
    fontSize: "10px",
    fontWeight: "700",
    letterSpacing: "0.5px",
  },
  actions: {
    display: "flex",
    gap: "6px",
  },
  viewBtn: {
    padding: "5px 14px",
    backgroundColor: "#1a1a2e",
    color: "#ffffff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600",
  },
  deleteBtn: {
    padding: "5px 10px",
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "700",
  },
};