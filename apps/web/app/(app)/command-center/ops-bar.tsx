"use client";

import { useEffect, useState } from "react";
import { Activity } from "lucide-react";

/** A ticking UTC clock — setInterval-driven (not rAF), consistent with this
 *  app's rule that anything "live" must run on a timer that always fires. */
export function OpsBar() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-2.5 font-mono text-xs">
      <div className="flex items-center gap-2 text-[#66e6a0]">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#66e6a0]" />
        SYSTEM NOMINAL
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-muted-foreground">
        <span>MONITORING <span className="text-foreground">312</span> ACCOUNTS</span>
        <span className="flex items-center gap-1.5">
          <Activity className="h-3 w-3" /> <span className="text-foreground">9</span> AGENTS ACTIVE
        </span>
        <span suppressHydrationWarning>{now ? now.toUTCString().slice(17, 25) : "--:--:--"} UTC</span>
      </div>
    </div>
  );
}
