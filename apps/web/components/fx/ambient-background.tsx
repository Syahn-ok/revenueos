"use client";

import { useMouseParallax } from "@/hooks/use-mouse-parallax";

/**
 * Global depth layer: aurora gradient blobs + a faint perspective grid + film
 * grain. Sits fixed behind all routed content (-z-10) so every page in the
 * app shares the same atmosphere instead of re-implementing a background.
 *
 * Each blob is two nested nodes: an outer one driven directly by cursor
 * position (mouse parallax — nearer blobs move further, for depth) and an
 * inner one running the CSS `aurora-drift` keyframe. They have to be separate
 * nodes because both would otherwise be animating the same `transform`
 * property and fight each other.
 */
export function AmbientBackground() {
  const mouse = useMouseParallax();

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background"
    >
      <div className="absolute inset-0 grid-bg" />

      <div
        className="absolute -top-1/3 left-[8%] h-[42rem] w-[42rem]"
        style={{ transform: `translate3d(${mouse.x * 16}px, ${mouse.y * 12}px, 0)`, transition: "transform 0.3s ease-out" }}
      >
        <div
          className="h-full w-full rounded-full opacity-40 blur-[120px]"
          style={{
            background: "radial-gradient(circle at 30% 30%, var(--violet), transparent 70%)",
            animation: "aurora-drift 22s ease-in-out infinite",
          }}
        />
      </div>

      <div
        className="absolute top-1/4 right-[4%] h-[38rem] w-[38rem]"
        style={{ transform: `translate3d(${mouse.x * -22}px, ${mouse.y * -16}px, 0)`, transition: "transform 0.3s ease-out" }}
      >
        <div
          className="h-full w-full rounded-full opacity-30 blur-[130px]"
          style={{
            background: "radial-gradient(circle at 60% 40%, var(--cyan), transparent 70%)",
            animation: "aurora-drift 28s ease-in-out infinite reverse",
          }}
        />
      </div>

      <div
        className="absolute bottom-[-10%] left-1/3 h-[34rem] w-[34rem]"
        style={{ transform: `translate3d(${mouse.x * 8}px, ${mouse.y * 6}px, 0)`, transition: "transform 0.3s ease-out" }}
      >
        <div
          className="h-full w-full rounded-full opacity-20 blur-[140px]"
          style={{
            background: "radial-gradient(circle at 50% 50%, var(--rose), transparent 70%)",
            animation: "aurora-drift 26s ease-in-out infinite",
            animationDelay: "-6s",
          }}
        />
      </div>

      <div className="absolute inset-0 noise" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />
    </div>
  );
}
