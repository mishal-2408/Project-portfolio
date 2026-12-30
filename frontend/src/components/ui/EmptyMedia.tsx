import { FileText, ImageOff, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyMediaProps {
  kind?: "image" | "photo" | "document";
  title: string;
  hint: string;
  aspect?: "video" | "square" | "wide" | "document";
  className?: string;
}

export function EmptyMedia({
  kind = "image",
  title,
  hint,
  aspect = "video",
  className,
}: EmptyMediaProps) {
  const Icon =
    kind === "photo" ? UserRound : kind === "document" ? FileText : ImageOff;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-soft-white/15 bg-navy/55 px-5 py-6 text-center",
        aspect === "video" && "aspect-video",
        aspect === "square" && "aspect-square",
        aspect === "wide" && "min-h-36 sm:min-h-44",
        aspect === "document" && "min-h-56",
        className,
      )}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-soft-white/10 bg-slate-panel text-silver/80">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="mt-3 text-sm font-medium text-soft-white/90">{title}</p>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-silver/75">{hint}</p>
    </div>
  );
}
