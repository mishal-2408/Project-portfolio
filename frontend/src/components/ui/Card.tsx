import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  accent?: "none" | "sky" | "amber";
}

export function Card({
  children,
  className,
  accent = "none",
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border bg-slate-panel/75 p-5 backdrop-blur-sm transition-colors sm:p-6",
        accent === "sky" && "border-sky-accent/30 hover:border-sky-accent/55",
        accent === "amber" &&
          "border-amber-highlight/30 hover:border-amber-highlight/55",
        accent === "none" && "border-soft-white/10 hover:border-soft-white/20",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
