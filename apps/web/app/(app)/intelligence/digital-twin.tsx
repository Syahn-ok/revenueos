"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { RadialGauge, Sparkline } from "@/components/shared/gauges";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useStaggerReveal } from "@/hooks/use-stagger-reveal";
import { BadgeCheck } from "lucide-react";
import {
  Target,
  ShieldAlert,
  UserPlus,
  Newspaper,
  Crown,
  Swords,
  TrendingUp,
  LineChart,
  Landmark,
  Package,
  Cpu,
  AlertTriangle,
  type LucideIcon,
} from "lucide-react";
import { MODULE_META, MODULE_ORDER, type ModuleId } from "./twin-data";
import * as NORTHWIND from "./twin-data";
import type { DigitalTwinData } from "@/lib/boardroom-types";

const MODULE_ICON: Record<ModuleId, LucideIcon> = {
  leadership: Crown,
  hiring: UserPlus,
  funding: Landmark,
  products: Package,
  news: Newspaper,
  market: LineChart,
  technology: Cpu,
  competitors: Swords,
  risk: ShieldAlert,
  growth: TrendingUp,
  painpoints: AlertTriangle,
  intent: Target,
};

/** Ticks every second so every module's "updated Xs ago" reads as genuinely live. */
function useLiveAge(baseSec: number) {
  const [elapsed, setElapsed] = useState(baseSec);
  useEffect(() => {
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const tier: "fresh" | "warm" | "stale" = elapsed < 60 ? "fresh" : elapsed < 900 ? "warm" : "stale";
  const label =
    elapsed < 60 ? `${elapsed}s ago` : elapsed < 3600 ? `${Math.floor(elapsed / 60)}m ago` : `${Math.floor(elapsed / 3600)}h ago`;
  return { label, tier };
}

const TIER_DOT: Record<string, string> = {
  fresh: "bg-[#66e6a0] shadow-[0_0_8px_1px_rgba(102,230,160,0.7)]",
  warm: "bg-amber shadow-[0_0_8px_1px_rgba(255,180,84,0.5)]",
  stale: "bg-white/25",
};

function ModuleCard({ id, children }: { id: ModuleId; children: React.ReactNode }) {
  const meta = MODULE_META[id];
  const Icon = MODULE_ICON[id];
  const { label, tier } = useLiveAge(meta.baseAgeSec);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="glass flex flex-col rounded-2xl p-5 transition-transform hover:-translate-y-0.5"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: `${meta.color}22` }}>
            <Icon className="h-4 w-4" style={{ color: meta.color }} strokeWidth={1.75} />
          </span>
          <p className="text-sm font-semibold">{meta.title}</p>
        </div>
        <span className={cn("h-1.5 w-1.5 rounded-full", TIER_DOT[tier])} />
      </div>
      <div className="mt-4 flex-1">{children}</div>
      <p className="mt-4 text-[11px] text-muted-foreground">
        {meta.agent} · {label}
      </p>
    </motion.div>
  );
}

function SkeletonCard() {
  return (
    <div className="glass flex flex-col rounded-2xl p-5">
      <div className="flex items-center gap-2">
        <Skeleton className="h-8 w-8 rounded-lg" />
        <Skeleton className="h-4 w-24" />
      </div>
      <div className="mt-4 flex-1 space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
        <Skeleton className="h-3 w-3/5" />
      </div>
      <Skeleton className="mt-4 h-3 w-28" />
    </div>
  );
}

/** Northwind Data's fixed 12-dimension example, reshaped to the same
 *  DigitalTwinData shape the live AI-generated twin uses — so this
 *  component never needs to know which one it's rendering. */
