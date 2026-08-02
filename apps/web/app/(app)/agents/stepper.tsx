"use client";

import { cn } from "@/lib/utils";
import { WORKFLOW_STAGES, type AgentRun } from "./data";
import { motion } from "framer-motion";

export function WorkflowStepper({ stage, status }: { stage: AgentRun["stage"]; status: AgentRun["status"] }) {
  const activeIndex = WORKFLOW_STAGES.indexOf(stage);

  return (
    <div className="flex items-center">
      {WORKFLOW_STAGES.map((s, i) => {
        const isDone = i < activeIndex;
        const isActive = i === activeIndex;
        return (
          <div key={s} className="flex items-center">
            <div className="relative flex flex-col items-center">
              <div
                className={cn(
                  "relative flex h-2.5 w-2.5 items-center justify-center rounded-full",
                  isDone && "bg-violet",
                  isActive &&
                    (status === "needs_attention" ? "bg-amber" : "bg-cyan"),
                  !isDone && !isActive && "bg-white/12"
                )}
              >
                {isActive && (
                  <motion.span
                    className={cn(
                      "absolute inline-flex h-full w-full rounded-full",
                      status === "needs_attention" ? "bg-amber" : "bg-cyan"
                    )}
                    animate={{ scale: [1, 2.4], opacity: [0.6, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
              </div>
              <span
                className={cn(
                  "mt-1.5 whitespace-nowrap text-[10px] uppercase tracking-wide",
                  isActive ? "text-foreground" : "text-muted-foreground/70"
                )}
              >
                {s}
              </span>
            </div>
            {i < WORKFLOW_STAGES.length - 1 && (
              <div
                className={cn(
                  "mb-4 h-px w-6 sm:w-10",
                  i < activeIndex ? "bg-violet/60" : "bg-white/10"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
