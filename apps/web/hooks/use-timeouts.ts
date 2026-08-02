"use client";

import { useEffect, useRef } from "react";

/**
 * Chains setTimeouts for a cinematic phase/turn sequence — deliberately not
 * requestAnimationFrame or an AnimatePresence exit gate. rAF can be fully
 * suspended when a tab isn't visible/composited, and an exit-gated sequence
 * can hang forever waiting on an animation that never completes. A plain
 * timer always fires, and every pending one is cleared on unmount/reset so a
 * stale sequence can never keep mutating state after the user moves on.
 */
export function useTimeouts() {
  const ids = useRef<number[]>([]);

  const after = (ms: number, fn: () => void) => {
    ids.current.push(window.setTimeout(fn, ms));
  };

  const clearAll = () => {
    ids.current.forEach(window.clearTimeout);
    ids.current = [];
  };

  useEffect(() => clearAll, []);

  return { after, clearAll };
}
