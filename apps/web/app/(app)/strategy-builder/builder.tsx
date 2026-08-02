"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { PALETTE, STEPS, KIND_META } from "./data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Plus, Play, Save } from "lucide-react";

export function StrategyBuilder() {
  const [selectedId, setSelectedId] = useState(STEPS[2].id);
  const selected = STEPS.find((s) => s.id === selectedId)!;
  const meta = KIND_META[selected.kind];

  return (
    <div className="grid flex-1 grid-cols-1 gap-6 p-6 lg:grid-cols-6 lg:p-8">
      <div className="glass h-fit rounded-2xl p-5 lg:col-span-1">
        <p className="kicker">Blocks</p>
        <div className="mt-3 space-y-2">
          {PALETTE.map((b) => (
            <div
              key={b.kind}
              className="flex cursor-grab items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-white/20 hover:text-foreground active:cursor-grabbing"
            >
              <b.icon className="h-3.5 w-3.5" style={{ color: KIND_META[b.kind].color }} />
              {b.label}
            </div>
          ))}
        </div>
      </div>

      <div className="relative rounded-2xl lg:col-span-3">
        <div className="glass flex items-center justify-between rounded-2xl p-4">
          <div>
            <p className="text-sm font-semibold">Enterprise Champion Playbook</p>
            <p className="text-xs text-muted-foreground">6 steps · applies to 312 accounts</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1.5"><Save className="h-3.5 w-3.5" /> Save</Button>
            <Button size="sm" className="gap-1.5 bg-gradient-to-r from-violet to-cyan text-background hover:opacity-90">
              <Play className="h-3.5 w-3.5" /> Activate
            </Button>
          </div>
        </div>

        <div className="relative mt-6 flex flex-col items-center">
          <div className="absolute top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-white/15 to-transparent" />
          {STEPS.map((step, i) => {
            const stepMeta = KIND_META[step.kind];
            const isSelected = step.id === selectedId;
            return (
              <div key={step.id} className="relative z-10 flex w-full max-w-md flex-col items-center">
                <motion.button
                  onClick={() => setSelectedId(step.id)}
                  whileHover={{ scale: 1.02 }}
                  className={cn(
                    "glass w-full rounded-xl p-4 text-left transition-shadow",
                    isSelected && "ring-1 ring-violet/50"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                      style={{ background: `${stepMeta.color}22` }}
                    >
                      <stepMeta.icon className="h-4 w-4" style={{ color: stepMeta.color }} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{step.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{step.detail}</p>
                    </div>
                  </div>
                </motion.button>

                {i < STEPS.length - 1 && (
                  <button className="my-2 flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-background text-muted-foreground transition-colors hover:border-violet/40 hover:text-violet">
                    <Plus className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="glass h-fit rounded-2xl p-5 lg:col-span-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md" style={{ background: `${meta.color}22` }}>
            <meta.icon className="h-3.5 w-3.5" style={{ color: meta.color }} />
          </span>
          <p className="text-sm font-semibold">{selected.title}</p>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <Label className="text-xs text-muted-foreground">Step label</Label>
            <Input className="mt-1.5" defaultValue={selected.title} />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Condition</Label>
            <Input className="mt-1.5" defaultValue={selected.detail} />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2.5">
            <div>
              <p className="text-sm">Require human approval</p>
              <p className="text-xs text-muted-foreground">Recommended for VP+ contacts</p>
            </div>
            <Switch defaultChecked={selected.kind === "approval"} />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2.5">
            <div>
              <p className="text-sm">Owning agent</p>
              <p className="text-xs text-muted-foreground">Which agent executes this step</p>
            </div>
            <span className="text-xs font-medium text-cyan">
              {selected.kind === "email" ? "Content Agent" : selected.kind === "linkedin" ? "Outreach Agent" : "Orchestrator"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
