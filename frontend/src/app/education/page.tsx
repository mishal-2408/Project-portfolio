import type { Metadata } from "next";
import { Calendar, GraduationCap, MapPin } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageShell } from "@/components/layout/PageShell";
import { ApiUnavailable } from "@/components/portfolio/ApiUnavailable";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { getPublicEducation } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Education",
  description:
    "Academic timeline of Mishal S — B.Tech Artificial Intelligence and Machine Learning.",
};

export default async function EducationPage() {
  const educationRes = await getPublicEducation();

  return (
    <PageShell>
      <PageHeader
        eyebrow="Academics"
        title="Education"
        description="Undergraduate specialization in Artificial Intelligence and Machine Learning alongside secondary schooling. Academic scores remain hidden by default pending explicit owner approval."
      />

      {!educationRes.ok ? (
        <ApiUnavailable message={educationRes.message} />
      ) : educationRes.data.length === 0 ? (
        <Card>
          <p className="text-sm text-silver">No published education entries yet.</p>
        </Card>
      ) : (
        <ol className="relative space-y-5 border-l border-soft-white/15 pl-6 sm:pl-8">
          {educationRes.data.map((item, idx) => (
            <li key={item.id} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[31px] top-6 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-sky-accent bg-navy sm:-left-[39px]"
              />

              <Card accent={idx === 0 ? "sky" : "none"} className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium text-sky-accent">
                      <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                      {item.program}
                    </div>
                    <h2 className="text-lg font-semibold text-soft-white">
                      {item.institution}
                    </h2>
                  </div>

                  {item.score && <Badge variant="sky">{item.score}</Badge>}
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

                {item.note && !item.score && (
                  <p className="border-t border-soft-white/10 pt-3 text-xs text-silver/75">
                    {item.note}
                  </p>
                )}
              </Card>
            </li>
          ))}
        </ol>
      )}
    </PageShell>
  );
}
