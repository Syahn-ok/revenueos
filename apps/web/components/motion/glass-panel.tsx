"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * A glass surface with a diagonal light-sweep that plays on hover — the
 * "polished surface" micro-interaction, layered on top of the base `.glass`
 * utility rather than replacing it. Purely interaction-triggered (whileHover),
 * so it never depends on an idle animation loop staying alive.
 */
export function GlassPanel({
  children,
  className,
  strong = false,
}: {
  children: React.ReactNode;
  className?: string;
  strong?: boolean;
}) {
  return (
    <motion.div
      initial="rest"
      whileHover="hover"
      className={cn(strong ? "glass-strong" : "glass", "relative overflow-hidden rounded-2xl", className)}
    >
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            "linear-gradient(115deg, transparent 40%, color-mix(in oklab, white 22%, transparent) 50%, transparent 60%)",
        }}
        variants={{ rest: { x: "-120%" }, hover: { x: "120%" } }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      />
      <div className="relative z-0">{children}</div>
    </motion.div>
  );
}
