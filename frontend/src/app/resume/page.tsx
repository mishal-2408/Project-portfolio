import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Download, FileText, Mail } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageShell } from "@/components/layout/PageShell";
import { ApiUnavailable } from "@/components/portfolio/ApiUnavailable";
import { Card } from "@/components/ui/Card";
import { EmptyMedia } from "@/components/ui/EmptyMedia";
import { getPublicResume } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Resume",
  description: "Resume overview and downloadable PDF for Mishal S.",
};

const RESUME_SECTIONS = [
  { href: "/projects", label: "Projects" },
  { href: "/skills", label: "Skills" },
  { href: "/experience", label: "Experience" },
  { href: "/education", label: "Education" },
  { href: "/certifications", label: "Certifications" },
] as const;

export default async function ResumePage() {
  const resumeRes = await getPublicResume();

  return (
    <PageShell>
      <PageHeader
        eyebrow="Curriculum Vitae"
        title="Resume"
        description="Preview or download the latest resume PDF, or browse the individual sections for full details."
      />

      {!resumeRes.ok ? (
        <ApiUnavailable message={resumeRes.message} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="space-y-5 lg:col-span-8">
            {resumeRes.data.available && resumeRes.data.resume ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-soft-white">
                      {resumeRes.data.resume.label}
                    </h2>
                    {resumeRes.data.resume.updatedNote && (
                      <p className="mt-0.5 text-xs text-silver/80">
                        {resumeRes.data.resume.updatedNote}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={resumeRes.data.resume.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-soft-white/15 bg-slate-panel px-3.5 py-2 text-xs font-medium text-soft-white hover:border-sky-accent/50"
                    >
                      Open PDF
                    </a>
                    <a
                      href={`${resumeRes.data.resume.url}?download=1`}
                      className="inline-flex items-center gap-2 rounded-xl bg-sky-accent px-4 py-2 text-xs font-semibold text-navy hover:bg-sky-accent/90"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Download
                    </a>
                  </div>
                </div>
                <object
                  data={resumeRes.data.resume.url}
                  type="application/pdf"
                  aria-label="Resume PDF preview"
                  className="h-[520px] w-full rounded-xl border border-soft-white/15 bg-navy"
                >
                  <p className="p-4 text-xs text-silver">
                    Inline PDF preview is unavailable in this browser. Use Open PDF above.
                  </p>
                </object>
              </div>
            ) : (
              <EmptyMedia
                kind="document"
                aspect="document"
                title="Resume PDF coming soon"
                hint="A downloadable PDF copy is being prepared. You can explore every section on the right or send a message on the Contact page to request a copy."
              />
            )}
          </Card>

          <Card accent="sky" className="flex flex-col gap-4 lg:col-span-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-sky-accent">
              <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
              Resume at a Glance
            </div>
            <p className="text-sm leading-relaxed text-silver">
              Browse the key sections covered in my resume — projects, technical
              skills, internships, academics, and certifications.
            </p>
            <div className="space-y-1.5 border-t border-soft-white/10 pt-4 text-xs">
              {RESUME_SECTIONS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between rounded-lg border border-soft-white/8 bg-navy/55 px-3 py-2 font-medium text-silver transition-colors hover:border-sky-accent/45 hover:text-soft-white"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-sky-accent" aria-hidden="true" />
                </Link>
              ))}
            </div>
            <Link
              href="/contact"
              className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-sky-accent px-4 py-2.5 text-xs font-semibold text-navy transition-colors hover:bg-sky-accent/90"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              Request Copy / Contact
            </Link>
          </Card>
        </div>
      )}
    </PageShell>
  );
}
