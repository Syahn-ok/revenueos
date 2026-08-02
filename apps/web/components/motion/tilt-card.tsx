"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * A floating glass card that tilts toward the cursor in 3D and casts a
 * cursor-following specular highlight — the "premium hardware" micro-interaction
 * used across dashboard/landing surfaces instead of a flat hover state.
 */
export function TiltCard({
  children,
  className,
  glow = true,
  floating = false,
  floatDelay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
  /** Adds a continuous idle bob (pure CSS, not JS-animated — see
   *  ANIMATION_SYSTEM.md on why idle/ambient motion stays off the rAF path). */
  floating?: boolean;
  floatDelay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(my, [0, 1], [8, -8]), {
    stiffness: 200,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-8, 8]), {
    stiffness: 200,
    damping: 20,
  });
  const glowX = useTransform(mx, [0, 1], ["0%", "100%"]);
  const glowY = useTransform(my, [0, 1], ["0%", "100%"]);
  const glowBackground = useTransform(
    [glowX, glowY],
    ([x, y]: string[]) =>
      `radial-gradient(320px circle at ${x} ${y}, color-mix(in oklab, var(--violet) 22%, transparent), transparent 70%)`
  );

  function onMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set((e.clientX - rect.left) / rect.width);
    my.set((e.clientY - rect.top) / rect.height);
  }

  function onMouseLeave() {
    mx.set(0.5);
    my.set(0.5);
  }

  const card = (
    <motion.div
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className={cn(
        "glass relative overflow-hidden rounded-2xl transition-shadow",
        className
      )}
    >
      {glow && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: glowBackground }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );

  if (!floating) return card;

  return (
    <div className="animate-float" style={{ animationDelay: `${floatDelay}s` }}>
      {card}
    </div>
  );
}
