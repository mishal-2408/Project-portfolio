import type { Metadata } from "next";
import Image from "next/image";
import { Code2, GraduationCap, MapPin, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageShell } from "@/components/layout/PageShell";
import { ApiUnavailable } from "@/components/portfolio/ApiUnavailable";
import { TerminalPanel } from "@/components/portfolio/TerminalPanel";
import { Card } from "@/components/ui/Card";
import { EmptyMedia } from "@/components/ui/EmptyMedia";
import { getPublicProfile, getPublicProjects, getPublicSkills } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Mishal S, B.Tech AI & ML student focused on full-stack development and AI-driven solutions.",
};

export default async function AboutPage() {
  const [profileRes, skillsRes, projectsRes] = await Promise.all([
    getPublicProfile(),
    getPublicSkills(),
    getPublicProjects(),
  ]);

  return (
    <PageShell>
      <PageHeader
        eyebrow="Profile"
        title="About Me"
        description="A brief overview of my background, focus areas, and a quick help desk to jump around the portfolio."
      />

      {!profileRes.ok ? (
        <ApiUnavailable message={profileRes.message} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Card className="space-y-4">
              {profileRes.data.photo ? (
                <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-soft-white/10 bg-navy">
                  <Image
                    src={profileRes.data.photo.url}
                    alt={profileRes.data.photo.alt || `${profileRes.data.name} profile photo`}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              ) : (
                <EmptyMedia
                  kind="photo"
                  aspect="square"
                  title="Profile photo not uploaded"
                  hint="A real profile photo will appear here once uploaded and marked Public in the Admin Media Library."
                />
              )}
              <div className="space-y-2 border-t border-soft-white/10 pt-4 text-sm text-silver">
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-sky-accent" aria-hidden="true" />
                  {profileRes.data.location}
                </p>
                <p className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 shrink-0 text-sky-accent" aria-hidden="true" />
                  B.Tech AI &amp; ML (2024–2028)
                </p>
              </div>
            </Card>
          </div>

          <div className="space-y-6 lg:col-span-8">
            <Card accent="sky" className="space-y-4">
              <h2 className="text-lg font-semibold text-soft-white">
                {profileRes.data.name}
              </h2>
              <p className="text-sm leading-relaxed text-silver sm:text-base">
                {profileRes.data.bio}
              </p>
            </Card>

            <div className="grid gap-4 sm:grid-cols-2">
              <Card className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-soft-white">
                  <Code2 className="h-4 w-4 text-sky-accent" aria-hidden="true" />
                  Full-Stack Engineering
                </div>
                <p className="text-xs leading-relaxed text-silver">
                  Building clean web interfaces with React.js and structured backend
                  APIs using Node.js, Express.js, FastAPI, MongoDB, and PostgreSQL.
                </p>
              </Card>
              <Card className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-soft-white">
                  <Sparkles className="h-4 w-4 text-amber-highlight" aria-hidden="true" />
                  Applied AI / ML
                </div>
                <p className="text-xs leading-relaxed text-silver">
                  Exploring machine learning, LLMs, RAG, and model integration inside
                  practical prototype applications.
                </p>
              </Card>
            </div>

            <section aria-labelledby="help-desk-heading" className="space-y-3">
              <div className="space-y-0.5">
                <h2
                  id="help-desk-heading"
                  className="text-sm font-semibold text-soft-white"
                >
                  Quick Help Desk
                </h2>
                <p className="text-xs text-silver/80">
                  Not sure where to look? Click any button below or type a section
                  name like skills, projects, resume, or contact.
                </p>
              </div>
              <TerminalPanel
                profile={profileRes.data}
                skills={skillsRes.ok ? skillsRes.data : []}
                projects={projectsRes.ok ? projectsRes.data : []}
              />
            </section>
          </div>
        </div>
      )}
    </PageShell>
  );
}
