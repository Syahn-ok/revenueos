"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { AGENT_RUNS, type AgentRun } from "./data";
import { WorkflowStepper } from "./stepper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, X, Bot, Clock } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useTimeouts } from "@/hooks/use-timeouts";

const STATUS_STYLES: Record<string, string> = {
  running: "bg-cyan/15 text-cyan border-cyan/30",
  paused: "bg-white/10 text-muted-foreground border-white/15",
  needs_attention: "bg-amber/15 text-amber border-amber/30",
  completed: "bg-[#66e6a0]/15 text-[#66e6a0] border-[#66e6a0]/30",
};

const STATUS_LABEL: Record<string, string> = {
  running: "Running",
  paused: "Paused",
  needs_attention: "Needs attention",
  completed: "Completed",
};

function withMessage(run: AgentRun, sender: string, intent: string, detail: string): AgentRun {
  return { ...run, messages: [...run.messages, { sender, intent, detail, time: "just now" }] };
}

export function AgentWorkspace() {
  const [runs, setRuns] = useState<AgentRun[]>(AGENT_RUNS);
  const [selectedId, setSelectedId] = useState(AGENT_RUNS[0].id);
  const { after } = useTimeouts();
  const selected = runs.find((r) => r.id === selectedId)!;

  function updateRun(id: string, fn: (run: AgentRun) => AgentRun) {
    setRuns((prev) => prev.map((r) => (r.id === id ? fn(r) : r)));
  }

  function approve(id: string) {
    updateRun(id, (r) =>
      withMessage({ ...r, status: "running", stage: "Sequence" }, "orchestrator", "workflow.resumed", "Approved by you — sequencing outreach now")
    );
    after(2200, () => {
      updateRun(id, (r) =>
        withMessage({ ...r, status: "completed", stage: "Monitor" }, "orchestrator", "workflow.completed", "Sequenced — 3 assets live, monitoring for replies")
      );
    });
  }

  function reject(id: string) {
    updateRun(id, (r) =>
      withMessage({ ...r, status: "paused" }, "orchestrator", "workflow.paused", "Rejected by you — sent back to Content Agent for revision")
    );
  }

  return (
    <div className="grid flex-1 grid-cols-1 gap-6 p-6 lg:grid-cols-5 lg:p-8">
      <div className="space-y-4 lg:col-span-3">
        {runs.map((run) => (
          <button
            key={run.id}
            onClick={() => setSelectedId(run.id)}
            className={cn(
              "glass block w-full rounded-2xl p-5 text-left transition-all",
              selectedId === run.id
                ? "ring-1 ring-violet/50"
                : "opacity-80 hover:opacity-100"
            )}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.04]">
                  <Bot className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div>
                  <p className="text-sm font-medium">{run.account}</p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" /> {run.startedAt} · {run.agent}
                  </p>
                </div>
              </div>
              <Badge className={cn("border font-normal", STATUS_STYLES[run.status])} variant="outline">
                {STATUS_LABEL[run.status]}
              </Badge>
            </div>
            <div className="mt-5 overflow-x-auto pb-1">
              <WorkflowStepper stage={run.stage} status={run.status} />
            </div>
          </button>
        ))}
      </div>

      <div className="glass sticky top-24 h-fit rounded-2xl p-6 lg:col-span-2">
        {/* No mode="wait" — see simulation-lab/lab.tsx for why gating content behind an exit is risky. */}
        <AnimatePresence>
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="kicker">Workflow · {selected.id}</p>
                <h2 className="mt-1 text-lg font-semibold tracking-tight">{selected.account}</h2>
              </div>
              <Badge className={cn("border font-normal", STATUS_STYLES[selected.status])} variant="outline">
                {STATUS_LABEL[selected.status]}
              </Badge>
            </div>

            <div className="mt-6 space-y-5 border-l border-white/10 pl-4">
              <AnimatePresence initial={false}>
                {selected.messages.map((m, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                    className="relative"
                  >
                    <span className="absolute -left-[21px] top-1 h-2 w-2 rounded-full bg-violet" />
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {m.sender.replaceAll("_", " ")}
                    </p>
                    <p className="mt-0.5 text-sm leading-snug">{m.detail}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground/70">{m.time}</p>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {selected.status === "needs_attention" && (
              <div className="mt-6 flex gap-2 border-t border-white/10 pt-5">
                <Button
                  onClick={() => approve(selected.id)}
                  className="flex-1 gap-1.5 bg-gradient-to-r from-violet to-cyan text-background hover:opacity-90"
                >
                  <Check className="h-3.5 w-3.5" /> Approve & sequence
                </Button>
                <Button variant="outline" onClick={() => reject(selected.id)} className="flex-1 gap-1.5">
                  <X className="h-3.5 w-3.5" /> Reject
                </Button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
