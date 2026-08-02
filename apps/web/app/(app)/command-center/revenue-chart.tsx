"use client";

import {
  Area,
  ComposedChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { REVENUE_FORECAST } from "./data";

const data = REVENUE_FORECAST.map((d) => ({
  ...d,
  band: d.high != null && d.low != null ? d.high - d.low : 0,
  mid: d.actual ?? (d.high != null && d.low != null ? (d.high + d.low) / 2 : null),
}));

export function RevenueChart() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7c6cff" stopOpacity={0.4} />
            <stop offset="100%" stopColor="#7c6cff" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "#9797a6", fontSize: 10 }} />
        <YAxis tickLine={false} axisLine={false} tick={{ fill: "#9797a6", fontSize: 10 }} tickFormatter={(v) => `$${v}M`} width={38} />
        <Tooltip
          contentStyle={{ background: "#0d0d13", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, fontSize: 11 }}
          formatter={(value, name) =>
            name === "band" ? [undefined, undefined] : [`$${Number(value).toFixed(1)}M`, name === "mid" ? "Predicted" : "Actual"]
          }
        />
        <Area dataKey="low" stackId="band" stroke="none" fill="transparent" />
        <Area dataKey="band" stackId="band" stroke="none" fill="url(#revFill)" />
        <Line dataKey="actual" stroke="#7c6cff" strokeWidth={2} dot={false} connectNulls={false} />
        <Line dataKey="mid" stroke="#22d3ee" strokeWidth={2} strokeDasharray="4 3" dot={false} connectNulls={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
