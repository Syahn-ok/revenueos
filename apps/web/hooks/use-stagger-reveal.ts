"use client";

import { useEffect, useState } from "react";

/** Reveals items 0..count one at a time on a plain interval — the same
 *  timer-based, never-stalls pattern as the rest of this app's live
 *  sequences (see hooks/use-timeouts.ts and ANIMATION_SYSTEM.md). */
export function useStaggerReveal(count: number, intervalMs: number) {
  const [revealed, setRevealed] = useState(0);

  useEffect(() => {
    setRevealed(0);
    const id = window.setInterval(() => {
      setRevealed((n) => {
        if (n >= count) {
          window.clearInterval(id);
          return n;
        }
        return n + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, intervalMs]);

  return revealed;
}
