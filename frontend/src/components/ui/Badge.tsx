import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "sky" | "amber" | "muted" | "outline";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: "border-soft-white/15 bg-navy/70 text-silver",
  sky: "border-sky-accent/35 bg-sky-accent/10 text-sky-accent",
  amber: "border-amber-highlight/35 bg-amber-highlight/10 text-amber-highlight",
  muted: "border-soft-white/10 bg-soft-white/5 text-silver/85",
  outline: "border-soft-white/20 bg-transparent text-soft-white",
};

export function Badge({
  children,
  variant = "default",
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
