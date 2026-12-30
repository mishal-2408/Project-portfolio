import "@fontsource-variable/geist";
import "@/styles/globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { getPublicSettings } from "@/lib/api";
import { SITE_THEMES, type SiteTheme } from "@/types/portfolio";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Mishal S — Full-Stack Developer & AI/ML Enthusiast",
    template: "%s | Mishal S",
  },
  description:
    "Personal portfolio of Mishal S, B.Tech Artificial Intelligence and Machine Learning student focused on full-stack development and AI/ML solutions.",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  const settingsRes = await getPublicSettings();
  const rawTheme = settingsRes.ok ? settingsRes.data.theme : "midnight";
  const activeTheme: SiteTheme = SITE_THEMES.includes(rawTheme)
    ? rawTheme
    : "midnight";

  return (
    <html lang="en" data-theme={activeTheme}>
      <body className="antialiased">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
