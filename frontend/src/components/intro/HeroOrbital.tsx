"use client";

import { useEffect, useRef } from "react";

/**
 * Lightweight original 2.5D geometric centerpiece representing Full-Stack & AI/ML.
 * Reads live CSS theme variables so Admin theme switches recolor it automatically.
 */
export function HeroOrbital() {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !stageRef.current) return;
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      stageRef.current.style.setProperty("--orb-rx", `${(-ny * 10).toFixed(2)}deg`);
      stageRef.current.style.setProperty("--orb-ry", `${(nx * 12).toFixed(2)}deg`);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="perspective-stage pointer-events-none relative hidden h-56 w-56 shrink-0 items-center justify-center select-none lg:flex xl:h-64 xl:w-64"
    >
      <div
        ref={stageRef}
        className="orbital-tilt relative flex h-full w-full items-center justify-center"
      >
        {/* Soft atmospheric core glow */}
        <div
          className="orbital-breathe absolute h-36 w-36 rounded-full blur-md"
          style={{
            background:
              "radial-gradient(circle, rgba(var(--theme-accent-rgb), 0.28), rgba(var(--theme-accent-rgb), 0.06) 55%, transparent 75%)",
          }}
        />

        {/* Outer dashed slow-rotating orbital ring */}
        <div className="orbital-spin-slow absolute inset-2 rounded-full border border-dashed border-sky-accent/35">
          <span
            className="absolute -top-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-sky-accent"
            style={{ boxShadow: "0 0 12px var(--theme-accent)" }}
          />
        </div>

        {/* Tilted 3D elliptical ring with secondary accent satellite */}
        <div
          className="absolute inset-5 flex items-center justify-center"
          style={{ transform: "rotate(-24deg) scaleY(0.46)" }}
        >
          <div className="orbital-spin-reverse relative h-full w-full rounded-full border border-amber-highlight/35">
            <span
              className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-amber-highlight"
              style={{ boxShadow: "0 0 12px var(--theme-highlight)" }}
            />
          </div>
        </div>

        {/* Crisp inner geometric neural ring SVG */}
        <svg
          viewBox="0 0 180 180"
          className="orbital-spin-mid absolute inset-9 h-[calc(100%-4.5rem)] w-[calc(100%-4.5rem)]"
          fill="none"
        >
          <circle
            cx="90"
            cy="90"
            r="72"
            stroke="var(--theme-accent)"
            strokeOpacity="0.24"
            strokeWidth="1"
          />
          <line
            x1="90"
            y1="18"
            x2="152"
            y2="126"
            stroke="var(--theme-accent)"
            strokeOpacity="0.3"
            strokeWidth="0.9"
          />
          <line
            x1="152"
            y1="126"
            x2="28"
            y2="126"
            stroke="var(--theme-text)"
            strokeOpacity="0.18"
            strokeWidth="0.9"
          />
          <line
            x1="28"
            y1="126"
            x2="90"
            y2="18"
            stroke="var(--theme-highlight)"
            strokeOpacity="0.32"
            strokeWidth="0.9"
          />
          <circle cx="90" cy="18" r="3" fill="var(--theme-accent)" />
          <circle cx="152" cy="126" r="2.6" fill="var(--theme-text)" />
          <circle cx="28" cy="126" r="2.8" fill="var(--theme-highlight)" />
        </svg>

        {/* Central minimal glass monogram */}
        <div
          className="relative flex h-20 w-20 flex-col items-center justify-center rounded-2xl border border-sky-accent/35 bg-slate-panel/75 backdrop-blur-md"
          style={{ boxShadow: "0 0 32px rgba(var(--theme-accent-rgb), 0.2)" }}
        >
          <span className="font-mono text-lg font-semibold tracking-wider text-soft-white">
            MS
          </span>
          <span className="font-mono text-[9px] tracking-[0.22em] text-sky-accent uppercase">
            AI &middot; Dev
          </span>
        </div>
      </div>
    </div>
  );
}
