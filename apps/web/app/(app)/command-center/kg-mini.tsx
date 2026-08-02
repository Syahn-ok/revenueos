"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, User, Briefcase, Radio, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { KG_MINI_NODES, KG_MINI_EDGES } from "./data";

const ICON: Record<string, typeof Building2> = {
  company: Building2,
  employee: User,
  deal: Briefcase,
  signal: Radio,
};
const COLOR: Record<string, string> = {
  company: "#7c6cff",
  employee: "#22d3ee",
  deal: "#ffb454",
  signal: "#ff5d9e",
};

export function KnowledgeGraphMini() {
  const [selected, setSelected] = useState("acct");
  const active = KG_MINI_NODES.find((n) => n.id === selected)!;

  return (
    <div>
      <div className="relative h-44 w-full">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          {KG_MINI_EDGES.map(([a, b], i) => {
            const na = KG_MINI_NODES.find((n) => n.id === a)!;
            const nb = KG_MINI_NODES.find((n) => n.id === b)!;
            return (
              <line key={i} x1={na.x} y1={na.y} x2={nb.x} y2={nb.y} stroke="rgba(255,255,255,0.12)" strokeWidth={0.4} />
            );
          })}
        </svg>
        {KG_MINI_NODES.map((n) => {
          const Icon = ICON[n.kind];
          const color = COLOR[n.kind];
          const isSelected = n.id === selected;
          return (
            <button
              key={n.id}
              onClick={() => setSelected(n.id)}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
            >
              <span
                className={cn("glass flex h-7 w-7 items-center justify-center rounded-full transition-transform", isSelected && "scale-125")}
                style={{ boxShadow: `0 0 0 1.5px ${color}${isSelected ? "" : "77"}` }}
              >
                <Icon className="h-3 w-3" style={{ color }} />
              </span>
              <span className="rounded bg-background/70 px-1 text-[9px] backdrop-blur">{n.label}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Selected: <span className="text-foreground">{active.label}</span>
        </p>
        <Link href="/knowledge-graph" className="flex items-center gap-1 text-xs text-cyan hover:underline">
          Open full graph <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
