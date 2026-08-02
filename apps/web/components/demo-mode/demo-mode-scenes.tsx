"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { RadialGauge } from "@/components/shared/gauges";
import { FileCheck2, Sparkles } from "lucide-react";
import { useStaggerReveal } from "@/hooks/use-stagger-reveal";
import {
  DEMO_AGENTS,
  DEMO_DOSSIER_FIELDS,
  DEMO_GRAPH_NODES,
  DEMO_GRAPH_EDGES,
  DEMO_BOARDROOM_TURNS,
  DEMO_SIMULATION,
  DEMO_TWIN_TILES,
  DEMO_STRATEGY_STEPS,
  DEMO_OUTREACH_EMAIL,
  DEMO_SUMMARY,
} from "./scenes-data";

const itemMotion = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
};

export function AgentsWakeScene() {
  const revealed = useStaggerReveal(DEMO_AGENTS.length, 420);
  return (
    <div className="grid grid-cols-4 gap-4 sm:grid-cols-8">
      {DEMO_AGENTS.map((a, i) => {
        const isOn = i < revealed;
        const Icon = a.icon;
        return (
          <motion.div
            key={a.name}
            animate={{ scale: isOn ? 1 : 0.85, opacity: isOn ? 1 : 0.3 }}
            className="flex flex-col items-center gap-1.5"
          >
            <span
              className="flex h-12 w-12 items-center justify-center rounded-full sm:h-14 sm:w-14"
              style={{ boxShadow: isOn ? `0 0 0 2px ${a.color}, 0 0 24px -4px ${a.color}` : `0 0 0 1.5px ${a.color}40` }}
            >
              <Icon className="h-5 w-5" style={{ color: a.color }} strokeWidth={1.6} />
            </span>
            <span className="text-center text-[9px] leading-tight text-muted-foreground sm:text-[10px]">{a.name}</span>
          </motion.div>
        );
      })}
    </div>
  );
}

export function ResearchScene() {
  const revealed = useStaggerReveal(DEMO_DOSSIER_FIELDS.length, 520);
  return (
    <div className="mx-auto max-w-md space-y-2">
      {DEMO_DOSSIER_FIELDS.slice(0, revealed).map((f) => (
        <motion.div key={f.label} {...itemMotion} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm">
          <span className="text-muted-foreground">{f.label}</span>
          <span className="font-medium">{f.value}</span>
        </motion.div>
      ))}
    </div>
  );
}

export function GraphGrowScene() {
  const revealed = useStaggerReveal(DEMO_GRAPH_NODES.length, 480);
  return (
    <div className="relative mx-auto h-64 w-full max-w-md">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        {DEMO_GRAPH_EDGES.map(([a, b], i) => {
          if (a >= revealed || b >= revealed) return null;
          const na = DEMO_GRAPH_NODES[a];
          const nb = DEMO_GRAPH_NODES[b];
          return <line key={i} x1={na.x} y1={na.y} x2={nb.x} y2={nb.y} stroke="rgba(124,108,255,0.4)" strokeWidth={0.4} />;
        })}
      </svg>
      {DEMO_GRAPH_NODES.slice(0, revealed).map((n, i) => (
        <motion.div
          key={n.id}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
          style={{ left: `${n.x}%`, top: `${n.y}%` }}
        >
          <span className={cn("glass flex items-center justify-center rounded-full", i === 0 ? "h-9 w-9" : "h-6 w-6")}>
            <span className={cn("rounded-full bg-violet", i === 0 ? "h-2.5 w-2.5" : "h-1.5 w-1.5")} />
          </span>
          <span className="rounded bg-background/70 px-1 text-[9px] backdrop-blur">{n.label}</span>
        </motion.div>
      ))}
    </div>
  );
}

