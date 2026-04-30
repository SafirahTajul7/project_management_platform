import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProject, updateProject, deleteProject } from "../api/projectApi";

export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState("");
  const [editData, setEditData] = useState({
    title: "", description: "", status: "", priority: "",
  });

  useEffect(() => { fetchProject(); }, [id]);

  const fetchProject = async () => {
    try {
      const res = await getProject(id);
      setProject(res.data);
      setEditData({
        title: res.data.title,
        description: res.data.description || "",
        status: res.data.status,
        priority: res.data.priority,
      });
    } catch (err) {
      setError("Project not found");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await updateProject(id, editData);
      setProject(res.data);
      setIsEditing(false);
    } catch (err) {
      setError("Failed to update");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this project?")) return;
    try {
      await deleteProject(id);
      navigate("/projects");
    } catch (err) {
      setError("Failed to delete");
    }
  };

  const statusConfig = {
    todo: { label: "TO DO", bg: "#eff6ff", text: "#3b82f6" },
    in_progress: { label: "ACTIVE - IN PROGRESS", bg: "#fffbeb", text: "#d97706" },
    done: { label: "COMPLETED", bg: "#f0fdf4", text: "#16a34a" },
  };

  const priorityColor = {
    low: { bg: "#dcfce7", text: "#16a34a" },
    medium: { bg: "#fef3c7", text: "#d97706" },
    high: { bg: "#fee2e2", text: "#dc2626" },
  };

  if (loading) return <p style={styles.empty}>Loading...</p>;
  if (!project) return <p style={styles.empty}>{error}</p>;

  const status = statusConfig[project.status];
  const priority = priorityColor[project.priority];

  return (
    <div style={styles.page}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <div style={styles.sidebarIcon}>⚡</div>
          <div>
            <p style={styles.sidebarTitle}>Project Control</p>
            <p style={styles.sidebarSub}>Site Operations</p>
          </div>
        </div>
        <nav style={styles.nav}>
          {[
            
            { icon: "◈", label: "PROJECTS", active: true },
            
          ].map((item) => (
            <div key={item.label} style={{
              ...styles.navItem,
              ...(item.active ? styles.navItemActive : {})
            }}>
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </nav>
      </div>

      {/* Main */}
      <div style={styles.main}>
        {/* Top bar */}
        <div style={styles.topBar}>
          <button onClick={() => navigate("/projects")} style={styles.backBtn}>
            ← Back to Projects
          </button>
          <h2 style={styles.pageTitle}>{project.title}</h2>

          {!isEditing && (
            <div style={styles.topActions}>
              <button onClick={() => setIsEditing(true)} style={styles.editBtn}>
                ✏️ EDIT
              </button>
              <button onClick={handleDelete} style={styles.deleteBtn}>
                🗑️ DELETE
              </button>
            </div>
          )}
        </div>

        {error && <div style={styles.error}>{error}</div>}

        {!isEditing ? (
          <div style={styles.content}>
            {/* Overview card */}
            <div style={styles.card}>
              <div style={styles.cardTitleRow}>
                <h3 style={styles.cardTitle}>PROJECT OVERVIEW</h3>
                <span style={{
                  ...styles.statusBadge,
                  backgroundColor: status.bg,
                  color: status.text
                }}>
                  {status.label}
                </span>
              </div>

              <p style={styles.description}>
                {project.description || "No description provided for this project."}
              </p>

              <div style={styles.metaGrid}>
                <div style={styles.metaItem}>
                  <p style={styles.metaLabel}>PRIORITY</p>
                  <span style={{
                    ...styles.priorityBadge,
                    backgroundColor: priority.bg,
                    color: priority.text
                  }}>
                    {project.priority.toUpperCase()}
                  </span>
                </div>
                <div style={styles.metaItem}>
                  <p style={styles.metaLabel}>PROJECT ID</p>
                  <p style={styles.metaValue}>PROJ-{String(project.id).padStart(4, "0")}</p>
                </div>
                <div style={styles.metaItem}>
                  <p style={styles.metaLabel}>CREATED</p>
                  <p style={styles.metaValue}>{new Date(project.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>
                </div>
                <div style={styles.metaItem}>
                  <p style={styles.metaLabel}>LAST UPDATED</p>
                  <p style={styles.metaValue}>{new Date(project.updated_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>
                </div>
              </div>
            </div>

            {/* Progress card */}
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>PROJECT PROGRESS</h3>
              <div style={styles.progressSteps}>
                {[
                  { key: "todo", label: "PHASE 1: TO DO", desc: "Project created and queued" },
                  { key: "in_progress", label: "PHASE 2: IN PROGRESS (CURRENT)", desc: "Work actively underway" },
                  { key: "done", label: "PHASE 3: COMPLETED", desc: "All deliverables finished" },
                ].map((step, i) => {
                  const isActive = project.status === step.key;
                  const isDone = (project.status === "in_progress" && i === 0) || project.status === "done";
                  return (
                    <div key={step.key} style={styles.step}>
                      <div style={{
                        ...styles.stepDot,
                        backgroundColor: isActive ? "#f59e0b" : isDone ? "#10b981" : "#e5e7eb",
                      }} />
                      <div>
                        <p style={{
                          ...styles.stepLabel,
                          color: isActive ? "#f59e0b" : isDone ? "#10b981" : "#9ca3af"
                        }}>
                          {step.label}
                        </p>
                        <p style={styles.stepDesc}>{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          // Edit form
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>EDIT PROJECT</h3>
            <form onSubmit={handleUpdate} style={styles.form}>
              <div style={styles.field}>
                <label style={styles.label}>PROJECT TITLE</label>
                <input
                  value={editData.title}
                  onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                  style={styles.input}
                  required
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>DESCRIPTION</label>
                <textarea
                  value={editData.description}
                  onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                  style={{ ...styles.input, height: "100px", resize: "vertical" }}
                />
              </div>
              <div style={styles.row}>
                <div style={{ ...styles.field, flex: 1 }}>
                  <label style={styles.label}>STATUS</label>
                  <select
                    value={editData.status}
                    onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                    style={styles.input}
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
                <div style={{ ...styles.field, flex: 1 }}>
                  <label style={styles.label}>PRIORITY</label>
                  <select
                    value={editData.priority}
                    onChange={(e) => setEditData({ ...editData, priority: e.target.value })}
                    style={styles.input}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div style={styles.formActions}>
                <button type="button" onClick={() => setIsEditing(false)} style={styles.cancelBtn}>
                  CANCEL
                </button>
                <button type="submit" style={styles.saveBtn}>
                  💾 SAVE CHANGES
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { display: "flex", minHeight: "calc(100vh - 56px)", backgroundColor: "#f0f2f5" },
  sidebar: {
    width: "220px", backgroundColor: "#ffffff", borderRight: "1px solid #e5e7eb",
    padding: "24px 16px", display: "flex", flexDirection: "column", gap: "20px",
  },
  sidebarHeader: { display: "flex", alignItems: "center", gap: "10px", paddingBottom: "16px", borderBottom: "1px solid #e5e7eb" },
  sidebarIcon: { width: "36px", height: "36px", backgroundColor: "#1a1a2e", color: "#f59e0b", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" },
  sidebarTitle: { fontSize: "13px", fontWeight: "700", color: "#1a1a2e" },
  sidebarSub: { fontSize: "11px", color: "#9ca3af" },
  nav: { display: "flex", flexDirection: "column", gap: "2px" },
  navItem: { display: "flex", alignItems: "center", gap: "10px", padding: "9px 12px", borderRadius: "6px", fontSize: "12px", fontWeight: "600", color: "#6b7280", cursor: "pointer", letterSpacing: "0.5px" },
  navItemActive: { backgroundColor: "#fef3c7", color: "#f59e0b" },
  main: { flex: 1, padding: "28px 32px" },
  topBar: { display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px", flexWrap: "wrap" },
  backBtn: { background: "none", border: "none", color: "#6b7280", cursor: "pointer", fontSize: "13px", fontWeight: "500", padding: 0 },
  pageTitle: { fontSize: "18px", fontWeight: "700", color: "#1a1a2e", flex: 1 },
  topActions: { display: "flex", gap: "10px" },
  editBtn: { padding: "7px 16px", backgroundColor: "#ffffff", color: "#374151", border: "1px solid #e5e7eb", borderRadius: "6px", cursor: "pointer", fontSize: "12px", fontWeight: "600" },
  deleteBtn: { padding: "7px 16px", backgroundColor: "#fee2e2", color: "#dc2626", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "12px", fontWeight: "600" },
  content: { display: "flex", flexDirection: "column", gap: "16px" },
  card: { backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "10px", padding: "24px", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" },
  cardTitleRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" },
  cardTitle: { fontSize: "12px", fontWeight: "700", color: "#374151", letterSpacing: "1px", marginBottom: "16px" },
  statusBadge: { padding: "4px 12px", borderRadius: "4px", fontSize: "11px", fontWeight: "700", letterSpacing: "0.5px" },
  description: { color: "#4b5563", fontSize: "14px", lineHeight: "1.7", marginBottom: "20px" },
  metaGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" },
  metaItem: { display: "flex", flexDirection: "column", gap: "6px" },
  metaLabel: { fontSize: "10px", color: "#9ca3af", fontWeight: "600", letterSpacing: "0.8px" },
  metaValue: { fontSize: "13px", color: "#1a1a2e", fontWeight: "600" },
  priorityBadge: { padding: "3px 10px", borderRadius: "4px", fontSize: "11px", fontWeight: "700", display: "inline-block" },
  progressSteps: { display: "flex", flexDirection: "column", gap: "16px" },
  step: { display: "flex", alignItems: "flex-start", gap: "12px" },
  stepDot: { width: "12px", height: "12px", borderRadius: "50%", marginTop: "3px", flexShrink: 0 },
  stepLabel: { fontSize: "12px", fontWeight: "700", letterSpacing: "0.3px" },
  stepDesc: { fontSize: "12px", color: "#9ca3af", marginTop: "2px" },
  form: { display: "flex", flexDirection: "column", gap: "16px" },
  field: { display: "flex", flexDirection: "column", gap: "6px" },
  label: { fontSize: "11px", fontWeight: "600", color: "#374151", letterSpacing: "0.8px" },
  input: { padding: "9px 12px", border: "1px solid #e5e7eb", borderRadius: "6px", fontSize: "13px", color: "#1a1a2e", outline: "none", backgroundColor: "#f9fafb", width: "100%", boxSizing: "border-box" },
  row: { display: "flex", gap: "16px" },
  formActions: { display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "4px" },
  cancelBtn: { padding: "8px 18px", backgroundColor: "transparent", color: "#6b7280", border: "1px solid #e5e7eb", borderRadius: "6px", cursor: "pointer", fontSize: "12px", fontWeight: "600" },
  saveBtn: { padding: "8px 20px", backgroundColor: "#f59e0b", color: "#1a1a2e", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "700", fontSize: "12px" },
  error: { backgroundColor: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", padding: "10px 14px", borderRadius: "6px", fontSize: "13px", marginBottom: "16px" },
  empty: { color: "#9ca3af", textAlign: "center", marginTop: "60px" },
};