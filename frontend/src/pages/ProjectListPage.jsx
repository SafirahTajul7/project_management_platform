import { useState, useEffect } from "react";
import { getProjects, deleteProject, createProject } from "../api/projectApi";
import ProjectCard from "../components/ProjectCard";
import Modal from "../components/Modal";

export default function ProjectListPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [newProject, setNewProject] = useState({
    title: "",
    description: "",
    status: "todo",
    priority: "medium",
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await getProjects();
      setProjects(res.data);
    } catch (err) {
      setError("Failed to fetch projects");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await createProject(newProject);
      setProjects([...projects, res.data]);
      setIsModalOpen(false);
      setNewProject({ title: "", description: "", status: "todo", priority: "medium" });
    } catch (err) {
      setError("Failed to create project");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    try {
      await deleteProject(id);
      setProjects(projects.filter((p) => p.id !== id));
    } catch (err) {
      setError("Failed to delete project");
    }
  };

  const statusCount = (status) => projects.filter((p) => p.status === status).length;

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

        <button onClick={() => setIsModalOpen(true)} style={styles.newBtn}>
          + New Project
        </button>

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

      {/* Main content */}
      <div style={styles.main}>
        {/* Breadcrumb */}
        <div style={styles.breadcrumb}>
          <span style={styles.breadcrumbLink}>PROJECTS</span>
          <span style={styles.breadcrumbSep}> / </span>
          <span style={styles.breadcrumbCurrent}>ACTIVE PORTFOLIO</span>
        </div>

        <div style={styles.header}>
          <h1 style={styles.title}>Active Projects</h1>
          <button onClick={() => setIsModalOpen(true)} style={styles.addBtn}>
            + New Project
          </button>
        </div>

        {/* Stats row */}
        <div style={styles.statsRow}>
          {[
            { label: "Total", value: projects.length, color: "#1a1a2e" },
            { label: "To Do", value: statusCount("todo"), color: "#3b82f6" },
            { label: "In Progress", value: statusCount("in_progress"), color: "#f59e0b" },
            { label: "Done", value: statusCount("done"), color: "#10b981" },
          ].map((s) => (
            <div key={s.label} style={styles.statCard}>
              <p style={{ ...styles.statValue, color: s.color }}>{s.value}</p>
              <p style={styles.statLabel}>{s.label}</p>
            </div>
          ))}
        </div>

        {error && <div style={styles.error}>{error}</div>}

        {loading ? (
          <p style={styles.empty}>Loading projects...</p>
        ) : projects.length === 0 ? (
          <div style={styles.emptyState}>
            <p style={styles.emptyIcon}>📋</p>
            <p style={styles.emptyTitle}>No projects yet</p>
            <p style={styles.emptySub}>Create your first project to get started</p>
            <button onClick={() => setIsModalOpen(true)} style={styles.addBtn}>
              + New Project
            </button>
          </div>
        ) : (
          <div style={styles.grid}>
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Project">
        <p style={styles.modalSub}>PROJECT SPECIFICATION & DETAILS</p>
        <form onSubmit={handleCreate} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>PROJECT TITLE</label>
            <input
              placeholder="e.g. Website Redesign"
              value={newProject.title}
              onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
              style={styles.input}
              required
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>DESCRIPTION</label>
            <textarea
              placeholder="Define scope and deliverables..."
              value={newProject.description}
              onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
              style={{ ...styles.input, height: "80px", resize: "vertical" }}
            />
          </div>

          <div style={styles.row}>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>PRIORITY LEVEL</label>
              <div style={styles.pillGroup}>
                {["low", "medium", "high"].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setNewProject({ ...newProject, priority: p })}
                    style={{
                      ...styles.pill,
                      ...(newProject.priority === p ? styles.pillActive : {})
                    }}
                  >
                    {p.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>STATUS</label>
              <select
                value={newProject.status}
                onChange={(e) => setNewProject({ ...newProject, status: e.target.value })}
                style={styles.input}
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
          </div>

          <div style={styles.modalActions}>
            <button type="button" onClick={() => setIsModalOpen(false)} style={styles.cancelBtn}>
              CANCEL
            </button>
            <button type="submit" style={styles.submitBtn}>
              ⚡ CREATE PROJECT
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

const styles = {
  page: {
    display: "flex",
    minHeight: "calc(100vh - 56px)",
    backgroundColor: "#f0f2f5",
  },
  sidebar: {
    width: "220px",
    backgroundColor: "#ffffff",
    borderRight: "1px solid #e5e7eb",
    padding: "24px 16px",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  sidebarHeader: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    paddingBottom: "16px",
    borderBottom: "1px solid #e5e7eb",
  },
  sidebarIcon: {
    width: "36px",
    height: "36px",
    backgroundColor: "#1a1a2e",
    color: "#f59e0b",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "16px",
  },
  sidebarTitle: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#1a1a2e",
  },
  sidebarSub: {
    fontSize: "11px",
    color: "#9ca3af",
  },
  newBtn: {
    padding: "9px",
    backgroundColor: "#f59e0b",
    color: "#1a1a2e",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "13px",
    width: "100%",
  },
  nav: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  navItem: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "9px 12px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "600",
    color: "#6b7280",
    cursor: "pointer",
    letterSpacing: "0.5px",
  },
  navItemActive: {
    backgroundColor: "#fef3c7",
    color: "#f59e0b",
  },
  main: {
    flex: 1,
    padding: "28px 32px",
  },
  breadcrumb: {
    fontSize: "11px",
    marginBottom: "16px",
    letterSpacing: "0.5px",
  },
  breadcrumbLink: {
    color: "#9ca3af",
    fontWeight: "500",
  },
  breadcrumbSep: {
    color: "#d1d5db",
  },
  breadcrumbCurrent: {
    color: "#374151",
    fontWeight: "600",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },
  title: {
    fontSize: "22px",
    fontWeight: "700",
    color: "#1a1a2e",
  },
  addBtn: {
    padding: "8px 18px",
    backgroundColor: "#f59e0b",
    color: "#1a1a2e",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "13px",
  },
  statsRow: {
    display: "flex",
    gap: "16px",
    marginBottom: "24px",
  },
  statCard: {
    backgroundColor: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    padding: "14px 20px",
    minWidth: "100px",
  },
  statValue: {
    fontSize: "24px",
    fontWeight: "700",
    marginBottom: "2px",
  },
  statLabel: {
    fontSize: "11px",
    color: "#9ca3af",
    fontWeight: "600",
    letterSpacing: "0.5px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: "16px",
  },
  error: {
    backgroundColor: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#dc2626",
    padding: "10px 14px",
    borderRadius: "6px",
    fontSize: "13px",
    marginBottom: "16px",
  },
  empty: { color: "#9ca3af", textAlign: "center", marginTop: "60px" },
  emptyState: {
    textAlign: "center",
    marginTop: "80px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
  },
  emptyIcon: { fontSize: "40px" },
  emptyTitle: { fontSize: "16px", fontWeight: "600", color: "#374151" },
  emptySub: { fontSize: "13px", color: "#9ca3af", marginBottom: "8px" },
  modalSub: {
    fontSize: "10px",
    color: "#9ca3af",
    letterSpacing: "1px",
    fontWeight: "600",
    marginBottom: "20px",
    marginTop: "-8px",
  },
  form: { display: "flex", flexDirection: "column", gap: "16px" },
  field: { display: "flex", flexDirection: "column", gap: "6px" },
  label: { fontSize: "11px", fontWeight: "600", color: "#374151", letterSpacing: "0.8px" },
  input: {
    padding: "9px 12px",
    border: "1px solid #e5e7eb",
    borderRadius: "6px",
    fontSize: "13px",
    color: "#1a1a2e",
    outline: "none",
    backgroundColor: "#f9fafb",
    width: "100%",
    boxSizing: "border-box",
  },
  row: { display: "flex", gap: "16px" },
  pillGroup: { display: "flex", gap: "6px" },
  pill: {
    padding: "6px 12px",
    border: "1px solid #e5e7eb",
    borderRadius: "4px",
    fontSize: "11px",
    fontWeight: "600",
    cursor: "pointer",
    backgroundColor: "#f9fafb",
    color: "#6b7280",
    letterSpacing: "0.5px",
  },
  pillActive: {
    backgroundColor: "#1a1a2e",
    color: "#f59e0b",
    border: "1px solid #1a1a2e",
  },
  modalActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "4px",
  },
  cancelBtn: {
    padding: "8px 18px",
    backgroundColor: "transparent",
    color: "#6b7280",
    border: "1px solid #e5e7eb",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600",
    letterSpacing: "0.5px",
  },
  submitBtn: {
    padding: "8px 20px",
    backgroundColor: "#f59e0b",
    color: "#1a1a2e",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "12px",
    letterSpacing: "0.5px",
  },
};