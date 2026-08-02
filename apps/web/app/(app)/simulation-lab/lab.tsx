"use client";

import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion, AnimatePresence } from "framer-motion";
import { FlaskConical, Sparkles, TrendingUp, Target, Clock3 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const CHANNELS = ["Email", "LinkedIn", "Display Ads", "Direct Mail"];

export function SimulationLab() {
  const [budget, setBudget] = useState([18000]);
  const [duration, setDuration] = useState([45]);
  const [intensity, setIntensity] = useState([60]);
  const [channels, setChannels] = useState(["Email", "LinkedIn"]);
  const [status, setStatus] = useState<"idle" | "running" | "done">("idle");

  function toggleChannel(c: string) {
    setChannels((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  }

  function runSimulation() {
    setStatus("running");
    setTimeout(() => setStatus("done"), 1900);
  }

  const projectedPipeline = Math.round((budget[0] * 0.11 + intensity[0] * 180) / 1000);
  const projectedMeetings = Math.round(6 + intensity[0] / 8 + channels.length * 2);
  const confidence = Math.min(96, 58 + channels.length * 8 + Math.round(duration[0] / 10));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <div className="glass space-y-7 rounded-2xl p-6 lg:col-span-2">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-violet" />
          <h2 className="font-semibold tracking-tight">Simulation parameters</h2>
        </div>

        <div>
          <Label className="text-sm text-muted-foreground">Target segment</Label>
          <Select defaultValue="tier1">
            <SelectTrigger className="mt-2 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tier1">Tier 1 · ICP 85+</SelectItem>
              <SelectItem value="tier2">Tier 2 · ICP 60–85</SelectItem>
              <SelectItem value="expansion">Existing customers · Expansion</SelectItem>
              <SelectItem value="reengage">Dormant · Re-engagement</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <div className="flex items-center justify-between text-sm">
            <Label className="text-muted-foreground">Monthly budget</Label>
            <span className="font-medium tabular-nums">${budget[0].toLocaleString()}</span>
          </div>
          <Slider className="mt-3" value={budget} onValueChange={setBudget} min={2000} max={60000} step={1000} />
        </div>

        <div>
          <div className="flex items-center justify-between text-sm">
            <Label className="text-muted-foreground">Campaign duration</Label>
            <span className="font-medium tabular-nums">{duration[0]} days</span>
          </div>
          <Slider className="mt-3" value={duration} onValueChange={setDuration} min={14} max={120} step={1} />
        </div>

        <div>
          <div className="flex items-center justify-between text-sm">
            <Label className="text-muted-foreground">Outreach intensity</Label>
            <span className="font-medium tabular-nums">{intensity[0]}%</span>
          </div>
          <Slider className="mt-3" value={intensity} onValueChange={setIntensity} min={10} max={100} step={5} />
        </div>

        <div>
          <Label className="text-sm text-muted-foreground">Channels</Label>
          <div className="mt-2 flex flex-wrap gap-2">
            {CHANNELS.map((c) => (
              <button
                key={c}
                onClick={() => toggleChannel(c)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  channels.includes(c)
                    ? "border-violet/40 bg-violet/15 text-violet"
                    : "border-white/10 bg-white/[0.02] text-muted-foreground hover:text-foreground"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <Button
          onClick={runSimulation}
          disabled={status === "running"}
          className="w-full gap-1.5 bg-gradient-to-r from-violet to-cyan text-background hover:opacity-90"
        >
          <Sparkles className="h-3.5 w-3.5" />
          {status === "running" ? "Simulating…" : "Run simulation"}
        </Button>
      </div>

      <div className="glass relative overflow-hidden rounded-2xl p-6 lg:col-span-3">
        {/*
          No `mode="wait"`: that would gate the results panel behind the
          idle/running panel's exit animation completing. Framer Motion
          animations are rAF-driven, so if a tab is backgrounded or a frame
          budget stalls, an exit can hang indefinitely — and "wait" would
          mean the results never appear at all. Default mode lets the new
          content mount immediately regardless.
        */}
        <AnimatePresence>
          {status !== "done" ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex h-full min-h-[420px] flex-col items-center justify-center gap-6 text-center"
            >
              {status === "running" ? (
                <>
                  <div className="relative h-16 w-16">
                    <div className="absolute inset-0 animate-spin-slow rounded-full border-2 border-transparent border-t-violet border-r-cyan" />
                    <FlaskConical className="absolute inset-0 m-auto h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Running Monte Carlo forecast across 4,000 simulated account journeys…
                  </p>
                  <div className="w-full max-w-sm space-y-3">
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-4/5" />
                    <Skeleton className="h-3 w-3/5" />
                  </div>
                </>
              ) : (
                <>
                  <FlaskConical className="h-10 w-10 text-muted-foreground/50" />
                  <p className="max-w-xs text-sm text-muted-foreground">
                    Configure your campaign parameters, then run a simulation to forecast
                    pipeline before a single message goes out.
                  </p>
                </>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <div>
                <p className="kicker">Forecast · 4,000 simulated journeys</p>
                <h2 className="mt-1 text-lg font-semibold tracking-tight">Projected outcome</h2>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  { label: "Projected pipeline", value: `$${projectedPipeline}K`, icon: TrendingUp },
                  { label: "Projected meetings", value: `${projectedMeetings}`, icon: Target },
                  { label: "Confidence", value: `${confidence}%`, icon: Clock3 },
                ].map((s, i) => (
                  <motion.div
                    key={s.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.08 }}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                  >
                    <s.icon className="h-4 w-4 text-muted-foreground" />
                    <p className="mt-2 text-2xl font-semibold tabular-nums">{s.value}</p>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </motion.div>
                ))}
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <p className="text-sm font-medium">Confidence band</p>
                <div className="relative mt-4 h-10 w-full overflow-hidden rounded-full bg-white/5">
                  <motion.div
                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-violet/40 via-cyan/50 to-violet/40"
                    initial={{ width: 0 }}
                    animate={{ width: "78%" }}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                  />
                  <motion.div
                    className="absolute inset-y-0 w-1 rounded-full bg-white"
                    initial={{ left: 0 }}
                    animate={{ left: "58%" }}
                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
                <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                  <span>P10</span>
                  <span>Median</span>
                  <span>P90</span>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-muted-foreground">
                Recommendation: allocating budget toward {channels.join(" + ") || "email"} at{" "}
                {intensity[0]}% intensity over {duration[0]} days is projected to outperform
                last quarter&rsquo;s comparable cohort by roughly 1.4×. Consider raising LinkedIn
                spend if the buying committee skews technical.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
