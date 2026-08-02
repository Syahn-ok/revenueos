"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const DURATION = 1400;
const FADE_DURATION = 600;
/** Hard ceiling: guarantees the boot overlay can never permanently block the
 *  app if the tab is backgrounded/throttled and the progress timer stalls. */
const SAFETY_TIMEOUT = DURATION + 1200;

/**
 * Apple Vision Pro style boot sequence: a radial progress ring resolves,
 * the wordmark sharpens from a blur, then the whole overlay lifts away.
 * Runs once per session (sessionStorage) so it never re-plays on client nav.
 *
 * Deliberately plain CSS transitions rather than an AnimatePresence exit —
 * `pointer-events: none` is applied as a plain (non-animated) class the
 * instant the fade starts, so a stalled/misbehaving exit animation can
 * never leave this full-screen overlay silently swallowing clicks.
 */
export function Preloader() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("revos-booted")) return;

    setVisible(true);
    setMounted(true);

    const start = Date.now();
    let finished = false;

    function finish() {
      if (finished) return;
      finished = true;
      sessionStorage.setItem("revos-booted", "1");
      setProgress(100);
      window.clearInterval(interval);
      window.clearTimeout(safety);
      setTimeout(() => setExiting(true), 150);
      setTimeout(() => setVisible(false), 150 + FADE_DURATION);
    }

    const interval = window.setInterval(() => {
      const t = Math.min(1, (Date.now() - start) / DURATION);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t >= 1) finish();
    }, 50);

    const safety = window.setTimeout(finish, SAFETY_TIMEOUT);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(safety);
    };
  }, []);

  if (!mounted || !visible) return null;

  const circumference = 2 * Math.PI * 44;

  return (
    <div
      className={cn(
        "fixed inset-0 z-[100] flex items-center justify-center bg-background transition-all ease-[cubic-bezier(0.16,1,0.3,1)]",
        exiting ? "scale-105 opacity-0 blur-2xl pointer-events-none" : "scale-100 opacity-100"
      )}
      style={{ transitionDuration: `${FADE_DURATION}ms` }}
    >
      <div className="flex flex-col items-center gap-6">
        <div className="relative flex h-24 w-24 items-center justify-center">
          <svg className="absolute h-24 w-24 -rotate-90">
            <circle
              cx="48"
              cy="48"
              r="44"
              fill="none"
              stroke="color-mix(in oklab, white 10%, transparent)"
              strokeWidth="1.5"
            />
            <circle
              cx="48"
              cy="48"
              r="44"
              fill="none"
              stroke="url(#preloader-gradient)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress / 100)}
              style={{ transition: "stroke-dashoffset 80ms linear" }}
            />
            <defs>
              <linearGradient id="preloader-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--violet)" />
                <stop offset="100%" stopColor="var(--cyan)" />
              </linearGradient>
            </defs>
          </svg>
          <span className="text-sm font-medium tabular-nums text-foreground/80">
            {progress}
          </span>
        </div>
        <p className="kicker animate-in fade-in duration-700 delay-200 fill-mode-both">
          RevenueOS
        </p>
      </div>
    </div>
  );
}
