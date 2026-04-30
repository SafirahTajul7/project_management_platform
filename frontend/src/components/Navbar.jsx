import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.left}>
        <span style={styles.logo}>⚡ PROJECTPRO</span>
        {isAuthenticated && (
          <div style={styles.links}>
            <Link to="/projects" style={styles.navLink}>Projects</Link>
          </div>
        )}
      </div>

      {isAuthenticated && (
        <div style={styles.right}>
          <div style={styles.userBadge}>
            <div style={styles.avatar}>
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <span style={styles.username}>{user?.username}</span>
          </div>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Sign Out
          </button>
        </div>
      )}
    </nav>
  );
}

const styles = {
  nav: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0 28px",
    height: "56px",
    backgroundColor: "#ffffff",
    borderBottom: "1px solid #e5e7eb",
    position: "sticky",
    top: 0,
    zIndex: 100,
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  },
  left: {
    display: "flex",
    alignItems: "center",
    gap: "32px",
  },
  logo: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#1a1a2e",
    letterSpacing: "1px",
  },
  links: {
    display: "flex",
    gap: "4px",
  },
  navLink: {
    padding: "6px 14px",
    color: "#f59e0b",
    textDecoration: "none",
    fontSize: "13px",
    fontWeight: "600",
    borderBottom: "2px solid #f59e0b",
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  userBadge: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  avatar: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    backgroundColor: "#1a1a2e",
    color: "#f59e0b",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "13px",
    fontWeight: "700",
  },
  username: {
    fontSize: "13px",
    color: "#374151",
    fontWeight: "500",
  },
  logoutBtn: {
    padding: "6px 16px",
    backgroundColor: "transparent",
    color: "#6b7280",
    border: "1px solid #e5e7eb",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "500",
  },
};