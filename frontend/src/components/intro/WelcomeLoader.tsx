"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { StarfieldCanvas } from "@/components/portfolio/StarfieldCanvas";

const WELCOME_WORDS = ["Welcome", "to", "Mishal", "Portfolio"] as const;

interface WelcomeLoaderProps {
  onComplete: () => void;
}

export function WelcomeLoader({ onComplete }: WelcomeLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"loading" | "typing" | "exiting">("loading");
  const [visibleWords, setVisibleWords] = useState(0);

  // Escape key lets keyboard users skip immediately.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onComplete();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onComplete]);

  // Phase 1: Smooth 0% -> 100% counter (~1.2s)
  useEffect(() => {
    if (phase !== "loading") return;

    const durationMs = 1200;
    const start = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = Math.min(100, Math.round(eased * 100));
      setProgress(value);

      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setPhase("typing");
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase]);

  // Phase 2: Type out "Welcome to Mishal Portfolio" word by word
  useEffect(() => {
    if (phase !== "typing") return;

    const timers: number[] = [];
    WELCOME_WORDS.forEach((_, idx) => {
      timers.push(
        window.setTimeout(() => {
          setVisibleWords(idx + 1);
        }, idx * 240 + 80),
      );
    });

    const exitDelay = WELCOME_WORDS.length * 240 + 550;
    timers.push(
      window.setTimeout(() => {
        setPhase("exiting");
      }, exitDelay),
    );

    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, [phase]);

  // Phase 3: Smooth fade-out completion
  useEffect(() => {
    if (phase !== "exiting") return;
    const timer = window.setTimeout(onComplete, 380);
    return () => window.clearTimeout(timer);
  }, [phase, onComplete]);

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={
        phase === "loading"
          ? `Loading portfolio ${progress}%`
          : "Welcome to Mishal Portfolio"
      }
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === "exiting" ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.36, ease: "easeInOut" }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-navy px-6"
    >
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 bg-subtle-grid opacity-35"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(var(--theme-accent-rgb), 0.14), transparent 62%)",
          }}
          aria-hidden="true"
        />
        <StarfieldCanvas density="subtle" />
      </div>

      <button
        type="button"
        onClick={onComplete}
        className="absolute top-6 right-6 z-10 cursor-pointer rounded-lg border border-soft-white/12 bg-slate-panel/60 px-3 py-1.5 text-xs font-medium text-silver transition-colors hover:border-sky-accent/50 hover:text-soft-white"
      >
        Skip
      </button>

      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        {phase === "loading" ? (
          <motion.div
            key="loader-bar"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="w-full space-y-4"
          >
            <p className="font-mono text-xs tracking-[0.2em] text-sky-accent uppercase">
              Loading Portfolio
            </p>
            <p className="font-mono text-5xl font-semibold tracking-tight text-soft-white tabular-nums sm:text-6xl">
              {progress}%
            </p>
            <div
              className="mx-auto h-1.5 w-full overflow-hidden rounded-full bg-soft-white/10"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Portfolio loading progress"
            >
              <div
                className="h-full rounded-full bg-sky-accent transition-[width] duration-75 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="welcome-typing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.22 }}
            className="flex min-h-20 flex-wrap items-center justify-center gap-x-3 gap-y-1 text-3xl font-semibold tracking-tight text-soft-white sm:text-5xl"
          >
            {WELCOME_WORDS.slice(0, visibleWords).map((word, idx) => (
              <motion.span
                key={word}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className={idx >= 2 ? "text-sky-accent" : "text-soft-white"}
              >
                {word}
              </motion.span>
            ))}
            <motion.span
              aria-hidden="true"
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 0.75, repeat: Infinity, ease: "linear" }}
              className="inline-block h-8 w-[3px] rounded-full bg-sky-accent sm:h-11"
            />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
