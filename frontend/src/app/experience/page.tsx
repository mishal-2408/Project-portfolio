import type { Metadata } from "next";
import { Briefcase, Calendar, MapPin } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageShell } from "@/components/layout/PageShell";
import { ApiUnavailable } from "@/components/portfolio/ApiUnavailable";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { getPublicExperience } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Experience",
  description:
    "Internship experience of Mishal S across web development and AR/VR application development.",
};

export default async function ExperiencePage() {
  const experienceRes = await getPublicExperience();

  return (
    <PageShell>
      <PageHeader
        eyebrow="Timeline"
        title="Experience"
        description="Hands-on internships reflecting practical exposure to web implementation, collaboration, and extended reality."
      />

      {!experienceRes.ok ? (
        <ApiUnavailable message={experienceRes.message} />
      ) : experienceRes.data.length === 0 ? (
        <Card>
          <p className="text-sm text-silver">No published experience entries yet.</p>
        </Card>
      ) : (
        <ol className="relative space-y-5 border-l border-soft-white/15 pl-6 sm:pl-8">
          {experienceRes.data.map((item) => (
            <li key={item.id} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[31px] top-6 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-sky-accent bg-navy sm:-left-[39px]"
              />

              <Card className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-sky-accent">
                      <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                      {item.company}
                    </div>
                    <h2 className="text-lg font-semibold text-soft-white">
                      {item.role}
                    </h2>
                  </div>

                  <Badge variant="sky">{item.duration}</Badge>
                </div>

                <div className="flex flex-wrap gap-4 text-xs text-silver/80">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {item.period}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {item.location}
                  </span>
                </div>

                <ul className="space-y-2 border-t border-soft-white/10 pt-3.5 text-sm leading-relaxed text-silver">
                  {item.highlights.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-accent/80"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </li>
          ))}
        </ol>
      )}
    </PageShell>
  );
}
