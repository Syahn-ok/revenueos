"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { Reveal } from "@/components/motion/reveal";

const STATS = [
  { value: 8.4, suffix: "M", prefix: "$", label: "Pipeline influenced per quarter" },
  { value: 41, suffix: "%", label: "Faster time-to-first-touch" },
  { value: 312, suffix: "", label: "Accounts under active management" },
  { value: 96, suffix: "%", label: "Content approved without edits" },
];

function Counter({ value, suffix, prefix }: { value: number; suffix: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1400;
    const start = performance.now();
    let raf: number;
    function tick(now: number) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(eased * value * 10) / 10);
      if (t < 1) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

export function StatsBand() {
  return (
    <section id="proof" className="relative mx-auto max-w-6xl px-6 py-20">
      <Reveal>
        <div className="glass-strong grid grid-cols-2 gap-8 rounded-3xl p-10 sm:p-14 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="text-center lg:text-left">
              <p className="text-4xl font-semibold tracking-tighter sm:text-5xl">
                <Counter value={s.value} suffix={s.suffix} prefix={s.prefix} />
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
