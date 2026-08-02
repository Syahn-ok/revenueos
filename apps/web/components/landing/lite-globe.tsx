import { cn } from "@/lib/utils";

const DOTS = Array.from({ length: 6 }, (_, i) => {
  const angle = (i / 6) * Math.PI * 2;
  return {
    left: 50 + 42 * Math.cos(angle),
    top: 50 + 42 * Math.sin(angle) * 0.55,
    color: i % 2 ? "var(--cyan)" : "var(--violet)",
    delay: i * 0.4,
    duration: 5 + (i % 3),
  };
});

/** Pure CSS/SVG stand-in for the live-rotating globe — same "global signal"
 *  feel with zero WebGL, so it can never be the thing making the landing
 *  page feel slow. */
export function LiteGlobe({ className }: { className?: string }) {
  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      <div
        className="absolute h-[70%] w-[70%] rounded-full"
        style={{
          background:
            "radial-gradient(circle at 35% 30%, rgba(200,205,214,0.35), rgba(136,145,160,0.08) 60%, transparent 75%)",
        }}
      />
      <svg viewBox="0 0 200 200" className="absolute h-[85%] w-[85%] animate-spin-slow" style={{ animationDuration: "40s" }}>
        <ellipse cx="100" cy="100" rx="90" ry="34" stroke="var(--cyan)" strokeOpacity="0.35" fill="none" />
        <ellipse cx="100" cy="100" rx="90" ry="34" stroke="var(--violet)" strokeOpacity="0.25" fill="none" transform="rotate(60 100 100)" />
        <ellipse cx="100" cy="100" rx="90" ry="34" stroke="white" strokeOpacity="0.12" fill="none" transform="rotate(120 100 100)" />
      </svg>
      <div className="absolute h-[55%] w-[55%] rounded-full border border-white/10" />
      {DOTS.map((d, i) => (
        <span
          key={i}
          className="absolute h-1.5 w-1.5 animate-float rounded-full"
          style={{
            left: `${d.left}%`,
            top: `${d.top}%`,
            background: d.color,
            animationDelay: `${d.delay}s`,
            animationDuration: `${d.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
