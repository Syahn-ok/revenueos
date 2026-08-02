"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { HEATMAP, HEATMAP_ROWS, HEATMAP_COLS } from "./data";

function colorFor(value: number) {
  // low -> violet-tinted dark, high -> hot cyan/amber blend
  if (value < 30) return "rgba(124,108,255,0.18)";
  if (value < 55) return "rgba(34,211,238,0.35)";
  if (value < 80) return "rgba(34,211,238,0.65)";
  return "rgba(255,180,84,0.85)";
}

export function EngagementHeatmap() {
  const [active, setActive] = useState<{ row: number; col: number } | null>(null);

  return (
    <div>
      <div className="flex gap-1 pl-10">
        {HEATMAP_COLS.map((c) => (
          <div key={c} className="flex-1 text-center font-mono text-[10px] text-muted-foreground">
            {c}h
          </div>
        ))}
      </div>
      <div className="mt-1 space-y-1">
        {HEATMAP_ROWS.map((row, ri) => (
          <div key={row} className="flex items-center gap-1">
            <span className="w-9 shrink-0 text-[10px] text-muted-foreground">{row}</span>
            {HEATMAP[ri].map((v, ci) => {
              const isActive = active?.row === ri && active?.col === ci;
              return (
                <button
                  key={ci}
                  onMouseEnter={() => setActive({ row: ri, col: ci })}
                  onClick={() => setActive({ row: ri, col: ci })}
                  className={cn(
                    "h-6 flex-1 rounded-sm transition-transform",
                    isActive && "scale-110 ring-1 ring-white/40"
                  )}
                  style={{ background: colorFor(v) }}
                />
              );
            })}
          </div>
        ))}
      </div>
      <p className="mt-3 font-mono text-xs text-muted-foreground">
        {active
          ? `${HEATMAP_ROWS[active.row]} · ${HEATMAP_COLS[active.col]}:00–${HEATMAP_COLS[(active.col + 1) % 6]}:00 — ${HEATMAP[active.row][active.col]}% engagement intensity`
          : "Hover or tap a cell to inspect engagement intensity"}
      </p>
    </div>
  );
}
