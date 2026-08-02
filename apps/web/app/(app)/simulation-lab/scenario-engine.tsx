"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  Search,
  Check,
  Loader2,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Minus,
  RotateCcw,
  BrainCircuit,
  AlertCircle,
} from "lucide-react";
import { SCENARIOS } from "./scenario-data";
import type { Scenario, ScenarioResponse } from "@/lib/scenario-types";
import { useTimeouts } from "@/hooks/use-timeouts";

type Phase = "idle" | "loading" | "parsing" | "consulting" | "revealed" | "unavailable";

export function ScenarioEngine() {
  const [query, setQuery] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [source, setSource] = useState<"preset" | "model" | null>(null);
  const [unavailable, setUnavailable] = useState<{ message: string; suggestions: string[] } | null>(null);
  const [consultedCount, setConsultedCount] = useState(0);
  const { after, clearAll } = useTimeouts();

  function playScenario(matched: Scenario, matchedSource: "preset" | "model") {
    setScenario(matched);
    setSource(matchedSource);
    setConsultedCount(0);
    setPhase("parsing");

    after(1100, () => setPhase("consulting"));
    matched.agents.forEach((_, i) => {
      after(1100 + (i + 1) * 550, () => setConsultedCount(i + 1));
    });
    after(1100 + matched.agents.length * 550 + 500, () => setPhase("revealed"));
  }

  /** Preset chips resolve instantly and locally — zero network dependency,
   *  so the core scripted demo path never depends on an API key or a live
   *  connection. */
  function runPreset(preset: Scenario) {
    clearAll();
    setQuery(preset.prompt);
    setUnavailable(null);
    playScenario(preset, "preset");
  }

  /** Free-form text always goes through the real route — which itself falls
   *  back to a preset match (and says so) if no model is configured, rather
   *  than ever silently substituting an unrelated answer. */
  async function runFreeform(text: string) {
    if (!text.trim()) return;
    clearAll();
    setQuery(text);
    setUnavailable(null);
    setPhase("loading");

    try {
      const res = await fetch("/api/scenario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: text }),
      });
      const data: ScenarioResponse = await res.json();

      if (data.type === "matched") {
        playScenario(data.scenario, data.source);
      } else {
        setUnavailable({ message: data.message, suggestions: data.suggestions });
        setPhase("unavailable");
      }
    } catch {
      setUnavailable({
        message: "Couldn't reach the reasoning API. Try one of these instead:",
        suggestions: SCENARIOS.map((s) => s.prompt),
      });
      setPhase("unavailable");
    }
  }

  function reset() {
    clearAll();
    setPhase("idle");
    setScenario(null);
    setSource(null);
    setUnavailable(null);
    setConsultedCount(0);
    setQuery("");
  }

  return (
    <div className="space-y-6">
      {(phase === "idle" || phase === "loading" || phase === "unavailable") && (
        <div className="glass rounded-2xl p-8 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-violet" strokeWidth={1.5} />
          <h2 className="mt-4 text-xl font-semibold tracking-tight">Ask a what-if question</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
            The four scenarios below run instantly. Anything else you type is answered
            live — the Strategy Agent reasons about your specific question, grounded in
            this account&rsquo;s real context.
          </p>

          <div className="mx-auto mt-6 flex max-w-xl items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && runFreeform(query)}
                placeholder="e.g. What if a recession hits our sector?"
                className="pl-9"
                disabled={phase === "loading"}
              />
            </div>
            <Button
              onClick={() => runFreeform(query)}
              disabled={phase === "loading"}
              className="gap-1.5 bg-gradient-to-r from-violet to-cyan text-background hover:opacity-90"
            >
              {phase === "loading" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowRight className="h-3.5 w-3.5" />}
              Run
            </Button>
          </div>

          {phase === "unavailable" && unavailable && (
            <div className="mx-auto mt-4 flex max-w-xl items-start gap-2 rounded-lg border border-amber/30 bg-amber/10 p-3 text-left text-sm text-amber">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{unavailable.message}</span>
            </div>
          )}

          <div className="mx-auto mt-5 flex max-w-xl flex-wrap justify-center gap-2">
            {(unavailable?.suggestions
              ? SCENARIOS.filter((s) => unavailable.suggestions.includes(s.prompt))
              : SCENARIOS
            ).map((s) => (
              <button
                key={s.id}
                onClick={() => runPreset(s)}
                disabled={phase === "loading"}
                className="rounded-full border border-white/10 bg-white/[0.02] px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-violet/30 hover:text-foreground"
              >
                {s.prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {(phase === "parsing" || phase === "consulting" || phase === "revealed") && scenario && (
        <div className="space-y-6">
          <div className="glass flex items-center justify-between gap-4 rounded-xl px-5 py-3">
            <div className="flex items-center gap-2">
              <p className="text-sm">
                <span className="text-muted-foreground">Scenario —</span>{" "}
                <span className="font-medium">{scenario.prompt}</span>
              </p>
              {source === "model" && (
                <Badge className="gap-1 border-cyan/30 bg-cyan/15 text-[10px] font-normal text-cyan" variant="outline">
                  <BrainCircuit className="h-3 w-3" /> Live model
                </Badge>
              )}
            </div>
            <Button variant="ghost" size="sm" onClick={reset} className="gap-1.5 text-muted-foreground">
              <RotateCcw className="h-3.5 w-3.5" /> New scenario
            </Button>
          </div>

          {(phase === "parsing" || phase === "consulting") && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-strong relative overflow-hidden rounded-2xl p-8"
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-40"
                style={{
                  background:
                    "linear-gradient(120deg, transparent 30%, color-mix(in oklab, var(--violet) 25%, transparent) 50%, transparent 70%)",
                  backgroundSize: "220% 220%",
                  animation: "gradient-pan 2.4s ease-in-out infinite",
                }}
              />

              <div className="relative space-y-6">
                <div>
                  <p className="kicker">Parsed intent</p>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <Field label="Entity" value={scenario.parsed.entity} />
                    <Field label="Event" value={scenario.parsed.eventType} />
                    <Field label="Magnitude" value={scenario.parsed.magnitude} />
                  </div>
                </div>

                {phase === "consulting" && (
                  <div className="border-t border-white/10 pt-5">
                    <p className="kicker">Recalculating strategy</p>
                    <ul className="mt-3 space-y-2.5">
                      {scenario.agents.map((agent, i) => {
                        const done = i < consultedCount;
                        const active = i === consultedCount;
                        return (
                          <li key={agent} className="flex items-center gap-3 text-sm">
                            {done ? (
                              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#66e6a0]/20">
                                <Check className="h-3 w-3 text-[#66e6a0]" />
                              </span>
                            ) : active ? (
                              <Loader2 className="h-5 w-5 animate-spin text-cyan" />
                            ) : (
                              <span className="h-5 w-5 rounded-full border border-white/10" />
                            )}
                            <span className={cn(done || active ? "text-foreground" : "text-muted-foreground")}>
                              {agent} {done ? "— recalculated" : active ? "— recalculating…" : ""}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {phase === "revealed" && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {scenario.metrics.map((m, i) => {
                  const arrowUp = m.trend === "up";
                  const arrowDown = m.trend === "down";
                  const better =
                    m.goodDirection !== "flat" &&
                    ((m.goodDirection === "up" && arrowUp) || (m.goodDirection === "down" && arrowDown));
                  const worse =
                    m.goodDirection !== "flat" &&
                    ((m.goodDirection === "up" && arrowDown) || (m.goodDirection === "down" && arrowUp));
                  return (
                    <motion.div
                      key={m.label}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.08 }}
                      className="glass rounded-2xl p-5"
                    >
                      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{m.label}</p>
                      <div className="mt-3 flex items-center gap-3">
                        <div className="flex-1">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground/70">Before</p>
                          <p className="text-sm text-muted-foreground line-through decoration-white/20">{m.before}</p>
                        </div>
                        <span
                          className={cn(
                            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                            better && "bg-[#66e6a0]/15",
                            worse && "bg-rose/15",
                            !better && !worse && "bg-white/10"
                          )}
                        >
                          {arrowUp && <ArrowUp className={cn("h-3.5 w-3.5", better ? "text-[#66e6a0]" : worse ? "text-rose" : "text-muted-foreground")} />}
                          {arrowDown && <ArrowDown className={cn("h-3.5 w-3.5", better ? "text-[#66e6a0]" : worse ? "text-rose" : "text-muted-foreground")} />}
                          {m.trend === "flat" && <Minus className="h-3.5 w-3.5 text-muted-foreground" />}
                        </span>
                        <div className="flex-1 text-right">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground/70">After</p>
                          <p
                            className={cn(
                              "text-sm font-semibold",
                              better && "text-[#66e6a0]",
                              worse && "text-rose"
                            )}
                          >
                            {m.after}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="glass rounded-2xl p-6">
                  <p className="kicker text-muted-foreground/70">Strategy — before</p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{scenario.narrativeBefore}</p>
                </div>
                <div className="glass-strong rounded-2xl p-6 ring-1 ring-violet/30">
                  <p className="kicker text-violet">Strategy — recalculated</p>
                  <p className="mt-3 text-sm leading-relaxed text-foreground/90">{scenario.narrativeAfter}</p>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-medium">{value}</p>
    </div>
  );
}
