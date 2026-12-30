import type { Metadata } from "next";
import Image from "next/image";
import { Calendar, ExternalLink, FileBadge2, Lock } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageShell } from "@/components/layout/PageShell";
import { ApiUnavailable } from "@/components/portfolio/ApiUnavailable";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyMedia } from "@/components/ui/EmptyMedia";
import { getPublicCertifications } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Certifications",
  description: "Confirmed courses and job simulations completed by Mishal S.",
};

export default async function CertificationsPage() {
  const certsRes = await getPublicCertifications();

  return (
    <PageShell>
      <PageHeader
        eyebrow="Credentials"
        title="Certifications"
        description="Confirmed courses and simulations listed strictly as recorded. Credential IDs, external verification links, and PDF/image previews are omitted until genuinely supplied."
      />

      {!certsRes.ok ? (
        <ApiUnavailable message={certsRes.message} />
      ) : certsRes.data.length === 0 ? (
        <Card>
          <p className="text-sm text-silver">No published certifications yet.</p>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {certsRes.data.map((cert) => (
            <Card key={cert.id} className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-accent/25 bg-sky-accent/10 text-sky-accent">
                  <FileBadge2 className="h-4 w-4" aria-hidden="true" />
                </div>
                <Badge variant="muted">{cert.issuer}</Badge>
              </div>

              <div className="space-y-1">
                <h2 className="text-base font-semibold text-soft-white">
                  {cert.title}
                </h2>
                <p className="inline-flex items-center gap-1.5 text-xs text-silver/80">
                  <Calendar className="h-3.5 w-3.5 text-sky-accent" aria-hidden="true" />
                  {cert.date}
                </p>
              </div>

              {cert.media ? (
                cert.media.mimeType.startsWith("image/") ? (
                  <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-soft-white/10 bg-navy">
                    <Image
                      src={cert.media.url}
                      alt={cert.media.alt || `${cert.title} certificate`}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="space-y-2 rounded-xl border border-soft-white/10 bg-navy/60 p-4">
                    <p className="text-xs text-silver">PDF credential attached.</p>
                    <a
                      href={cert.media.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-accent hover:underline"
                    >
                      Open Certificate PDF
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                )
              ) : (
                <EmptyMedia
                  kind="document"
                  aspect="wide"
                  title="Credential preview unavailable"
                  hint="Real certificate image or PDF can be attached via the Admin Media Library."
                />
              )}

              <p className="mt-auto inline-flex items-center gap-1.5 border-t border-soft-white/10 pt-3 text-[11px] text-silver/70">
                <Lock className="h-3 w-3" aria-hidden="true" />
                {cert.credentialId
                  ? `ID: ${cert.credentialId}`
                  : "No verification ID or URL supplied"}
              </p>
            </Card>
          ))}
        </div>
      )}
    </PageShell>
  );
}
