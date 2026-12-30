"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Code2,
  CornerDownLeft,
  FolderKanban,
  HelpCircle,
  Mail,
  RotateCcw,
  UserRound,
} from "lucide-react";
import type { ProfileData, ProjectItem, SkillCategory } from "@/types/portfolio";
import { cn } from "@/lib/utils";

interface HistoryEntry {
  id: number;
  query: string;
  lines: string[];
  link?: { label: string; href: string; external?: boolean };
}

const QUICK_BUTTONS = [
  { cmd: "help", label: "Help", icon: HelpCircle },
  { cmd: "about", label: "About Me", icon: UserRound },
  { cmd: "skills", label: "View Skills", icon: Code2 },
  { cmd: "projects", label: "See Projects", icon: FolderKanban },
  { cmd: "github", label: "GitHub", icon: ArrowUpRight },
  { cmd: "contact", label: "Contact Me", icon: Mail },
  { cmd: "clear", label: "Clear", icon: RotateCcw },
] as const;

interface TerminalPanelProps {
  profile?: ProfileData | null;
  skills?: SkillCategory[];
  projects?: ProjectItem[];
  compact?: boolean;
  onNavigate?: () => void;
}

export function TerminalPanel({
  profile,
  skills = [],
  projects = [],
  compact = false,
  onNavigate,
}: TerminalPanelProps) {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [counter, setCounter] = useState(1);
  const [history, setHistory] = useState<HistoryEntry[]>([
    {
      id: 0,
      query: "Welcome",
      lines: [
        "Hi! Looking for something specific in Mishal's portfolio?",
        "Click any quick button below, or type a word like projects, skills, resume, or contact.",
      ],
    },
  ]);

  const githubLink = profile?.socials.find((s) => s.id === "github")?.href;

  const execute = (raw: string) => {
    const cleaned = raw.trim().toLowerCase();
    if (!cleaned) return;

    if (cleaned === "clear" || cleaned === "reset") {
      setHistory([]);
      setInput("");
      return;
    }

    const nextId = counter;
    setCounter((c) => c + 1);

    let entry: HistoryEntry;

    if (cleaned === "help" || cleaned === "menu" || cleaned === "hi" || cleaned === "hello") {
      entry = {
        id: nextId,
        query: raw.trim(),
        lines: [
          "Here's what you can explore:",
          "• About      — background & profile overview",
          "• Skills     — languages, web, databases & AI/ML tools",
          "• Projects   — LumaPath, RAKSHA AI & Elev Care",
          "• Experience — internship timeline",
          "• Education  — academic background",
          "• Resume     — check public resume PDF availability",
          "• GitHub     — open Mishal's GitHub profile",
          "• Contact    — email & contact form",
        ],
      };
    } else if (cleaned === "about" || cleaned === "bio" || cleaned === "profile") {
      entry = {
        id: nextId,
        query: raw.trim(),
        lines: [
          profile
            ? `${profile.name} — ${profile.headline}`
            : "Mishal S — Full-Stack Developer & AI/ML Enthusiast",
          profile
            ? `Based in ${profile.location}. B.Tech AI & ML student.`
            : "B.Tech AI & ML student.",
        ],
        link: { label: "Open About page", href: "/about" },
      };
    } else if (cleaned === "skills" || cleaned === "tech" || cleaned === "stack") {
      entry = {
        id: nextId,
        query: raw.trim(),
        lines: [
          skills.length > 0
            ? `Explore ${skills.length} skill groups: ${skills.map((c) => c.title).join(", ")}.`
            : "Opening the Skills page...",
        ],
        link: { label: "Go to Skills", href: "/skills" },
      };
      onNavigate?.();
      router.push("/skills");
    } else if (cleaned === "projects" || cleaned === "work" || cleaned === "portfolio") {
      entry = {
        id: nextId,
        query: raw.trim(),
        lines: [
          ...(projects.length > 0
            ? projects.map((p) => `• ${p.title} — ${p.subtitle}`)
            : ["Opening featured projects..."]),
        ],
        link: { label: "Go to Projects", href: "/projects" },
      };
      onNavigate?.();
      router.push("/projects");
    } else if (cleaned === "experience" || cleaned === "internship" || cleaned === "internships") {
      entry = {
        id: nextId,
        query: raw.trim(),
        lines: ["Taking you to internships and experience..."],
        link: { label: "Go to Experience", href: "/experience" },
      };
      onNavigate?.();
      router.push("/experience");
    } else if (cleaned === "education" || cleaned === "college" || cleaned === "study") {
      entry = {
        id: nextId,
        query: raw.trim(),
        lines: ["Taking you to academic background..."],
        link: { label: "Go to Education", href: "/education" },
      };
      onNavigate?.();
      router.push("/education");
    } else if (cleaned === "resume" || cleaned === "cv") {
      entry = {
        id: nextId,
        query: raw.trim(),
        lines: ["Taking you to the Resume page..."],
        link: { label: "Go to Resume", href: "/resume" },
      };
      onNavigate?.();
      router.push("/resume");
    } else if (cleaned === "github" || cleaned === "code") {
      entry = {
        id: nextId,
        query: raw.trim(),
        lines: [
          githubLink
            ? `Here is Mishal's GitHub profile: ${githubLink}`
            : "No GitHub link is published right now.",
        ],
        ...(githubLink
          ? {
              link: {
                label: "Open GitHub profile",
                href: githubLink,
                external: true,
              },
            }
          : {}),
      };
    } else if (cleaned === "contact" || cleaned === "email" || cleaned === "message") {
      entry = {
        id: nextId,
        query: raw.trim(),
        lines: [
          profile?.email
            ? `You can email Mishal at ${profile.email} or use the contact form.`
            : "Taking you to the Contact page...",
        ],
        link: { label: "Go to Contact", href: "/contact" },
      };
      onNavigate?.();
      router.push("/contact");
    } else {
      entry = {
        id: nextId,
        query: raw.trim().slice(0, 40),
        lines: [
          "I didn't recognize that keyword.",
          "Try clicking one of the quick buttons below, or type: help, skills, projects, experience, resume, or contact.",
        ],
      };
    }

    setHistory((prev) => [...prev.slice(-8), entry]);
    setInput("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    execute(input);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-soft-white/15 bg-navy/90 shadow-lg">
      <div className="flex items-center justify-between border-b border-soft-white/10 bg-slate-panel/85 px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-soft-white">
          <HelpCircle className="h-4 w-4 text-sky-accent" aria-hidden="true" />
          <span>Portfolio Help Desk</span>
        </div>
        <span className="rounded-full border border-sky-accent/25 bg-sky-accent/10 px-2.5 py-0.5 text-[10px] font-medium tracking-wide text-sky-accent uppercase">
          Quick Guide
        </span>
      </div>

      <div
        className={cn(
          "space-y-3 overflow-y-auto px-4 py-3.5 text-xs leading-relaxed sm:text-sm",
          compact ? "max-h-52 min-h-36" : "max-h-64 min-h-40",
        )}
        aria-live="polite"
      >
        {history.length === 0 ? (
          <p className="text-silver/65">
            Cleared! Click a quick button below or type <strong className="text-soft-white">help</strong> to see options.
          </p>
        ) : (
          history.map((entry) => (
            <div key={entry.id} className="space-y-1">
              <p className="font-mono text-xs font-medium text-sky-accent">
                {entry.query}
              </p>
              {entry.lines.map((line, idx) => (
                <p key={idx} className="pl-2 text-silver/90">
                  {line}
                </p>
              ))}
              {entry.link && (
                <div className="pt-0.5 pl-2">
                  {entry.link.external ? (
                    <a
                      href={entry.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-sky-accent underline decoration-sky-accent/40 underline-offset-4 hover:decoration-sky-accent"
                    >
                      {entry.link.label}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate?.();
                        router.push(entry.link!.href);
                      }}
                      className="cursor-pointer text-xs font-medium text-sky-accent underline decoration-sky-accent/40 underline-offset-4 hover:decoration-sky-accent"
                    >
                      {entry.link.label}
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-soft-white/10 bg-slate-panel/55 px-4 py-2.5"
      >
        <label htmlFor="portfolio-help-desk-input" className="sr-only">
          Search or type a section name
        </label>
        <input
          id="portfolio-help-desk-input"
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Where would you like to go? (e.g., skills, projects, contact)"
          autoComplete="off"
          maxLength={40}
          className="min-w-0 flex-1 bg-transparent text-xs text-soft-white placeholder:text-silver/50 focus:outline-none sm:text-sm"
        />
        <button
          type="submit"
          aria-label="Go to section"
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-sky-accent px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-sky-accent/90"
        >
          Go
          <CornerDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </form>

      <div className="flex flex-wrap gap-2 border-t border-soft-white/10 bg-navy/60 px-4 py-3">
        {QUICK_BUTTONS.map(({ cmd, label, icon: Icon }) => (
          <button
            key={cmd}
            type="button"
            onClick={() => execute(cmd)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-soft-white/12 bg-slate-panel/75 px-3 py-1.5 text-xs font-medium text-silver transition-colors hover:border-sky-accent/50 hover:text-soft-white"
          >
            <Icon className="h-3.5 w-3.5 text-sky-accent/85" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
