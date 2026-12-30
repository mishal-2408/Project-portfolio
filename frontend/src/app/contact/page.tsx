import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageShell } from "@/components/layout/PageShell";
import { ContactForm } from "@/components/portfolio/ContactForm";
import { getPublicProfile } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Mishal S via public email, social links, or the validated contact form.",
};

export default async function ContactPage() {
  const profileRes = await getPublicProfile();

  return (
    <PageShell>
      <PageHeader
        eyebrow="Reach Out"
        title="Contact"
        description="Connect directly via email, social profiles, or the form below. Messages are stored privately for the owner dashboard only."
      />
      <ContactForm profile={profileRes.ok ? profileRes.data : null} />
    </PageShell>
  );
}
