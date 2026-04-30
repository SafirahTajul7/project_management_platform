export default function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <h2 style={styles.title}>{title}</h2>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>
        <div style={styles.body}>{children}</div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(0,0,0,0.6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },
  modal: {
    backgroundColor: "#1e1e2e",
    border: "1px solid #313244",
    borderRadius: "12px",
    padding: "24px",
    width: "460px",
    maxWidth: "90%",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
  },
  title: {
    color: "#cdd6f4",
    margin: 0,
    fontSize: "18px",
  },
  closeBtn: {
    background: "none",
    border: "none",
    color: "#a6adc8",
    fontSize: "18px",
    cursor: "pointer",
  },
  body: {
    color: "#cdd6f4",
  },
};