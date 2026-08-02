"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { RadialGauge } from "@/components/shared/gauges";
import { OpsBar } from "./ops-bar";
import { RevenueChart } from "./revenue-chart";
import { ThreatRadar } from "./threat-radar";
import { EngagementHeatmap } from "./heatmap";
import { KnowledgeGraphMini } from "./kg-mini";
import {
  PIPELINE_STAGES,
  BUYING_PROBABILITY,
  AI_CONFIDENCE,
  TOP_DEALS,
  COMPETITOR_MOVEMENTS,
  AGENT_STATUS,
  STRATEGY_TIMELINE,
  TOP_ACCOUNTS,
} from "./data";
import {
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Swords,
  Building2,
} from "lucide-react";

const STATUS_DOT: Record<string, string> = {
  active: "bg-[#66e6a0] shadow-[0_0_8px_1px_rgba(102,230,160,0.6)]",
  idle: "bg-white/20",
  attention: "bg-amber shadow-[0_0_8px_1px_rgba(255,180,84,0.6)]",
};

const TREND_ICON = { up: ArrowUpRight, down: ArrowDownRight, flat: Minus } as const;
const TREND_COLOR = { up: "text-[#66e6a0]", down: "text-rose", flat: "text-muted-foreground" } as const;

function Panel({
  title,
  span,
  action,
  children,
}: {
  title: string;
  span: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("glass rounded-xl p-4", span)}>
      <div className="flex items-center justify-between">
        <p className="kicker">{title}</p>
        {action}
      </div>
      <div className="mt-3">{children}</div>
    </div>
  );
}

export function CommandCenter() {
  return (
    <div className="space-y-4">
      <OpsBar />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
        <Panel title="Revenue prediction (next Q)" span="lg:col-span-3">
          <p className="font-mono text-2xl font-semibold tabular-nums">$31.3M</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-[#66e6a0]">
            <TrendingUp className="h-3 w-3" /> $27.3M – $35.3M range
          </p>
        </Panel>

        <Panel title="Aggregate deal value" span="lg:col-span-3">
          <p className="font-mono text-2xl font-semibold tabular-nums">$8.4M</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-[#66e6a0]">
            <TrendingUp className="h-3 w-3" /> +27% QoQ
          </p>
        </Panel>

        <Panel title="Buying probability" span="lg:col-span-3">
          <div className="flex items-center gap-3">
            <RadialGauge value={BUYING_PROBABILITY.average} size={56} color="#22d3ee" />
            <p className="text-xs text-muted-foreground">Portfolio-wide average across 312 active accounts</p>
          </div>
        </Panel>

        <Panel title="AI confidence" span="lg:col-span-3">
          <div className="flex items-center gap-3">
            <RadialGauge value={AI_CONFIDENCE.average} size={56} color="#7c6cff" />
            <p className="text-xs text-muted-foreground">Aggregate confidence across all reasoning agents</p>
          </div>
        </Panel>

        <Panel title="Revenue prediction" span="lg:col-span-7">
          <RevenueChart />
        </Panel>

        <Panel title="Pipeline" span="lg:col-span-5">
          <div className="space-y-3">
            {PIPELINE_STAGES.map((s) => (
              <div key={s.stage}>
                <div className="flex items-center justify-between text-xs">
                  <span>{s.stage}</span>
                  <span className="font-mono text-muted-foreground">{s.count.toLocaleString()}</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet to-cyan"
                    style={{ width: `${Math.min(100, s.value)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Threat map" span="lg:col-span-6" action={<Swords className="h-3.5 w-3.5 text-rose" />}>
          <ThreatRadar />
        </Panel>

        <Panel title="Competitor movement" span="lg:col-span-6">
          <ul className="space-y-3">
            {COMPETITOR_MOVEMENTS.map((c, i) => (
              <li key={i} className="flex items-start gap-2 text-xs">
                <span
                  className={cn(
                    "mt-1 h-1.5 w-1.5 shrink-0 rounded-full",
                    c.impact === "high" ? "bg-rose" : "bg-white/30"
                  )}
                />
                <div className="flex-1">
                  <p className="text-foreground/90">
                    <span className="font-medium">{c.competitor}</span> — {c.event}
                  </p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">{c.time}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Agent status" span="lg:col-span-5">
          <ul className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
            {AGENT_STATUS.map((a) => (
              <li key={a.name} className="flex items-center gap-2 text-xs">
                <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", STATUS_DOT[a.status])} />
                <span className="truncate">{a.name}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Knowledge graph" span="lg:col-span-7">
          <KnowledgeGraphMini />
        </Panel>

        <Panel title="Strategy timeline" span="lg:col-span-6">
          <div className="relative space-y-4 border-l border-white/10 pl-4">
            {STRATEGY_TIMELINE.map((t, i) => (
              <div key={i} className="relative">
                <span
                  className={cn(
                    "absolute -left-[21px] top-1 h-2 w-2 rounded-full",
                    t.type === "past" ? "bg-white/30" : "bg-cyan"
                  )}
                />
                <p className="font-mono text-[10px] text-muted-foreground">{t.date}</p>
                <p className="text-xs text-foreground/90">{t.label}</p>
                <p className="text-[10px] text-muted-foreground">{t.account}</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Company intelligence" span="lg:col-span-6" action={<Building2 className="h-3.5 w-3.5 text-muted-foreground" />}>
          <ul className="space-y-3">
            {TOP_ACCOUNTS.map((a) => (
              <li key={a.name} className="flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground/90">{a.name}</p>
                  <Badge variant="secondary" className="mt-0.5 text-[9px] font-normal">{a.stage}</Badge>
                </div>
                <div className="flex shrink-0 items-center gap-3 font-mono">
                  <span title="ICP score">ICP {a.icp}</span>
                  <span className={cn(a.risk > 40 ? "text-rose" : "text-[#66e6a0]")}>risk {a.risk}</span>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Deal value — top accounts" span="lg:col-span-12">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {TOP_DEALS.map((d) => {
              const TrendIcon = TREND_ICON[d.trend];
              return (
                <div key={d.account} className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                  <p className="truncate text-xs font-medium">{d.account}</p>
                  <p className="mt-1 font-mono text-lg font-semibold">{d.value}</p>
                  <div className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground">
                    <span>{d.stage}</span>
                    <TrendIcon className={cn("h-3 w-3", TREND_COLOR[d.trend])} />
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel title="Engagement heatmap" span="lg:col-span-12">
          <EngagementHeatmap />
        </Panel>
      </div>

      <div className="text-right">
        <Link href="/analytics" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          Full analytics <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
