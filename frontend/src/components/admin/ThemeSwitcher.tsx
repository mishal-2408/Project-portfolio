"use client";

import { useEffect, useState } from "react";
import { Check, Palette } from "lucide-react";
import { adminRequest } from "@/components/admin/admin-api";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type { SiteTheme } from "@/types/portfolio";

const THEME_OPTIONS: ReadonlyArray<{
  id: SiteTheme;
  name: string;
  desc: string;
  bgSwatch: string;
  accentSwatch: string;
  highlightSwatch: string;
}> = [
  {
    id: "midnight",
    name: "Midnight Sky",
    desc: "Default navy with sky blue & amber",
    bgSwatch: "#0F172A",
    accentSwatch: "#7DD3FC",
    highlightSwatch: "#FBBF24",
  },
  {
    id: "emerald-teal",
    name: "Emerald Teal",
    desc: "Deep forest with emerald & teal shades",
    bgSwatch: "#091714",
    accentSwatch: "#34D399",
    highlightSwatch: "#2DD4BF",
  },
  {
    id: "violet-rose",
    name: "Violet Rose",
    desc: "Twilight indigo with violet & soft rose",
    bgSwatch: "#120F24",
    accentSwatch: "#A78BFA",
    highlightSwatch: "#F472B6",
  },
];

interface ThemeSwitcherProps {
  csrfToken: string;
  onUnauthorized: () => void;
  compact?: boolean;
}

export function ThemeSwitcher({
  csrfToken,
  onUnauthorized,
  compact = false,
}: ThemeSwitcherProps) {
  const [active, setActive] = useState<SiteTheme>("midnight");
  const [saving, setSaving] = useState<SiteTheme | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const syncFromDom = () => {
      const current = document.documentElement.getAttribute("data-theme");
      if (
        current === "midnight" ||
        current === "emerald-teal" ||
        current === "violet-rose"
      ) {
        setActive(current);
      }
    };
    const raf = window.requestAnimationFrame(syncFromDom);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const handleSelect = async (nextTheme: SiteTheme) => {
    if (saving || nextTheme === active) return;
    const previous = active;
    setError(null);
    setStatusMsg(null);
    setSaving(nextTheme);

    // Apply immediately so the owner sees the live shift across the Admin UI at once
    setActive(nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);

    const res = await adminRequest<{ theme: SiteTheme }>("/api/admin/theme", {
      method: "PATCH",
      body: { theme: nextTheme },
      csrfToken,
    });
    setSaving(null);

    if (!res.ok) {
      setActive(previous);
      document.documentElement.setAttribute("data-theme", previous);
      if (res.status === 401) onUnauthorized();
      else setError(res.error.message);
      return;
    }

    const label =
      THEME_OPTIONS.find((t) => t.id === res.data.theme)?.name ?? res.data.theme;
    setStatusMsg(`${label} applied to the entire website & admin console.`);
  };

  if (compact) {
    return (
      <div className="space-y-2 rounded-xl border border-soft-white/10 bg-navy/60 p-2.5">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-silver">
          <Palette className="h-3.5 w-3.5 text-sky-accent" aria-hidden="true" />
          Site Theme
        </div>
        <div className="flex items-center gap-1.5">
          {THEME_OPTIONS.map((opt) => {
            const isSelected = active === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                title={opt.name}
                aria-label={`Switch theme to ${opt.name}`}
                aria-pressed={isSelected}
                disabled={saving !== null}
                onClick={() => void handleSelect(opt.id)}
                className={cn(
                  "flex flex-1 cursor-pointer items-center justify-center rounded-lg border p-1.5 transition-all",
                  isSelected
                    ? "border-sky-accent bg-slate-panel"
                    : "border-soft-white/10 hover:border-soft-white/30",
                )}
              >
                <span
                  className="h-4 w-4 rounded-full border border-soft-white/25"
                  style={{
                    background: `linear-gradient(135deg, ${opt.accentSwatch} 50%, ${opt.highlightSwatch} 50%)`,
                  }}
                />
              </button>
            );
          })}
        </div>
        {error && <p className="text-[10px] text-amber-highlight">{error}</p>}
      </div>
    );
  }

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-0.5">
          <h2 className="flex items-center gap-2 text-base font-semibold text-soft-white">
            <Palette className="h-4 w-4 text-sky-accent" aria-hidden="true" />
            Live Website &amp; Admin Theme
          </h2>
          <p className="text-xs text-silver/80">
            Switch between the default theme and two curated two-shaded themes.
            Changes save to MongoDB and update every public page and admin panel immediately.
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {THEME_OPTIONS.map((opt) => {
          const isSelected = active === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={isSelected}
              disabled={saving !== null}
              onClick={() => void handleSelect(opt.id)}
              className={cn(
                "flex cursor-pointer flex-col gap-3 rounded-2xl border p-4 text-left transition-all",
                isSelected
                  ? "border-sky-accent bg-navy/85 shadow-[0_0_20px_rgba(var(--theme-accent-rgb),0.18)]"
                  : "border-soft-white/10 bg-navy/50 hover:border-soft-white/30",
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="h-7 w-7 rounded-full border border-soft-white/25"
                    style={{
                      background: `linear-gradient(135deg, ${opt.accentSwatch} 50%, ${opt.highlightSwatch} 50%)`,
                    }}
                  />
                  <span
                    className="h-5 w-5 rounded-full border border-soft-white/20"
                    style={{ backgroundColor: opt.bgSwatch }}
                  />
                </div>
                {isSelected && (
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-sky-accent text-navy">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                )}
              </div>

              <div>
                <p className="text-sm font-semibold text-soft-white">
                  {opt.name}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-silver/75">
                  {opt.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {statusMsg && (
        <p role="status" className="text-xs text-sky-accent">
          {statusMsg}
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs text-amber-highlight">
          {error}
        </p>
      )}
    </Card>
  );
}
