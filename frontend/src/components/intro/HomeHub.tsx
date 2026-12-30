"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
  Code2,
  FileBadge2,
  FileText,
  FolderKanban,
  GraduationCap,
  Mail,
  Trophy,
  UserRound,
} from "lucide-react";
import { HeroOrbital } from "@/components/intro/HeroOrbital";
import { WelcomeLoader } from "@/components/intro/WelcomeLoader";
import { StarfieldCanvas } from "@/components/portfolio/StarfieldCanvas";
import { TechLogoIcon } from "@/components/portfolio/TechLogo";
import { NAV_ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import type { ProfileData } from "@/types/portfolio";

// In-memory module flag: ALWAYS resets to false on every browser page refresh/reload,
// while staying true during client-side "Back to Home" SPA navigations in the same tab.
let hasPlayedIntroThisLoad = false;

const ROUTE_ICONS = {
  "/about": UserRound,
  "/skills": Code2,
  "/projects": FolderKanban,
  "/experience": Briefcase,
  "/education": GraduationCap,
  "/hackathons": Trophy,
  "/achievements": Award,
  "/certifications": FileBadge2,
  "/resume": FileText,
  "/contact": Mail,
} as const;

const AMBER_ROUTES = new Set(["/hackathons", "/achievements"]);

interface HomeHubProps {
  profile: ProfileData;
}

export function HomeHub({ profile }: HomeHubProps) {
  const [loaderOpen, setLoaderOpen] = useState(false);
  const [checkedLoad, setCheckedLoad] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const raf = window.requestAnimationFrame(() => {
      if (!hasPlayedIntroThisLoad && !prefersReduced) {
        setLoaderOpen(true);
      }
      setCheckedLoad(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  // Zero-re-render ambient cursor aurora tracking via CSS variables
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const handlePointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !containerRef.current) return;
      containerRef.current.style.setProperty("--mx", `${event.clientX}px`);
      containerRef.current.style.setProperty("--my", `${event.clientY}px`);
    };

    window.addEventListener("pointermove", handlePointer, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointer);
  }, []);

  const markComplete = useCallback(() => {
    hasPlayedIntroThisLoad = true;
    setLoaderOpen(false);
  }, []);

  const handleCardMove = (event: MouseEvent<HTMLAnchorElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    event.currentTarget.style.setProperty("--cx", `${x}px`);
    event.currentTarget.style.setProperty("--cy", `${y}px`);
  };

  const reveal = checkedLoad && !loaderOpen;

  return (
    <div
      ref={containerRef}
      className="home-aurora relative flex min-h-dvh flex-col overflow-x-clip bg-navy text-soft-white"
    >
      <a
        href="#welcome-content"
        className="sr-only rounded-md bg-sky-accent px-4 py-2 text-sm font-medium text-navy focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50"
      >
        Skip to welcome content
      </a>

      {/* Living ambient background: subtle grid, breathing depth orbs, cursor aurora & neural constellation */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 bg-subtle-grid opacity-45"
          aria-hidden="true"
        />
        <div
          className="ambient-orb-sky absolute -top-28 -left-24 h-[26rem] w-[26rem] rounded-full bg-sky-accent/12 blur-[100px]"
          aria-hidden="true"
        />
        <div
          className="ambient-orb-amber absolute -right-24 -bottom-32 h-[24rem] w-[24rem] rounded-full bg-amber-highlight/8 blur-[110px]"
          aria-hidden="true"
        />
        <div className="cursor-spotlight absolute inset-0" aria-hidden="true" />
        <StarfieldCanvas density="subtle" interactive />
      </div>

      <AnimatePresence>
        {loaderOpen && <WelcomeLoader onComplete={markComplete} />}
      </AnimatePresence>

      <main
        id="welcome-content"
        className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-5 py-8 sm:px-8 sm:py-10"
      >
        <div className="space-y-8 sm:space-y-9">
          {/* Hero Row: Identity on left + Minimal 2.5D Orbital Centerpiece on right */}
          <div className="flex items-center justify-between gap-8">
            <div className="space-y-4">
              <motion.span
                initial={false}
                animate={reveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center gap-2 rounded-full border border-sky-accent/30 bg-slate-panel/70 px-3 py-1 font-mono text-xs text-sky-accent backdrop-blur-md"
              >
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-accent opacity-70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-sky-accent" />
                </span>
                {profile.location}
              </motion.span>

              <div className="space-y-2.5">
                <motion.h1
                  initial={false}
                  animate={reveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                  transition={{ duration: 0.48, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                  className="hero-name-shimmer text-4xl font-semibold tracking-tight sm:text-6xl"
                >
                  {profile.name}
                </motion.h1>

                <motion.p
                  initial={false}
                  animate={reveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                  transition={{ duration: 0.46, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                  className="text-lg font-medium text-sky-accent sm:text-xl"
                >
                  {profile.headline}
                </motion.p>

                <motion.p
                  initial={false}
                  animate={reveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                  transition={{ duration: 0.44, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-xl text-sm leading-relaxed text-silver sm:text-base"
                >
                  {profile.tagline}
                </motion.p>
              </div>

              <motion.div
                initial={false}
                animate={reveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{ duration: 0.44, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-wrap items-center gap-2.5 pt-1"
              >
                <Link
                  href="/projects"
                  prefetch
                  className="cta-shimmer group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-sky-accent px-4.5 py-2.5 text-sm font-semibold text-navy transition-all hover:-translate-y-0.5"
                  style={{ boxShadow: "0 0 26px rgba(var(--theme-accent-rgb), 0.34)" }}
                >
                  <span className="relative z-10">Explore Projects</span>
                  <ArrowRight
                    className="relative z-10 h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>

                {profile.socials.map((social) => (
                  <a
                    key={social.id}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 rounded-xl border border-soft-white/15 bg-slate-panel/80 px-4 py-2.5 text-sm font-medium text-soft-white backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-sky-accent/55 hover:bg-slate-panel"
                  >
                    <TechLogoIcon iconSlug={social.icon} size={15} />
                    {social.label}
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-silver/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-sky-accent"
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </motion.div>
            </div>

            <motion.div
              initial={false}
              animate={reveal ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="hidden shrink-0 lg:block"
            >
              <HeroOrbital />
            </motion.div>
          </div>

          {/* Interactive Spotlight Bento Navigation Grid */}
          <nav aria-label="Portfolio sections" className="space-y-3">
            <motion.p
              initial={false}
              animate={reveal ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.4, delay: 0.28 }}
              className="font-mono text-[11px] tracking-wider text-silver/65 uppercase"
            >
              Navigate Portfolio
            </motion.p>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
              {NAV_ROUTES.map((route, idx) => {
                const Icon =
                  ROUTE_ICONS[route.href as keyof typeof ROUTE_ICONS] ?? ArrowRight;
                const isAmber = AMBER_ROUTES.has(route.href);

                return (
                  <motion.div
                    key={route.href}
                    initial={false}
                    animate={reveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                    transition={{
                      duration: 0.4,
                      delay: reveal ? 0.26 + idx * 0.035 : 0,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <Link
                      href={route.href}
                      prefetch
                      onMouseMove={handleCardMove}
                      className={cn(
                        "bento-spotlight group relative flex h-full flex-col justify-between gap-2.5 overflow-hidden rounded-2xl border border-soft-white/10 bg-slate-panel/60 p-3.5 backdrop-blur-md transition-all duration-200 hover:-translate-y-1",
                        isAmber
                          ? "bento-spotlight-amber hover:border-amber-highlight/50"
                          : "hover:border-sky-accent/50",
                      )}
                    >
                      <div className="relative z-10 flex items-center justify-between">
                        <span
                          className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-lg border transition-colors",
                            isAmber
                              ? "border-amber-highlight/20 bg-amber-highlight/8 text-amber-highlight/90 group-hover:border-amber-highlight/45 group-hover:bg-amber-highlight/15"
                              : "border-sky-accent/20 bg-sky-accent/8 text-sky-accent/90 group-hover:border-sky-accent/45 group-hover:bg-sky-accent/15",
                          )}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <ArrowUpRight
                          className={cn(
                            "h-3.5 w-3.5 text-silver/40 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                            isAmber
                              ? "group-hover:text-amber-highlight"
                              : "group-hover:text-sky-accent",
                          )}
                          aria-hidden="true"
                        />
                      </div>

                      <div className="relative z-10">
                        <p className="text-sm font-medium text-soft-white">
                          {route.label}
                        </p>
                        <p className="mt-0.5 text-[11px] text-silver/70 transition-colors group-hover:text-silver/90">
                          {route.shortDesc}
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </nav>
        </div>
      </main>
    </div>
  );
}
