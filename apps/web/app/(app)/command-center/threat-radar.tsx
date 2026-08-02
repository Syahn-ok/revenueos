"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { THREATS, type Threat } from "./data";

function polar(angleDeg: number, radiusPct: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: 50 + radiusPct * Math.cos(rad), y: 50 + radiusPct * Math.sin(rad) };
}

export function ThreatRadar() {
  const [selectedId, setSelectedId] = useState<string>(THREATS[0].id);
  const selected = THREATS.find((t) => t.id === selectedId) as Threat;

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="relative mx-auto h-56 w-56 shrink-0">
        <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
          {[15, 30, 45].map((r) => (
            <circle key={r} cx={50} cy={50} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={0.4} />
          ))}
          <line x1={50} y1={4} x2={50} y2={96} stroke="rgba(255,255,255,0.05)" strokeWidth={0.3} />
          <line x1={4} y1={50} x2={96} y2={50} stroke="rgba(255,255,255,0.05)" strokeWidth={0.3} />

          <g style={{ transformOrigin: "50px 50px", animation: "spin-slow 6s linear infinite" }}>
            <path d="M50 50 L50 4 A46 46 0 0 1 78 16 Z" fill="url(#radar-sweep)" opacity={0.5} />
          </g>
          <defs>
            <linearGradient id="radar-sweep" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
            </linearGradient>
          </defs>

          {THREATS.map((t) => {
            const radius = 44 - (t.severity / 100) * 32;
            const { x, y } = polar(t.angle, radius);
            const isSelected = t.id === selectedId;
            const color = t.type === "competitor" ? "#ff5d9e" : "#ffb454";
            return (
              <g key={t.id} className="cursor-pointer" onClick={() => setSelectedId(t.id)}>
                {isSelected && <circle cx={x} cy={y} r={5} fill="none" stroke={color} strokeWidth={0.6} opacity={0.7} />}
                <circle cx={x} cy={y} r={t.severity > 70 ? 2.6 : 1.9} fill={color} opacity={isSelected ? 1 : 0.75} />
              </g>
            );
          })}

          <circle cx={50} cy={50} r={1.4} fill="#f4f4f7" />
        </svg>
      </div>

      <div className="flex-1 space-y-1.5">
        {THREATS.map((t) => {
          const color = t.type === "competitor" ? "#ff5d9e" : "#ffb454";
          const isSelected = t.id === selectedId;
          return (
            <button
              key={t.id}
              onClick={() => setSelectedId(t.id)}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors",
                isSelected ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"
              )}
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color }} />
              <span className="truncate text-foreground/90">{t.label}</span>
              <span className="ml-auto shrink-0 font-mono text-muted-foreground">{t.severity}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
