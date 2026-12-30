"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Menu, X } from "lucide-react";
import { NAV_ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

const PRIMARY_DESKTOP_LINKS = NAV_ROUTES.slice(0, 6);
const SECONDARY_DESKTOP_LINKS = NAV_ROUTES.slice(6);

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-soft-white/10 bg-navy/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg px-1.5 py-1 text-sm font-semibold tracking-tight text-soft-white transition-colors hover:text-sky-accent"
          >
            <span className="inline-block h-2 w-2 rounded-full bg-sky-accent" aria-hidden="true" />
            Mishal S
          </Link>
        </div>

        <nav
          aria-label="Primary portfolio navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {[...PRIMARY_DESKTOP_LINKS, ...SECONDARY_DESKTOP_LINKS].map((route) => {
            const active = isActive(route.href);
            return (
              <Link
                key={route.href}
                href={route.href}
                prefetch
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
                  active
                    ? "bg-sky-accent/12 text-sky-accent"
                    : "text-silver hover:bg-soft-white/6 hover:text-soft-white",
                )}
              >
                {route.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-soft-white/15 bg-slate-panel text-soft-white transition-colors hover:border-sky-accent/50 lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Menu className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile portfolio navigation"
          className="border-t border-soft-white/10 bg-navy px-5 py-4 lg:hidden"
        >
          <div className="mb-3">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-soft-white/15 bg-slate-panel px-3 py-1.5 text-xs font-medium text-soft-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Home
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {NAV_ROUTES.map((route) => {
              const active = isActive(route.href);
              return (
                <Link
                  key={route.href}
                  href={route.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors",
                    active
                      ? "border-sky-accent/40 bg-sky-accent/10 text-sky-accent"
                      : "border-soft-white/10 bg-slate-panel/70 text-silver hover:border-soft-white/25 hover:text-soft-white",
                  )}
                >
                  {route.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
