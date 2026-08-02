"use client";

import { useEffect, useState } from "react";

/**
 * Mirrors the OS-level "reduce motion" preference. CSS keyframe animations
 * already opt out globally (see globals.css), but WebGL scenes render on a
 * continuous useFrame loop that no CSS media query can touch — callers use
 * this to swap a full 3D scene for a static equivalent instead.
 */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mql.matches);
    const onChange = () => setReduced(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return reduced;
}
