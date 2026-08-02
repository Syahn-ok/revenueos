"use client";

import { ReactLenis } from "lenis/react";
import type { LenisRef } from "lenis/react";
import { useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * Drives every scroll interaction in the app through Lenis (buttery
 * smoothing). GSAP's `ticker` is used purely as a reliable rAF scheduler for
 * Lenis's own update loop — nothing in this app pins content via GSAP
 * ScrollTrigger anymore (see components/landing/scroll-story.tsx for why:
 * a JS-driven pin has to stay in perfect sync with Lenis's eased scroll
 * position, and any drift there visibly breaks). Scroll-linked effects use
 * Framer Motion's `useScroll` and CSS `position: sticky` instead, which have
 * no such sync to drift.
 */
export function LenisProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    function update(time: number) {
      lenisRef.current?.lenis?.raf(time * 1000);
    }
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(update);
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        lerp: 0.11,
        duration: 1.2,
        wheelMultiplier: 1,
        touchMultiplier: 1.4,
        smoothWheel: true,
        // Any element with its own overflow-y-auto (dropdowns, dialogs, the
        // command palette, scrollable panels) scrolls natively instead of
        // being hijacked by Lenis's page-level smoothing — on top of the
        // explicit data-lenis-prevent tags on the containers we know about.
        allowNestedScroll: true,
      }}
    >
      {children}
    </ReactLenis>
  );
}
