import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { loginUser, registerUser } from "../api/projectApi";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ username: "", email: "", password: "" });
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isRegister) {
        await registerUser(formData);
        const res = await loginUser({ username: formData.username, password: formData.password });
        login(res.data.access_token, { username: formData.username });
      } else {
        const res = await loginUser({ username: formData.username, password: formData.password });
        login(res.data.access_token, { username: formData.username });
      }
      navigate("/projects");
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.brandRow}>
          <span style={styles.brandIcon}>⚡</span>
          <span style={styles.brandName}>PROJECTPRO</span>
        </div>

        <h2 style={styles.title}>{isRegister ? "Create Account" : "Sign In"}</h2>
        <p style={styles.subtitle}>
          {isRegister ? "Fill in your details to get started" : "Enter your credentials to continue"}
        </p>

        {error && <div style={styles.error}>⚠ {error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>USERNAME</label>
            <input
              name="username"
              placeholder="your_username"
              value={formData.username}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>

          {isRegister && (
            <div style={styles.field}>
              <label style={styles.label}>EMAIL ADDRESS</label>
              <input
                name="email"
                type="email"
                placeholder="you@email.com"
                value={formData.email}
                onChange={handleChange}
                style={styles.input}
                required
              />
            </div>
          )}

          <div style={styles.field}>
            <label style={styles.label}>PASSWORD</label>
            <input
              name="password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>

          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? "Please wait..." : isRegister ? "CREATE ACCOUNT →" : "SIGN IN →"}
          </button>
        </form>

        <p style={styles.toggle}>
          {isRegister ? "Already have an account? " : "Don't have an account? "}
          <span
            onClick={() => { setIsRegister(!isRegister); setError(""); }}
            style={styles.link}
          >
            {isRegister ? "Sign In" : "Register"}
          </span>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f0f2f5",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "40px",
    width: "400px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
  },
  brandRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "28px",
  },
  brandIcon: {
    fontSize: "20px",
    color: "#f59e0b",
  },
  brandName: {
    fontSize: "16px",
    fontWeight: "800",
    color: "#1a1a2e",
    letterSpacing: "2px",
  },
  title: {
    fontSize: "22px",
    fontWeight: "700",
    color: "#1a1a2e",
    marginBottom: "6px",
  },
  subtitle: {
    color: "#6b7280",
    fontSize: "13px",
    marginBottom: "24px",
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
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#374151",
    letterSpacing: "0.8px",
  },
  input: {
    padding: "10px 14px",
    border: "1px solid #e5e7eb",
    borderRadius: "6px",
    fontSize: "14px",
    color: "#1a1a2e",
    outline: "none",
    backgroundColor: "#f9fafb",
  },
  btn: {
    padding: "12px",
    backgroundColor: "#f59e0b",
    color: "#1a1a2e",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "13px",
    letterSpacing: "0.5px",
    marginTop: "4px",
  },
  toggle: {
    color: "#6b7280",
    textAlign: "center",
    fontSize: "13px",
    marginTop: "20px",
  },
  link: {
    color: "#f59e0b",
    cursor: "pointer",
    fontWeight: "600",
  },
};