import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, Cell, ResponsiveContainer,
} from "recharts";

const CHART_TITLE = {
  daily: "שינוי יומי — כל המדדים",
  since_may1: "שינוי מ-1 במאי — כל המדדים",
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  const color = d.value >= 0 ? "#22c55e" : "#ef4444";
  return (
    <div style={{
      background: "#1e2130", border: "1px solid #334155",
      borderRadius: 8, padding: "10px 14px", fontSize: 14,
    }}>
      <div style={{ color: "#94a3b8", marginBottom: 4 }}>{d.payload.name}</div>
      <div style={{ color, fontWeight: 700 }}>
        {d.value >= 0 ? "+" : ""}{d.value?.toFixed(2)}%
      </div>
    </div>
  );
};

export default function YtdBarChart({ indices, mode }) {
  const data = indices
    .filter((i) => i.change_pct != null)
    .sort((a, b) => b.change_pct - a.change_pct);

  return (
    <div style={{
      background: "#1e2130", borderRadius: 12,
      padding: "24px", border: "1px solid #334155",
    }}>
      <h2 style={{ fontSize: 16, marginBottom: 20, color: "#cbd5e1" }}>
        {CHART_TITLE[mode]}
      </h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} layout="vertical" margin={{ left: 20, right: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
          <XAxis
            type="number"
            tickFormatter={(v) => `${v}%`}
            tick={{ fill: "#94a3b8", fontSize: 12 }}
            axisLine={{ stroke: "#475569" }}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fill: "#cbd5e1", fontSize: 13 }}
            axisLine={false}
            tickLine={false}
            width={90}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
          <ReferenceLine x={0} stroke="#475569" strokeWidth={2} />
          <Bar dataKey="change_pct" radius={[0, 6, 6, 0]} maxBarSize={28}>
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.change_pct >= 0 ? "#22c55e" : "#ef4444"}
                fillOpacity={0.85}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