const NORTHWIND_TWIN: DigitalTwinData = {
  leadership: NORTHWIND.LEADERSHIP,
  hiringTrend: NORTHWIND.HIRING_TREND,
  hiringHeadline: NORTHWIND.HIRING_HEADLINE,
  fundingRounds: NORTHWIND.FUNDING_ROUNDS,
  products: NORTHWIND.PRODUCTS,
  news: NORTHWIND.NEWS_ITEMS as DigitalTwinData["news"],
  marketTrend: NORTHWIND.MARKET_TREND,
  marketHeadline: NORTHWIND.MARKET_HEADLINE,
  technology: NORTHWIND.TECH_STACK,
  competitors: NORTHWIND.COMPETITORS,
  riskFactors: NORTHWIND.RISK_FACTORS as DigitalTwinData["riskFactors"],
  riskScore: NORTHWIND.RISK_SCORE,
  growthTrend: NORTHWIND.GROWTH_TREND,
  growthHeadline: NORTHWIND.GROWTH_HEADLINE,
  painPoints: NORTHWIND.PAIN_POINTS as DigitalTwinData["painPoints"],
  intentTrend: NORTHWIND.INTENT_TREND,
  intentScore: NORTHWIND.INTENT_SCORE,
  buyingStage: NORTHWIND.BUYING_STAGE,
};

