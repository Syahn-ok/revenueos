"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { NODES, EDGES, CATEGORY_META, type Category } from "./data";
import { useActiveCompany } from "@/components/providers/active-company-context";

const TECH_NODE_IDS = ["tech_salesforce", "tech_snowflake", "tech_aws", "tech_segment"];
import {
  Building2,
  User,
  Package,
  TrendingUp,
  Newspaper,
  Mail,
  CalendarDays,
  Briefcase,
  Activity,
  Cpu,
  AlertTriangle,
  Radio,
  type LucideIcon,
} from "lucide-react";

const CATEGORY_ICON: Record<Category, LucideIcon> = {
  company: Building2,
  employee: User,
  product: Package,
  funding: TrendingUp,
  news: Newspaper,
  email: Mail,
  meeting: CalendarDays,
  deal: Briefcase,
  linkedin: Activity,
  technology: Cpu,
  painpoint: AlertTriangle,
  signal: Radio,
};

const RING_SIZE: Record<number, number> = { 0: 72, 1: 56, 2: 44, 3: 40, 4: 44 };

const ALL_CATEGORIES = Object.keys(CATEGORY_META) as Category[];

export function GraphCanvas() {
  const [activeId, setActiveId] = useState<string>("deal_1");
  const [hiddenCategories, setHiddenCategories] = useState<Set<Category>>(new Set());
  const { activeCompany } = useActiveCompany();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  // Real pixel size of the canvas — edges are plain rotated CSS divs computed
  // from this, not SVG. An SVG viewBox stretched to fill a non-square panel
  // distorts stroke width unevenly by angle, which read as "blurry" lines no
  // matter how the stroke itself was styled; measuring real pixels sidesteps
  // that entirely.
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Relabel the account node and its tech stack to match whatever company
  // was last researched live in the Boardroom — same graph shape/structure,
  // just the names reflect the real research instead of the fixed example.
  const nodes = useMemo(() => {
    if (!activeCompany) return NODES;
    const techNames = activeCompany.summary.techStack ?? [];
    return NODES.map((n) => {
      if (n.id === "company_target") {
        return {
          ...n,
          label: activeCompany.name,
          sub: `Target account · ICP ${activeCompany.summary.icpScore}`,
          detail: {
            Role: "Target account",
            Industry: activeCompany.summary.industry,
            Employees: activeCompany.summary.employeeEstimate,
            "ICP score": String(activeCompany.summary.icpScore),
            ...(activeCompany.real?.founded ? { Founded: activeCompany.real.founded } : {}),
            ...(activeCompany.real?.secRevenue ? { "Revenue (SEC filing)": activeCompany.real.secRevenue } : {}),
            ...(activeCompany.real?.ticker ? { Ticker: activeCompany.real.ticker } : {}),
          },
        };
      }
      const techIndex = TECH_NODE_IDS.indexOf(n.id);
      if (techIndex !== -1 && techNames[techIndex]) {
        return { ...n, label: techNames[techIndex], sub: "Tech stack (live)" };
      }
      return n;
    });
  }, [activeCompany]);

  // Nodes reveal progressively (inner ring first) instead of all appearing
  // at once — re-runs whenever the researched company changes, so switching
  // companies visibly rebuilds the graph rather than instantly swapping labels.
  const revealOrder = useMemo(() => [...nodes].sort((a, b) => a.ring - b.ring), [nodes]);
  const [revealedCount, setRevealedCount] = useState(0);

  useEffect(() => {
    setRevealedCount(0);
    const id = window.setInterval(() => {
      setRevealedCount((c) => (c >= revealOrder.length ? c : c + 1));
    }, 90);
    return () => window.clearInterval(id);
  }, [revealOrder]);

  const revealedIds = useMemo(
    () => new Set(revealOrder.slice(0, revealedCount).map((n) => n.id)),
    [revealOrder, revealedCount]
  );
  const building = revealedCount < revealOrder.length;

  const active = nodes.find((n) => n.id === activeId)!;

  const connectedIds = useMemo(() => {
    const set = new Set<string>([activeId]);
    EDGES.forEach((e) => {
      if (e.from === activeId) set.add(e.to);
      if (e.to === activeId) set.add(e.from);
    });
    return set;
  }, [activeId]);

  const nodeById = (id: string) => nodes.find((n) => n.id === id)!;

  function toggleCategory(cat: Category) {
    setHiddenCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }

  return (
    <div className="flex-1 space-y-4 p-6 lg:p-8">
      <div className="glass flex flex-wrap items-center gap-2 rounded-xl p-3">
        <span className="px-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Layers
        </span>
        {ALL_CATEGORIES.map((cat) => {
          const hidden = hiddenCategories.has(cat);
          return (
            <button
              key={cat}
              onClick={() => toggleCategory(cat)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                hidden
                  ? "border-white/5 text-muted-foreground/50"
                  : "border-white/10 bg-white/[0.04] text-foreground"
              )}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: hidden ? "transparent" : CATEGORY_META[cat].color, border: `1px solid ${CATEGORY_META[cat].color}` }}
              />
              {CATEGORY_META[cat].label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <div ref={canvasRef} className="graph-panel relative h-[620px] overflow-hidden rounded-2xl lg:col-span-3">
          <div className="pointer-events-none absolute inset-0 grid-bg opacity-60" />

          {building && (
            <div className="glass absolute left-3 top-3 z-10 flex items-center gap-2 rounded-full px-3 py-1.5 text-xs">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan" />
              Building graph… {revealedCount}/{revealOrder.length}
            </div>
          )}

          {size.width > 0 &&
            EDGES.map((e, i) => {
              const a = nodeById(e.from);
              const b = nodeById(e.to);
              if (hiddenCategories.has(a.category) || hiddenCategories.has(b.category)) return null;
              if (!revealedIds.has(e.from) || !revealedIds.has(e.to)) return null;
              const highlighted = connectedIds.has(e.from) && connectedIds.has(e.to);
              const dxPx = ((b.x - a.x) / 100) * size.width;
              const dyPx = ((b.y - a.y) / 100) * size.height;
              const length = Math.hypot(dxPx, dyPx);
              const angle = (Math.atan2(dyPx, dxPx) * 180) / Math.PI;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: highlighted ? 0.85 : 1 }}
                  transition={{ duration: 0.4 }}
                  className="pointer-events-none absolute"
                  style={{
                    left: `${a.x}%`,
                    top: `${a.y}%`,
                    width: `${length}px`,
                    transform: `rotate(${angle}deg)`,
                    transformOrigin: "0 0",
                    borderTop: `${highlighted ? 1.75 : 1}px ${e.derived ? "dashed" : "solid"} ${
                      highlighted ? "#7c6cff" : "rgba(255,255,255,0.12)"
                    }`,
                  }}
                />
              );
            })}

          {nodes.filter((n) => revealedIds.has(n.id)).map((node) => {
            const Icon = CATEGORY_ICON[node.category];
            const color = CATEGORY_META[node.category].color;
            const isActive = node.id === activeId;
            const hiddenLayer = hiddenCategories.has(node.category);
            const dimmed = hiddenLayer || !connectedIds.has(node.id);
            const size = RING_SIZE[node.ring];
            return (
              <motion.button
                key={node.id}
                onClick={() => !hiddenLayer && setActiveId(node.id)}
                disabled={hiddenLayer}
                className={cn(
                  "absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 transition-opacity",
                  dimmed && "opacity-25",
                  hiddenLayer && "pointer-events-none"
                )}
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                initial={{ opacity: 0, scale: 0.3 }}
                animate={{ opacity: 1, scale: 1, y: [0, -6, 0] }}
                transition={{
                  opacity: { duration: 0.35 },
                  scale: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
                  y: {
                    duration: 4 + (node.x % 3),
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: (node.x % 5) * 0.2,
                  },
                }}
              >
                <span
                  className={cn(
                    "node-chip flex items-center justify-center rounded-full transition-transform",
                    isActive && "scale-110"
                  )}
                  style={{
                    width: size,
                    height: size,
                    boxShadow: isActive ? `0 0 0 2px ${color}, 0 0 24px -4px ${color}` : `0 0 0 1.5px ${color}66`,
                    borderStyle: node.category === "signal" ? "dashed" : "solid",
                  }}
                >
                  <Icon className="h-[42%] w-[42%]" style={{ color }} strokeWidth={1.75} />
                </span>
                <span className="max-w-[5.5rem] truncate rounded-full bg-background px-2 py-0.5 text-[10px] font-medium">
                  {node.label}
                </span>
              </motion.button>
            );
          })}
        </div>

        <div className="glass h-fit rounded-2xl p-6">
          <div className="flex items-center gap-2">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{ background: `${CATEGORY_META[active.category].color}22` }}
            >
              {(() => {
                const Icon = CATEGORY_ICON[active.category];
                return <Icon className="h-4 w-4" style={{ color: CATEGORY_META[active.category].color }} />;
              })()}
            </span>
            <p className="kicker">{CATEGORY_META[active.category].label}</p>
          </div>
          <h2 className="mt-2 text-lg font-semibold tracking-tight">{active.label}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{active.sub}</p>

          <dl className="mt-4 space-y-2 border-t border-white/10 pt-4 text-sm">
            {Object.entries(active.detail).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="shrink-0 text-muted-foreground">{k}</dt>
                <dd className="text-right">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 space-y-1 border-t border-white/10 pt-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Connected nodes ({EDGES.filter((e) => e.from === active.id || e.to === active.id).length})
            </p>
            {EDGES.filter((e) => e.from === active.id || e.to === active.id).map((e, i) => {
              const otherId = e.from === active.id ? e.to : e.from;
              const other = nodeById(otherId);
              const color = CATEGORY_META[other.category].color;
              const forward = e.from === active.id;
              return (
                <button
                  key={i}
                  onClick={() => setActiveId(other.id)}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition-colors hover:bg-white/5"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color }} />
                  <span className="truncate">{other.label}</span>
                  <span className="ml-auto shrink-0 font-mono text-[10px] text-muted-foreground">
                    {forward ? e.relation : `← ${e.relation}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
