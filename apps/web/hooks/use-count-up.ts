"use client";

import { useEffect, useRef, useState } from "react";

/** Animates a number from its previous value to `target` over `duration`ms.
 *  Every "score" in the app (ICP, confidence, risk, sentiment) should read
 *  this instead of rendering the raw number — a value that snaps into place
 *  reads as a static webpage; one that counts up reads as something that
 *  just finished computing. */
export function useCountUp(target: number, duration = 900) {
  const [value, setValue] = useState(0);
  const fromRef = useRef(0);

  useEffect(() => {
    const from = fromRef.current;
    const start = performance.now();
    let raf = 0;

    function tick(now: number) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(from + (target - from) * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = target;
    }

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration]);

  return value;
}