export function DigitalTwin({ twin }: { twin?: DigitalTwinData }) {
  const revealed = useStaggerReveal(MODULE_ORDER.length, 140);
  const building = revealed < MODULE_ORDER.length;
  const t = twin ?? NORTHWIND_TWIN;

  return (
    <div>
      <div className="glass mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3">
        <div className="flex items-center gap-2 text-sm">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#66e6a0]" />
          <span className="font-medium">{twin ? "Live digital twin" : "Digital twin (example)"}</span>
          <span className="text-muted-foreground">
            {building
              ? `— loading dimension ${revealed + 1} of ${MODULE_ORDER.length}…`
              : "— 12 dimensions, each owned and refreshed by a specific agent"}
          </span>
        </div>
        <span className="text-xs text-muted-foreground">6 agents currently watching this account</span>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {MODULE_ORDER.map((id, i) => {
          if (i >= revealed) return <SkeletonCard key={id} />;
          switch (id) {
            case "intent":
              return (
                <ModuleCard key={id} id={id}>
                  <div className="flex items-center gap-4">
                    <RadialGauge value={t.intentScore} color={MODULE_META.intent.color} label="ICP" />
                    <div>
                      <Badge variant="secondary" className="font-normal">{t.buyingStage}</Badge>
                      <div className="mt-2">
                        <Sparkline data={t.intentTrend} color={MODULE_META.intent.color} width={100} height={28} />
                      </div>
                    </div>
                  </div>
                </ModuleCard>
              );
            case "risk":
              return (
                <ModuleCard key={id} id={id}>
                  <div className="flex items-center gap-4">
                    <RadialGauge value={t.riskScore} color={MODULE_META.risk.color} label="risk" />
                    <ul className="flex-1 space-y-1.5 text-xs text-muted-foreground">
                      {t.riskFactors.slice(0, 2).map((r) => (
                        <li key={r.label} className="flex items-start gap-1.5">
                          <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-rose" />
                          {r.label}
                        </li>
                      ))}
                    </ul>
                  </div>
                </ModuleCard>
              );
            case "hiring":
              return (
                <ModuleCard key={id} id={id}>
                  <p className="text-sm font-medium">{t.hiringHeadline}</p>
                  <div className="mt-3">
                    <Sparkline data={t.hiringTrend} color={MODULE_META.hiring.color} width={200} height={40} />
                  </div>
                </ModuleCard>
              );
            case "news":
              return (
                <ModuleCard key={id} id={id}>
                  {t.news.length > 0 ? (
                    <ul className="space-y-2.5">
                      {t.news.map((n) => (
                        <li key={n.headline} className="flex items-start gap-2 text-xs">
                          <span
                            className={cn(
                              "mt-1 h-1.5 w-1.5 shrink-0 rounded-full",
                              n.sentiment === "positive" && "bg-[#66e6a0]",
                              n.sentiment === "negative" && "bg-rose",
                              n.sentiment === "neutral" && "bg-white/30"
                            )}
                          />
                          <span className="text-foreground/90">{n.headline}</span>
                          <span className="ml-auto shrink-0 text-muted-foreground">{n.time}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-muted-foreground">No recent news found for this company.</p>
                  )}
                </ModuleCard>
              );
            case "leadership":
              return (
                <ModuleCard key={id} id={id}>
                  <ul className="space-y-2.5">
                    {t.leadership.map((l) => (
                      <li key={l.name} className="flex items-center justify-between gap-2 text-xs">
                        <div>
                          <p className="flex items-center gap-1 font-medium text-foreground/90">
                            {l.name}
                            {l.verified && <BadgeCheck className="h-3 w-3 shrink-0 text-[#66e6a0]" />}
                          </p>
                          <p className="text-muted-foreground">{l.title}</p>
                        </div>
                        {l.change ? (
                          <Badge className="border-cyan/30 bg-cyan/15 text-[10px] font-normal text-cyan" variant="outline">
                            {l.change}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">{l.tenureMonths}mo</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </ModuleCard>
              );
            case "competitors":
              return (
                <ModuleCard key={id} id={id}>
                  <ul className="space-y-3">
                    {t.competitors.map((c) => (
                      <li key={c.name}>
                        <div className="flex items-center justify-between text-xs">
                          <span>{c.name}</span>
                          <span className="text-muted-foreground">{c.threat}% threat</span>
                        </div>
                        <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10">
                          <div className="h-full rounded-full bg-rose" style={{ width: `${c.threat}%` }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                </ModuleCard>
              );
            case "growth":
              return (
                <ModuleCard key={id} id={id}>
                  <p className="text-sm font-medium">{t.growthHeadline}</p>
                  <div className="mt-3">
                    <Sparkline data={t.growthTrend} color={MODULE_META.growth.color} width={200} height={40} />
                  </div>
                </ModuleCard>
              );
            case "market":
              return (
                <ModuleCard key={id} id={id}>
                  <p className="text-sm font-medium">{t.marketHeadline}</p>
                  <div className="mt-3">
                    <Sparkline data={t.marketTrend} color={MODULE_META.market.color} width={200} height={40} />
                  </div>
                </ModuleCard>
              );
            case "funding":
              return (
                <ModuleCard key={id} id={id}>
                  <ul className="space-y-2">
                    {t.fundingRounds.map((f) => (
                      <li key={f.round} className="flex items-center justify-between text-xs">
                        <span className="text-foreground/90">{f.round}</span>
                        <span className="font-medium tabular-nums">{f.amount}</span>
                        <span className="text-muted-foreground">{f.date}</span>
                      </li>
                    ))}
                  </ul>
                </ModuleCard>
              );
            case "products":
              return (
                <ModuleCard key={id} id={id}>
                  <ul className="space-y-2.5">
                    {t.products.map((p) => (
                      <li key={p.name} className="text-xs">
                        <p className="font-medium text-foreground/90">{p.name}</p>
                        <p className="text-muted-foreground">{p.category}</p>
                      </li>
                    ))}
                  </ul>
                </ModuleCard>
              );
            case "technology":
              return (
                <ModuleCard key={id} id={id}>
                  <div className="flex flex-wrap gap-1.5">
                    {t.technology.map((tech) => (
                      <Badge key={tech} variant="secondary" className="text-[10px] font-normal">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </ModuleCard>
              );
            case "painpoints":
              return (
                <ModuleCard key={id} id={id}>
                  <ul className="space-y-2.5">
                    {t.painPoints.map((p) => (
                      <li key={p.label} className="flex items-start justify-between gap-2 text-xs">
                        <span className="text-foreground/90">{p.label}</span>
                        <Badge
                          variant="outline"
                          className={cn(
                            "shrink-0 border font-normal",
                            p.severity === "High"
                              ? "border-rose/30 bg-rose/15 text-rose"
                              : "border-amber/30 bg-amber/15 text-amber"
                          )}
                        >
                          {p.severity}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </ModuleCard>
              );
          }
        })}
      </div>
    </div>
  );
}
