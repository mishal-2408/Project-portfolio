import { ArrowUpRight, Mail } from "lucide-react";
import { TechLogoIcon } from "@/components/portfolio/TechLogo";
import type { ProfileData } from "@/types/portfolio";

interface SiteFooterProps {
  profile?: ProfileData | null;
}

export function SiteFooter({ profile }: SiteFooterProps) {
  return (
    <footer className="border-t border-soft-white/10 bg-navy/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1 text-xs text-silver/80">
          <p className="font-medium text-soft-white/90">
            {profile ? `${profile.name} · ${profile.location}` : "Mishal S"}
          </p>
          <p>Full-Stack Development &amp; AI/ML Portfolio</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          {profile?.email && (
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-soft-white/10 bg-slate-panel/60 px-2.5 py-1.5 text-silver transition-colors hover:border-sky-accent/40 hover:text-soft-white"
            >
              <Mail className="h-3.5 w-3.5 text-sky-accent" aria-hidden="true" />
              {profile.email}
            </a>
          )}

          {profile?.socials.map((social) => (
            <a
              key={social.id}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-soft-white/10 bg-slate-panel/60 px-2.5 py-1.5 text-silver transition-colors hover:border-sky-accent/40 hover:text-soft-white"
            >
              <TechLogoIcon iconSlug={social.icon} size={13} />
              {social.label}
              <ArrowUpRight className="h-3 w-3 opacity-70" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
