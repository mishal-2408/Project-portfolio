import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { AlertCircle, ArrowUpRight, CheckCircle2, Lock } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageShell } from "@/components/layout/PageShell";
import { ApiUnavailable } from "@/components/portfolio/ApiUnavailable";
import { ProjectArchitectureDiagram } from "@/components/portfolio/ProjectArchitectureDiagram";
import { TechBadge } from "@/components/portfolio/TechLogo";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyMedia } from "@/components/ui/EmptyMedia";
import { getPublicProjectBySlug } from "@/lib/api";

export const dynamic = "force-dynamic";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const projectRes = await getPublicProjectBySlug(slug);
  if (!projectRes.ok) return { title: "Project" };
  return {
    title: projectRes.data.title,
    description: projectRes.data.summary,
  };
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { slug } = await params;
  const projectRes = await getPublicProjectBySlug(slug);

  if (!projectRes.ok) {
    if (projectRes.status === 404 || projectRes.status === 400) {
      notFound();
    }
    return (
      <PageShell>
        <PageHeader
          eyebrow="Project Detail"
          title="Project"
          description="Unable to load project details from the API right now."
          backHref="/projects"
          backLabel="Back to Projects"
        />
        <ApiUnavailable message={projectRes.message} />
      </PageShell>
    );
  }

  const project = projectRes.data;

  return (
    <PageShell>
      <PageHeader
        eyebrow={project.eventContext ?? "Project Detail"}
        title={project.title}
        description={project.subtitle}
        backHref="/projects"
        backLabel="Back to Projects"
      />

      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={project.statusTone}>{project.status}</Badge>

          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-accent px-4 py-2 text-xs font-semibold text-navy transition-colors hover:bg-sky-accent/90"
            >
              Open Live Prototype
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-soft-white/10 bg-slate-panel/60 px-3 py-1.5 text-xs text-silver/80">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              No public demo URL published yet
            </span>
          )}

          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-soft-white/15 bg-slate-panel px-4 py-2 text-xs font-medium text-soft-white transition-colors hover:border-sky-accent/50"
            >
              View Repository
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-soft-white/10 bg-slate-panel/60 px-3 py-1.5 text-xs text-silver/80">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              No public repository link supplied
            </span>
          )}
        </div>

        {project.disclaimer && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-highlight/30 bg-amber-highlight/8 px-4 py-3 text-xs leading-relaxed text-amber-highlight sm:text-sm">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{project.disclaimer}</p>
          </div>
        )}

        {project.thumbnail || project.screenshots.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[...(project.thumbnail ? [project.thumbnail] : []), ...project.screenshots].map(
              (media) => (
                <figure
                  key={media.id}
                  className="overflow-hidden rounded-2xl border border-soft-white/10 bg-slate-panel/50"
                >
                  <div className="relative aspect-video w-full bg-navy">
                    <Image
                      src={media.url}
                      alt={media.alt || `${project.title} screenshot`}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  {media.caption && (
                    <figcaption className="px-4 py-2.5 text-xs text-silver">
                      {media.caption}
                    </figcaption>
                  )}
                </figure>
              ),
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <EmptyMedia
              kind="image"
              aspect="video"
              title="Primary thumbnail awaiting upload"
              hint="Real application screenshots can be uploaded via the private Admin Media Library."
            />
            <EmptyMedia
              kind="image"
              aspect="video"
              title="Additional screenshots awaiting upload"
              hint="Multiple genuine captures with captions and alt text will appear here once marked Public."
            />
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="space-y-2">
            <h2 className="text-base font-semibold text-soft-white">Problem</h2>
            <p className="text-sm leading-relaxed text-silver">{project.problem}</p>
          </Card>
          <Card className="space-y-2">
            <h2 className="text-base font-semibold text-soft-white">Solution</h2>
            <p className="text-sm leading-relaxed text-silver">{project.solution}</p>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-12">
          <Card className="space-y-3 md:col-span-7">
            <h2 className="text-base font-semibold text-soft-white">
              Key Features
            </h2>
            <ul className="space-y-2.5 text-sm text-silver">
              {project.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-accent"
                    aria-hidden="true"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="space-y-4 md:col-span-5">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-soft-white">
                Role &amp; Contribution
              </h2>
              <p className="text-sm text-silver">{project.contribution}</p>
            </div>
            <div className="space-y-2 border-t border-soft-white/10 pt-4">
              <h3 className="text-sm font-medium text-soft-white">Tech Stack</h3>
              <div className="flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <TechBadge key={tech.name} skill={tech} size="sm" />
                ))}
              </div>
            </div>
          </Card>
        </div>

        {project.architecture.length > 0 && (
          <Card className="space-y-4">
            <h2 className="text-base font-semibold text-soft-white">
              Architecture Overview
            </h2>
            <ProjectArchitectureDiagram nodes={project.architecture} />
          </Card>
        )}
      </div>
    </PageShell>
  );
}
