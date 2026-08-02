"use client";

import { useEffect, useState } from "react";

/**
 * Normalized pointer position in [-1, 1] on each axis, updated directly on
 * `pointermove` (no rAF smoothing loop) — consumers that want inertia apply
 * their own spring (e.g. Framer Motion's useSpring) on top of these raw
 * values, keeping this hook itself immune to the rAF-starvation failure mode
 * documented in ANIMATION_SYSTEM.md.
 */
export function useMouseParallax() {
  const [pos, setPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    function onMove(e: PointerEvent) {
      setPos({
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      });
    }
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return pos;
}