export function BoardroomScene() {
  const revealed = useStaggerReveal(DEMO_BOARDROOM_TURNS.length, 1150);
  return (
    <div className="mx-auto max-w-lg space-y-3">
      {DEMO_BOARDROOM_TURNS.slice(0, revealed).map((t, i) => (
        <motion.div key={i} {...itemMotion} className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
          <p className="text-xs font-medium" style={{ color: t.color }}>{t.speaker}</p>
          <p className="mt-1 text-sm text-foreground/90">{t.text}</p>
        </motion.div>
      ))}
    </div>
  );
}

export function SimulationScene() {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const id = window.setTimeout(() => setValue(DEMO_SIMULATION.confidence), 200);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-6">
      <RadialGauge value={value} size={120} color="#22d3ee" label="confidence" />
      <div className="grid grid-cols-2 gap-4 text-center">
        <div>
          <p className="text-xl font-semibold tabular-nums">{DEMO_SIMULATION.pipeline}</p>
          <p className="text-xs text-muted-foreground">Projected deal value</p>
        </div>
        <div>
          <p className="text-xl font-semibold tabular-nums">{DEMO_SIMULATION.meetings}</p>
          <p className="text-xs text-muted-foreground">Projected meetings</p>
        </div>
      </div>
    </div>
  );
}

export function TwinScene() {
  const revealed = useStaggerReveal(DEMO_TWIN_TILES.length, 480);
  return (
    <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
      {DEMO_TWIN_TILES.slice(0, revealed).map((t) => (
        <motion.div key={t.label} {...itemMotion} className="rounded-lg border border-white/10 bg-white/[0.03] p-4 text-center">
          <p className="text-lg font-semibold">{t.value}</p>
          <p className="text-xs text-muted-foreground">{t.label}</p>
        </motion.div>
      ))}
    </div>
  );
}

export function StrategyScene() {
  const revealed = useStaggerReveal(DEMO_STRATEGY_STEPS.length, 620);
  return (
    <div className="relative mx-auto max-w-md space-y-4 border-l border-white/10 pl-4">
      {DEMO_STRATEGY_STEPS.slice(0, revealed).map((s, i) => (
        <motion.div key={i} {...itemMotion} className="relative">
          <span className="absolute -left-[21px] top-1 h-2 w-2 rounded-full bg-cyan" />
          <p className="text-sm text-foreground/90">{s}</p>
        </motion.div>
      ))}
    </div>
  );
}

export function OutreachScene() {
  const [chars, setChars] = useState(0);
  useEffect(() => {
    setChars(0);
    const id = window.setInterval(() => {
      setChars((c) => (c >= DEMO_OUTREACH_EMAIL.length ? c : c + 3));
    }, 20);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="mx-auto max-w-lg rounded-xl border border-white/10 bg-white/[0.03] p-5">
      <p className="mb-3 text-xs uppercase tracking-wider text-muted-foreground">First-touch email · draft</p>
      <p className="whitespace-pre-line font-mono text-xs leading-relaxed text-foreground/90">
        {DEMO_OUTREACH_EMAIL.slice(0, chars)}
        <span className="animate-pulse">▌</span>
      </p>
    </div>
  );
}

export function PresentationScene() {
  const revealed = useStaggerReveal(DEMO_SUMMARY.length, 350);
  return (
    <div className="mx-auto max-w-lg text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#66e6a0]/15">
        <FileCheck2 className="h-6 w-6 text-[#66e6a0]" />
      </span>
      <p className="mt-3 text-lg font-semibold">Presentation deck generated</p>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {DEMO_SUMMARY.slice(0, revealed).map((s) => (
          <motion.div key={s.label} {...itemMotion}>
            <p className="text-xl font-semibold tabular-nums text-gradient-static">{s.value}</p>
            <p className="mt-1 text-[10px] uppercase tracking-wide text-muted-foreground">{s.label}</p>
          </motion.div>
        ))}
      </div>
      <Badge variant="secondary" className="mt-6 gap-1 font-normal">
        <Sparkles className="h-3 w-3" /> Ready for human approval
      </Badge>
    </div>
  );
}
