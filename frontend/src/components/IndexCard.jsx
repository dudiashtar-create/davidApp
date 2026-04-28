const fmt = (n) =>
  n == null ? "—" : n.toLocaleString("he-IL", { maximumFractionDigits: 2 });

const MODE_LABEL = {
  daily: "שינוי יומי",
  since_may1: "שינוי מ-1 במאי",
};

export default function IndexCard({ name, currency, current, change_pct, mode }) {
  const positive = change_pct >= 0;
  const color = change_pct == null ? "#94a3b8" : positive ? "#22c55e" : "#ef4444";
  const arrow = change_pct == null ? "" : positive ? "▲" : "▼";

  return (
    <div style={{
      background: "#1e2130",
      borderRadius: 12,
      padding: "20px 24px",
      border: `1px solid ${change_pct == null ? "#334155" : positive ? "#166534" : "#7f1d1d"}`,
      display: "flex",
      flexDirection: "column",
      gap: 8,
      minWidth: 160,
    }}>
      <div style={{ fontSize: 13, color: "#94a3b8", fontWeight: 600 }}>{name}</div>
      <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 0.5 }}>
        {fmt(current)}
        <span style={{ fontSize: 12, color: "#64748b", marginRight: 4 }}>{currency}</span>
      </div>
      <div style={{ fontSize: 18, fontWeight: 700, color }}>
        {arrow} {change_pct == null ? "—" : `${Math.abs(change_pct).toFixed(2)}%`}
      </div>
      <div style={{ fontSize: 11, color: "#475569" }}>{MODE_LABEL[mode] ?? ""}</div>
    </div>
  );
}
