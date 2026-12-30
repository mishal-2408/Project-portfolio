"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  Briefcase,
  Code2,
  ExternalLink,
  FileBadge2,
  FileText,
  FolderKanban,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  Link2,
  LogOut,
  Mail,
  Menu,
  Settings,
  Trophy,
  UserRound,
  X,
} from "lucide-react";
import { adminRequest } from "@/components/admin/admin-api";
import type {
  AdminOverviewData,
  AdminSessionInfo,
} from "@/components/admin/admin-types";
import { CollectionCrudPanel } from "@/components/admin/CollectionCrudPanel";
import { COLLECTION_CONFIGS } from "@/components/admin/collection-configs";
import { MediaPanel } from "@/components/admin/MediaPanel";
import { MessagesPanel } from "@/components/admin/MessagesPanel";
import { ProfilePanel } from "@/components/admin/ProfilePanel";
import { ResumePanel } from "@/components/admin/ResumePanel";
import { SecurityPanel } from "@/components/admin/SecurityPanel";
import { SettingsPanel } from "@/components/admin/SettingsPanel";
import { ThemeSwitcher } from "@/components/admin/ThemeSwitcher";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

type AdminModuleId =
  | "overview"
  | "profile"
  | "skills"
  | "projects"
  | "experience"
  | "education"
  | "hackathons"
  | "achievements"
  | "certifications"
  | "resume"
  | "media"
  | "messages"
  | "socials"
  | "settings";

const SIDEBAR_ITEMS: ReadonlyArray<{
  id: AdminModuleId;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "skills", label: "Skills", icon: Code2 },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "hackathons", label: "Hackathons", icon: Trophy },
  { id: "achievements", label: "Achievements", icon: Award },
  { id: "certifications", label: "Certifications", icon: FileBadge2 },
  { id: "resume", label: "Resume", icon: FileText },
  { id: "media", label: "Media Library", icon: ImageIcon },
  { id: "messages", label: "Messages", icon: Mail },
  { id: "socials", label: "Social Links", icon: Link2 },
  { id: "settings", label: "Settings", icon: Settings },
];

interface AdminDashboardProps {
  initialSession: AdminSessionInfo;
}

