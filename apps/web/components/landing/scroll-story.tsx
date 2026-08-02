"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Radar,
  BrainCircuit,
  Gauge,
  PenLine,
  ShieldCheck,
  Send,
  type LucideIcon,
} from "lucide-react";

const STEPS: { title: string; description: string; icon: LucideIcon; tag: string }[] = [
  {
    tag: "01 · Discover",
    title: "Find the accounts that actually matter",
    description:
      "RevenueOS continuously scores every account in your addressable market against your ICP — surfacing the ones worth a human's attention.",
    icon: Radar,
  },
  {
    tag: "02 · Research",
    title: "Build the dossier automatically",
    description:
      "The Research Agent compiles firmographics, tech stack, buying committee, and the signals that triggered this account's rise in priority.",
    icon: BrainCircuit,
  },
  {
    tag: "03 · Score",
    title: "Know the buying stage, not just the fit",
    description:
      "A propensity model infers where each account sits — unaware, evaluating, or in-decision — so outreach always matches intent.",
    icon: Gauge,
  },
  {
    tag: "04 · Draft",
    title: "Personalized content, per persona",
    description:
      "The Content Agent drafts emails, LinkedIn messages and ad copy grounded in your brand voice and this account's specific signals.",
    icon: PenLine,
  },
  {
    tag: "05 · Approve",
    title: "A human is always in the loop",
    description:
      "Every irreversible action — a send, a spend, a claim — routes through compliance checks and an approval gate before it goes out.",
    icon: ShieldCheck,
  },
  {
    tag: "06 · Sequence",
    title: "Multi-channel outreach that adapts",
    description:
      "The Outreach Agent sequences touches across email, LinkedIn and ads — and replans the moment an account engages.",
    icon: Send,
  },
];

const STEP_DURATION = 4200;

/**
 * A normal, ordinary-height section — no pinning, no scroll-jacking, no
 * extra 600vh of empty scroll track underneath it. Steps advance on a plain
 * timer (paused whenever the user manually picks one), so seeing all six
 * steps never requires the visitor to keep scrolling through something that
 * looks like it should just be one screen's worth of content.
 */
export function ScrollStory() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setActive((i) => (i + 1) % STEPS.length);
    }, STEP_DURATION);
    return () => window.clearInterval(id);
  }, [paused]);

  function selectStep(i: number) {
    setActive(i);
    setPaused(true);
  }

  const Icon = STEPS[active].icon;

  return (
    <section id="how-it-works" className="relative mx-auto max-w-6xl px-6 py-24">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="kicker">How RevenueOS thinks</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tighter sm:text-4xl">
            One continuous loop,
            <br />
            <span className="text-gradient">not nine disconnected tools.</span>
          </h2>

          <div className="mt-10 space-y-1">
            {STEPS.map((step, i) => (
              <button
                key={step.title}
                onClick={() => selectStep(i)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                  i === active ? "bg-white/[0.05]" : "opacity-40 hover:opacity-70"
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 shrink-0 rounded-full transition-colors",
                    i === active ? "bg-cyan" : "bg-white/20"
                  )}
                />
                <span className="text-sm font-medium">{step.tag}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="relative h-[26rem]">
          {/* No mode="wait" — see simulation-lab/lab.tsx for why gating content behind an exit is risky. */}
          <AnimatePresence>
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 24, rotateX: -8 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, y: -24, rotateX: 8 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformPerspective: 1000 }}
              className="glass-strong absolute inset-0 flex flex-col justify-between rounded-3xl p-8"
            >
              <div>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet/20 to-cyan/20">
                  <Icon className="h-7 w-7 text-cyan" strokeWidth={1.5} />
                </div>
                <p className="mt-6 kicker">{STEPS[active].tag}</p>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight">
                  {STEPS[active].title}
                </h3>
                <p className="mt-4 text-muted-foreground">{STEPS[active].description}</p>
              </div>

              <div className="flex gap-1.5">
                {STEPS.map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "h-1 flex-1 rounded-full transition-colors duration-300",
                      i <= active ? "bg-gradient-to-r from-violet to-cyan" : "bg-white/10"
                    )}
                  />
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
