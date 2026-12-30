import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  backHref?: string;
  backLabel?: string;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  backHref = "/",
  backLabel = "Back to Home",
}: PageHeaderProps) {
  return (
    <div className="mb-8 space-y-4 sm:mb-10">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 rounded-full border border-soft-white/15 bg-slate-panel/60 px-3 py-1 text-xs font-medium text-silver transition-colors hover:border-sky-accent/50 hover:text-soft-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        {backLabel}
      </Link>

      <div className="space-y-2">
        <p className="font-mono text-xs tracking-wider text-sky-accent uppercase">
          {eyebrow}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-soft-white sm:text-4xl">
          {title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-silver sm:text-base">
          {description}
        </p>
      </div>
    </div>
  );
}
