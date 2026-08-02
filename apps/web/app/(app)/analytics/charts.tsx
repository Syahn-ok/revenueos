"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const channelData = [
  { channel: "Email", pipeline: 1.4, color: "#7c6cff" },
  { channel: "LinkedIn", pipeline: 1.1, color: "#22d3ee" },
  { channel: "Ads", pipeline: 0.6, color: "#ffb454" },
  { channel: "Direct", pipeline: 0.3, color: "#ff5d9e" },
];

export function ChannelAttributionChart() {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={channelData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barSize={36}>
        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
        <XAxis dataKey="channel" tickLine={false} axisLine={false} tick={{ fill: "#9797a6", fontSize: 12 }} />
        <YAxis tickLine={false} axisLine={false} tick={{ fill: "#9797a6", fontSize: 12 }} tickFormatter={(v) => `$${v}M`} width={44} />
        <Tooltip
          cursor={{ fill: "rgba(255,255,255,0.04)" }}
          contentStyle={{ background: "#0d0d13", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, fontSize: 12 }}
          formatter={(value) => [`$${value}M`, "Pipeline"]}
        />
        <Bar dataKey="pipeline" radius={[8, 8, 8, 8]}>
          {channelData.map((d, i) => (
            <Cell key={i} fill={d.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
