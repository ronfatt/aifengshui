"use client";

import { useEffect, useState } from "react";
import { formatRM } from "@/utils/format";

type Props = {
  sen: number;
  hidden?: boolean;
  className?: string;
};

export function AnimatedAmount({ sen, hidden = false, className = "" }: Props) {
  const [displaySen, setDisplaySen] = useState(sen);

  useEffect(() => {
    if (hidden) {
      setDisplaySen(sen);
      return;
    }
    const start = Math.round(sen * 0.72);
    const duration = 380;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplaySen(Math.round(start + (sen - start) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [sen, hidden]);

  return <span className={`tabular-nums font-inter ${className}`}>{formatRM(displaySen, hidden)}</span>;
}
