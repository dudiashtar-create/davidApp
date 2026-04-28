import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ReferenceLine, ResponsiveContainer,
} from "recharts";

const COLORS = [
  "#60a5fa", "#34d399", "#f59e0b", "#f472b6",
  "#a78bfa", "#fb923c", "#2dd4bf", "#e879f9",
];

const CHART_TITLE = {
  daily: "ביצועים שבוע אחרון (בסיס 100)",
  since_may1: "ביצועים מ-1 במאי (בסיס 100)",
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#1e2130", border: "1px solid #334155",
      borderRadius: 8, padding: "10px 14px", fontSize: 12, maxWidth: 220,
    }}>
      <div style={{ color: "#94a3b8", marginBottom: 6 }}>{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ color: p.color, marginBottom: 2 }}>
          {p.name}: {p.value != null ? `${(p.value - 100).toFixed(2)}%` : "—"}
        </div>
      ))}
    </div>
  );
};

export default function HistoryChart({ history, indices, mode }) {
  if (!history.length || !indices.length) return null;

  const names = indices.filter((i) => i.change_pct != null).map((i) => i.name);

  const tickEvery = Math.max(1, Math.floor(history.length / 8));
  const ticks = history
    .filter((_, i) => i % tickEvery === 0)
    .map((d) => d.date);

  return (
    <div style={{
      background: "#1e2130", borderRadius: 12,
      padding: "24px", border: "1px solid #334155",
    }}>
      <h2 style={{ fontSize: 16, marginBottom: 20, color: "#cbd5e1" }}>
        {CHART_TITLE[mode]}
      </h2>
      <ResponsiveContainer width="100%" height={380}>
        <LineChart data={history} margin={{ left: 0, right: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis
            dataKey="date"
            ticks={ticks}
            tickFormatter={(d) => d.slice(5)}
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            axisLine={{ stroke: "#475569" }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => `${(v - 100).toFixed(0)}%`}
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={52}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: 12, paddingTop: 12 }}
            formatter={(v) => <span style={{ color: "#cbd5e1" }}>{v}</span>}
          />
          <ReferenceLine y={100} stroke="#475569" strokeDasharray="4 4" />
          {names.map((name, i) => (
            <Line
              key={name}
              type="monotone"
              dataKey={name}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
