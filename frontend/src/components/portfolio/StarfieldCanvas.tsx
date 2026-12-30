"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface StarfieldCanvasProps {
  className?: string;
  density?: "subtle" | "story";
  interactive?: boolean;
}

interface NodeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  phase: number;
  tint: string;
}

export function StarfieldCanvas({
  className,
  density = "subtle",
  interactive = false,
}: StarfieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = 0;
    let height = 0;
    let nodes: NodeParticle[] = [];
    let rafId: number | null = null;
    const pointer = { x: -9999, y: -9999, active: false };

    const readPalette = () => {
      const styles = getComputedStyle(document.documentElement);
      return {
        text: styles.getPropertyValue("--theme-text").trim() || "#F8FAFC",
        muted: styles.getPropertyValue("--theme-muted").trim() || "#CBD5E1",
        accent: styles.getPropertyValue("--theme-accent").trim() || "#7DD3FC",
        highlight: styles.getPropertyValue("--theme-highlight").trim() || "#FBBF24",
        accentRgb: styles.getPropertyValue("--theme-accent-rgb").trim() || "125, 211, 252",
      };
    };

    let palette = readPalette();

    const seedNodes = () => {
      palette = readPalette();
      const isCompact = width < 768;
      const count = isCompact
        ? 22
        : interactive
          ? 52
          : density === "story"
            ? 50
            : 38;
      const tints = [palette.text, palette.muted, palette.accent, palette.highlight];

      nodes = Array.from({ length: count }, (_, idx) => {
        const angle = Math.random() * Math.PI * 2;
        const speed = interactive ? 0.14 + Math.random() * 0.22 : 0.04;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 0.9 + Math.random() * (interactive ? 1.5 : 1.1),
          baseAlpha: 0.22 + Math.random() * 0.42,
          phase: Math.random() * Math.PI * 2,
          tint:
            idx % 12 === 0
              ? tints[3]
              : idx % 3 === 0
                ? tints[2]
                : tints[idx % 2],
        };
      });
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // Move nodes gently (paused when reduced motion is enabled)
      if (!reducedMotion) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < -12) n.x = width + 12;
          if (n.x > width + 12) n.x = -12;
          if (n.y < -12) n.y = height + 12;
          if (n.y > height + 12) n.y = -12;
        }
      }

      // Draw delicate constellation links (AI/ML neural graph aesthetic)
      if (interactive) {
        const linkDist = width < 768 ? 95 : 128;
        ctx.lineWidth = 0.8;

        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          for (let j = i + 1; j < nodes.length; j++) {
            const b = nodes[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < linkDist * linkDist) {
              const alpha = (1 - Math.sqrt(distSq) / linkDist) * 0.16;
              ctx.strokeStyle = `rgba(${palette.accentRgb}, ${alpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }

          // Soft interactive thread toward the cursor
          if (pointer.active && !reducedMotion) {
            const dx = a.x - pointer.x;
            const dy = a.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            const pointerRange = 175;
            if (distSq < pointerRange * pointerRange) {
              const alpha = (1 - Math.sqrt(distSq) / pointerRange) * 0.34;
              ctx.strokeStyle = `rgba(${palette.accentRgb}, ${alpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(pointer.x, pointer.y);
              ctx.stroke();
            }
          }
        }
      }

      // Draw glowing nodes
      for (const n of nodes) {
        const twinkle = reducedMotion
          ? 1
          : 0.68 + 0.32 * Math.sin(time * 0.001 + n.phase);
        ctx.globalAlpha = n.baseAlpha * twinkle;
        ctx.fillStyle = n.tint;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedNodes();
      draw(0);
    };

    const tick = (time: number) => {
      draw(time);
      if (!reducedMotion && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handleVisibility = () => {
      if (document.hidden && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !reducedMotion && rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    resize();
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }

    const observer = new MutationObserver(() => {
      seedNodes();
      draw(0);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    if (interactive) {
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerleave", handlePointerLeave);
    }

    return () => {
      observer.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (interactive) {
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerleave", handlePointerLeave);
      }
    };
  }, [density, interactive]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("pointer-events-none block h-full w-full", className)}
    />
  );
}
