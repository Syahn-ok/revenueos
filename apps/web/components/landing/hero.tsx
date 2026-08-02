"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { NetworkOrb } from "@/components/three/network-orb";
import { useDemoMode } from "@/components/demo-mode/demo-mode-context";

const CHIPS = [
  { label: "Pipeline influenced", value: "$8.4M", className: "left-[2%] top-[18%] lg:left-[6%]" },
  { label: "Agent-booked meetings", value: "47 / wk", className: "right-[2%] top-[28%] lg:right-[8%]" },
  { label: "Time to first touch", value: "6.4 hrs", className: "left-[6%] bottom-[16%] lg:left-[12%]" },
  { label: "Autonomous agents", value: "6 active", className: "right-[4%] bottom-[22%] lg:right-[14%]" },
];

export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { open } = useDemoMode();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const orbY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const orbOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  return (
    <section ref={ref} className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-6 pt-24">
      <motion.div
        style={{ y: orbY, opacity: orbOpacity }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <NetworkOrb className="h-[46rem] w-[46rem] max-w-[140vw]" />
      </motion.div>

      {CHIPS.map((chip, i) => (
        <motion.div
          key={chip.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 + i * 0.15, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className={`glass absolute hidden animate-float rounded-xl px-4 py-3 md:block ${chip.className}`}
          style={{ animationDelay: `${i * 0.6}s` }}
        >
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{chip.label}</p>
          <p className="text-lg font-semibold tabular-nums">{chip.value}</p>
        </motion.div>
      ))}

      <motion.div style={{ y: textY }} className="relative z-10 mx-auto max-w-3xl text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="kicker"
        >
          Autonomous Account-Based Marketing
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mt-5 text-balance text-5xl font-semibold tracking-tighter sm:text-6xl md:text-7xl"
        >
          Revenue, on{" "}
          <span className="text-gradient">autopilot.</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.35 }}
          className="mx-auto mt-6 max-w-xl text-balance text-lg text-muted-foreground"
        >
          RevenueOS uses AI agents to find your best customers, research them, and
          reach out for you — with a real person always checking before anything
          gets sent.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
        >
          <Link href="/dashboard">
            <Button
              size="lg"
              className="gap-2 rounded-full bg-gradient-to-r from-violet to-cyan px-6 text-background hover:opacity-90"
            >
              Enter the platform <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Button size="lg" variant="outline" onClick={open} className="gap-2 rounded-full px-6">
            <Sparkles className="h-4 w-4" /> Start Autonomous Campaign
          </Button>
        </motion.div>
      </motion.div>

      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}
