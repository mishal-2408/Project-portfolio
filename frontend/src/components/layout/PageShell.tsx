import type { ReactNode } from "react";
import { PageTransition } from "@/components/portfolio/PageTransition";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getPublicProfile } from "@/lib/api";

interface PageShellProps {
  children: ReactNode;
}

export async function PageShell({ children }: PageShellProps) {
  const profileResult = await getPublicProfile();

  return (
    <div className="relative flex min-h-dvh flex-col bg-navy text-soft-white">
      <a
        href="#main-content"
        className="sr-only rounded-md bg-sky-accent px-4 py-2 text-sm font-medium text-navy focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50"
      >
        Skip to main content
      </a>

      <SiteHeader />

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-6 sm:py-12"
      >
        <PageTransition>{children}</PageTransition>
      </main>

      <SiteFooter profile={profileResult.ok ? profileResult.data : null} />
    </div>
  );
}