export function AdminDashboard({ initialSession }: AdminDashboardProps) {
  const router = useRouter();
  const [session] = useState<AdminSessionInfo>(initialSession);
  const [active, setActive] = useState<AdminModuleId>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);

  const handleUnauthorized = useCallback(() => {
    router.push("/admin/login");
    router.refresh();
  }, [router]);

  const loadOverview = useCallback(async () => {
    const res = await adminRequest<AdminOverviewData>("/api/admin/overview");
    if (!res.ok) {
      if (res.status === 401) handleUnauthorized();
      return;
    }
    setOverview(res.data);
  }, [handleUnauthorized]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadOverview(), 20);
    return () => window.clearTimeout(timer);
  }, [loadOverview]);

  const handleLogout = async () => {
    await adminRequest<{ loggedOut: boolean }>("/api/auth/logout", {
      method: "POST",
      csrfToken: session.csrfToken,
    });
    router.push("/admin/login");
    router.refresh();
  };

  const crudConfig = COLLECTION_CONFIGS[active];

  return (
    <div className="flex min-h-dvh flex-col bg-navy text-soft-white lg:flex-row">
      {/* Mobile Header */}
      <div className="flex items-center justify-between border-b border-soft-white/10 bg-slate-panel/70 px-4 py-3 lg:hidden">
        <span className="text-sm font-semibold">Admin Console</span>
        <button
          type="button"
          onClick={() => setMobileNavOpen((v) => !v)}
          aria-label="Toggle admin sidebar"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-soft-white/15 bg-navy text-soft-white"
        >
          {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={cn(
          "border-b border-soft-white/10 bg-slate-panel/55 p-4 lg:flex lg:w-60 lg:shrink-0 lg:flex-col lg:border-r lg:border-b-0",
          mobileNavOpen ? "block" : "hidden",
        )}
      >
        <div className="mb-5 hidden space-y-1 px-2 lg:block">
          <p className="text-sm font-semibold text-soft-white">Mishal S</p>
          <p className="font-mono text-[11px] text-sky-accent">
            Private Owner Console
          </p>
        </div>

        <nav aria-label="Admin modules" className="flex-1 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isCurrent = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActive(item.id);
                  setMobileNavOpen(false);
                }}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors",
                  isCurrent
                    ? "bg-sky-accent/12 text-sky-accent"
                    : "text-silver hover:bg-soft-white/6 hover:text-soft-white",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-5 space-y-2 border-t border-soft-white/10 pt-4">
          <ThemeSwitcher
            csrfToken={session.csrfToken}
            onUnauthorized={handleUnauthorized}
            compact
          />
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between rounded-xl border border-soft-white/10 bg-navy/60 px-3 py-2 text-xs text-silver hover:border-sky-accent/40 hover:text-soft-white"
          >
            View Live Site
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleLogout()}
            className="w-full"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 px-5 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {active === "overview" && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-semibold text-soft-white">
                  Dashboard Overview
                </h1>
                <p className="mt-1 text-xs text-silver">
                  Live MongoDB collection counts. Every change saves directly to
                  your database and reflects on public pages immediately.
                </p>
              </div>

              {overview ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      label: "Skills",
                      value: `${overview.counts.skills.published} / ${overview.counts.skills.total}`,
                      sub: "published / total",
                      tab: "skills" as AdminModuleId,
                    },
                    {
                      label: "Projects",
                      value: `${overview.counts.projects.published} / ${overview.counts.projects.total}`,
                      sub: "published / total",
                      tab: "projects" as AdminModuleId,
                    },
                    {
                      label: "Experience",
                      value: String(overview.counts.experience.total),
                      sub: "timeline records",
                      tab: "experience" as AdminModuleId,
                    },
                    {
                      label: "Education",
                      value: String(overview.counts.education.total),
                      sub: "academic entries",
                      tab: "education" as AdminModuleId,
                    },
                    {
                      label: "Hackathons",
                      value: String(overview.counts.hackathons.total),
                      sub: "event records",
                      tab: "hackathons" as AdminModuleId,
                    },
                    {
                      label: "Achievements",
                      value: String(overview.counts.achievements.total),
                      sub: "award entries",
                      tab: "achievements" as AdminModuleId,
                    },
                    {
                      label: "Certifications",
                      value: String(overview.counts.certifications.total),
                      sub: "credentials",
                      tab: "certifications" as AdminModuleId,
                    },
                    {
                      label: "Messages",
                      value: `${overview.counts.messages.unread} / ${overview.counts.messages.total}`,
                      sub: "unread / total",
                      tab: "messages" as AdminModuleId,
                    },
                    {
                      label: "Media Files",
                      value: String(overview.counts.media.total),
                      sub: "stored uploads",
                      tab: "media" as AdminModuleId,
                    },
                  ].map((stat) => (
                    <button
                      key={stat.label}
                      type="button"
                      onClick={() => setActive(stat.tab)}
                      className="cursor-pointer rounded-2xl border border-soft-white/10 bg-slate-panel/75 p-4 text-left transition-colors hover:border-sky-accent/45"
                    >
                      <p className="text-xs text-silver/80">{stat.label}</p>
                      <p className="mt-1.5 text-2xl font-semibold text-soft-white">
                        {stat.value}
                      </p>
                      <p className="mt-0.5 text-[11px] text-silver/65">
                        {stat.sub}
                      </p>
                    </button>
                  ))}
                </div>
              ) : (
                <Card>
                  <p className="text-xs text-silver">Loading database counts...</p>
                </Card>
              )}

              <ThemeSwitcher
                csrfToken={session.csrfToken}
                onUnauthorized={handleUnauthorized}
              />

              <Card className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-soft-white">
                      Media Uploads &amp; Contact Inbox Active
                    </p>
                    {overview?.storageProvider && (
                      <span className="rounded-full border border-soft-white/15 bg-navy/70 px-2.5 py-0.5 font-mono text-[10px] text-sky-accent">
                        Storage: {overview.storageProvider === "object" ? "Cloudflare R2" : "Local Disk"}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-silver/80">
                    Upload genuine images and redacted resume PDFs in Media Library
                    (defaults to private). Visitor contact submissions appear under Messages.
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setActive("media")}>
                    Media Library
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setActive("settings")}>
                    Security &amp; Session
                  </Button>
                </div>
              </Card>
            </div>
          )}

          {active === "profile" && (
            <ProfilePanel
              csrfToken={session.csrfToken}
              onUnauthorized={handleUnauthorized}
            />
          )}

          {crudConfig && (
            <CollectionCrudPanel
              key={crudConfig.id}
              config={crudConfig}
              csrfToken={session.csrfToken}
              onUnauthorized={handleUnauthorized}
              onChanged={() => void loadOverview()}
            />
          )}

          {active === "resume" && (
            <ResumePanel
              csrfToken={session.csrfToken}
              onUnauthorized={handleUnauthorized}
            />
          )}

          {active === "socials" && (
            <SettingsPanel
              csrfToken={session.csrfToken}
              onUnauthorized={handleUnauthorized}
            />
          )}

          {active === "media" && (
            <MediaPanel
              csrfToken={session.csrfToken}
              onUnauthorized={handleUnauthorized}
              onChanged={() => void loadOverview()}
            />
          )}

          {active === "messages" && (
            <MessagesPanel
              csrfToken={session.csrfToken}
              onUnauthorized={handleUnauthorized}
              onChanged={() => void loadOverview()}
            />
          )}

          {active === "settings" && (
            <div className="space-y-5">
              <ThemeSwitcher
                csrfToken={session.csrfToken}
                onUnauthorized={handleUnauthorized}
              />
              <SecurityPanel
                session={session}
                onUnauthorized={handleUnauthorized}
                onLogout={() => void handleLogout()}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
