"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const data = [
  { month: "Feb", pipeline: 1.2, influenced: 0.6 },
  { month: "Mar", pipeline: 1.6, influenced: 0.9 },
  { month: "Apr", pipeline: 1.9, influenced: 1.1 },
  { month: "May", pipeline: 2.4, influenced: 1.5 },
  { month: "Jun", pipeline: 2.2, influenced: 1.7 },
  { month: "Jul", pipeline: 3.1, influenced: 2.3 },
  { month: "Aug", pipeline: 3.8, influenced: 2.9 },
];

export function PipelineChart() {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="pipelineFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7c6cff" stopOpacity={0.45} />
            <stop offset="100%" stopColor="#7c6cff" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="influencedFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tick={{ fill: "#9797a6", fontSize: 12 }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fill: "#9797a6", fontSize: 12 }}
          tickFormatter={(v) => `$${v}M`}
          width={48}
        />
        <Tooltip
          contentStyle={{
            background: "#0d0d13",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 12,
            fontSize: 12,
          }}
          labelStyle={{ color: "#f4f4f7" }}
          formatter={(value, name) => [
            `$${value}M`,
            name === "pipeline" ? "Total pipeline" : "Agent-influenced",
          ]}
        />
        <Area
          type="monotone"
          dataKey="pipeline"
          stroke="#7c6cff"
          strokeWidth={2}
          fill="url(#pipelineFill)"
        />
        <Area
          type="monotone"
          dataKey="influenced"
          stroke="#22d3ee"
          strokeWidth={2}
          fill="url(#influencedFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
