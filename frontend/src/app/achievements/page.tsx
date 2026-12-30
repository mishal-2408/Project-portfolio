import type { Metadata } from "next";
import Image from "next/image";
import { Award, Calendar, Info } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageShell } from "@/components/layout/PageShell";
import { ApiUnavailable } from "@/components/portfolio/ApiUnavailable";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyMedia } from "@/components/ui/EmptyMedia";
import { getPublicAchievements } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Achievements",
  description: "Awards and competition distinctions earned by Mishal S.",
};

export default async function AchievementsPage() {
  const achievementsRes = await getPublicAchievements();

  return (
    <PageShell>
      <PageHeader
        eyebrow="Highlights"
        title="Achievements"
        description="Verified competition outcomes highlighted selectively in amber. Supporting certificates or event photos appear only after real uploads are approved."
      />

      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-soft-white/10 bg-slate-panel/50 px-4 py-3 text-xs leading-relaxed text-silver">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-accent" aria-hidden="true" />
        <p>
          Award distinctions are tracked separately from general project event
          associations so visitors can clearly distinguish formal placements from
          participation records.
        </p>
      </div>

      {!achievementsRes.ok ? (
        <ApiUnavailable message={achievementsRes.message} />
      ) : achievementsRes.data.length === 0 ? (
        <Card>
          <p className="text-sm text-silver">No published achievements yet.</p>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {achievementsRes.data.map((item) => (
            <Card key={item.id} accent="amber" className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-highlight/30 bg-amber-highlight/10 text-amber-highlight">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </div>
                <Badge variant="amber">{item.distinction}</Badge>
              </div>

              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-soft-white">
                  {item.title}
                </h2>
                <p className="text-xs font-medium text-silver/85">
                  {item.organization}
                </p>
              </div>

              <p className="inline-flex items-center gap-1.5 text-xs text-silver/75">
                <Calendar className="h-3.5 w-3.5 text-sky-accent" aria-hidden="true" />
                {item.date}
              </p>

              <p className="text-sm leading-relaxed text-silver">{item.context}</p>

              {item.media.length > 0 ? (
                <div className="grid gap-3">
                  {item.media.map((m) => (
                    <figure
                      key={m.id}
                      className="overflow-hidden rounded-xl border border-soft-white/10 bg-navy/60"
                    >
                      <div className="relative aspect-video w-full">
                        <Image
                          src={m.url}
                          alt={m.alt || item.title}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                      {m.caption && (
                        <figcaption className="px-3 py-2 text-xs text-silver">
                          {m.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              ) : (
                <EmptyMedia
                  kind="image"
                  aspect="wide"
                  title="Supporting proof awaiting upload"
                  hint="Real award certificates or photos can be attached via the Admin Media Library."
                />
              )}
            </Card>
          ))}
        </div>
      )}
    </PageShell>
  );
}
