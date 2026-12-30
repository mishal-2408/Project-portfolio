import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageShell } from "@/components/layout/PageShell";
import { ApiUnavailable } from "@/components/portfolio/ApiUnavailable";
import { TechBadge } from "@/components/portfolio/TechLogo";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyMedia } from "@/components/ui/EmptyMedia";
import { getPublicProjects } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Featured full-stack and AI/ML prototypes built by Mishal S: LumaPath, RAKSHA AI, and Elev Care.",
};

export default async function ProjectsPage() {
  const projectsRes = await getPublicProjects();

  return (
    <PageShell>
      <PageHeader
        eyebrow="Work"
        title="Featured Projects"
        description="Prototype builds combining full-stack development and applied AI/ML. Open any project for problem framing, features, architecture overview, and links where actually supplied."
      />

      {!projectsRes.ok ? (
        <ApiUnavailable message={projectsRes.message} />
      ) : projectsRes.data.length === 0 ? (
        <Card>
          <p className="text-sm text-silver">No published projects yet.</p>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {projectsRes.data.map((project) => (
            <Card
              key={project.slug}
              accent={project.statusTone === "sky" ? "sky" : "none"}
              className="flex flex-col gap-4"
            >
              {project.thumbnail ? (
                <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-soft-white/10 bg-navy">
                  <Image
                    src={project.thumbnail.url}
                    alt={project.thumbnail.alt || `${project.title} screenshot`}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              ) : (
                <EmptyMedia
                  kind="image"
                  aspect="video"
                  title="Screenshots awaiting upload"
                  hint="Real project captures will be attached via the Admin Media Library."
                />
              )}

              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={project.statusTone}>{project.status}</Badge>
              </div>

              <div className="space-y-1.5">
                <h2 className="text-xl font-semibold text-soft-white">
                  {project.title}
                </h2>
                <p className="text-xs font-medium text-sky-accent">
                  {project.subtitle}
                </p>
                <p className="pt-1 text-sm leading-relaxed text-silver">
                  {project.summary}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {project.techStack.slice(0, 5).map((tech) => (
                  <TechBadge key={tech.name} skill={tech} size="sm" />
                ))}
                {project.techStack.length > 5 && (
                  <Badge variant="muted">
                    +{project.techStack.length - 5} more
                  </Badge>
                )}
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-soft-white/10 pt-4">
                <Link
                  href={`/projects/${project.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-accent transition-opacity hover:opacity-85"
                >
                  View Details
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-silver transition-colors hover:text-soft-white"
                  >
                    Live Link
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </PageShell>
  );
}
