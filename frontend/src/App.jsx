import { useState } from "react";
import { useMarketData } from "./hooks/useMarketData";
import IndexCard from "./components/IndexCard";
import YtdBarChart from "./components/YtdBarChart";
import HistoryChart from "./components/HistoryChart";

const MAY1_2026 = new Date("2026-05-01");
const MAY1_AVAILABLE = new Date() >= MAY1_2026;

const MODES = [
  { key: "daily",      label: "יומי" },
  ...(MAY1_AVAILABLE ? [{ key: "since_may1", label: "מ-1 במאי" }] : []),
];

const styles = {
  container: { maxWidth: 1100, margin: "0 auto", padding: "32px 20px" },
  header: {
    display: "flex", justifyContent: "space-between",
    alignItems: "flex-start", marginBottom: 20,
  },
  title: { fontSize: 26, fontWeight: 700, color: "#f1f5f9" },
  subtitle: { fontSize: 13, color: "#64748b", marginTop: 4 },
  controls: {
    display: "flex", alignItems: "center", gap: 12, marginBottom: 28,
  },
  toggleGroup: {
    display: "flex", background: "#1e2130",
    border: "1px solid #334155", borderRadius: 10, padding: 4, gap: 4,
  },
  refreshBtn: {
    background: "#1e2130", border: "1px solid #334155",
    color: "#94a3b8", borderRadius: 8, padding: "8px 16px",
    cursor: "pointer", fontSize: 13,
  },
  cards: { display: "flex", flexWrap: "wrap", gap: 16, marginBottom: 28 },
  chartsGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 },
  error: {
    background: "#450a0a", border: "1px solid #7f1d1d",
    borderRadius: 10, padding: "16px 20px", color: "#fca5a5", marginBottom: 24,
  },
  spinner: {
    display: "flex", justifyContent: "center", alignItems: "center",
    height: 200, fontSize: 16, color: "#64748b",
  },
};

function tabStyle(active) {
  return {
    padding: "7px 18px", borderRadius: 7, fontSize: 14, fontWeight: 600,
    cursor: "pointer", border: "none", transition: "all 0.15s",
    background: active ? "#3b82f6" : "transparent",
    color: active ? "#fff" : "#94a3b8",
  };
}

export default function App() {
  const [mode, setMode] = useState("daily");
  const { indices, history, loading, error, refresh } = useMarketData(mode);

  const now = new Date().toLocaleString("he-IL", {
    hour: "2-digit", minute: "2-digit", day: "2-digit",
    month: "2-digit", year: "numeric",
  });

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <div style={styles.title}>מדדי שוק ההון</div>
          <div style={styles.subtitle}>עדכון אחרון: {now} · מרענן כל 60 שניות</div>
        </div>
        <button style={styles.refreshBtn} onClick={refresh}>⟳ רענן</button>
      </div>

      <div style={styles.controls}>
        <div style={styles.toggleGroup}>
          {MODES.map(({ key, label }) => (
            <button
              key={key}
              style={tabStyle(mode === key)}
              onClick={() => setMode(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {loading ? (
        <div style={styles.spinner}>טוען נתונים...</div>
      ) : (
        <>
          <div style={styles.cards}>
            {indices.map((idx) => (
              <IndexCard key={idx.symbol} {...idx} mode={mode} />
            ))}
          </div>
          <div style={styles.chartsGrid}>
            <YtdBarChart indices={indices} mode={mode} />
            <HistoryChart history={history} indices={indices} mode={mode} />
          </div>
        </>
      )}
    </div>
  );
}
