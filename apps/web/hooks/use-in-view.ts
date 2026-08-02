"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Tracks viewport visibility for gating WebGL scenes — but the gating
 * strategy matters as much as the tracking:
 *
 *  - `inView` flips on/off every time the element enters/leaves (used to
 *    pause rendering, via <Canvas frameloop>, when off-screen).
 *  - `hasBeenInView` latches true the first time and never goes back to
 *    false — used to decide whether to mount the <Canvas> at all.
 *
 * Mounting an R3F Canvas is expensive (WebGL context creation, shader
 * compilation) — full unmount/remount on every scroll in/out was the actual
 * cause of the multi-second stall on re-scroll. Paying that cost once and
 * then just pausing/resuming the frame loop fixes it without permanently
 * keeping every scene animating in the background (the original GPU-pressure
 * concern this whole gating mechanism exists for).
 */
export function useInView<T extends HTMLElement>(rootMargin = "600px") {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  const [hasBeenInView, setHasBeenInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setHasBeenInView(true);
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return { ref, inView, hasBeenInView };
}
