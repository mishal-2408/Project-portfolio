import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageShell } from "@/components/layout/PageShell";
import { ApiUnavailable } from "@/components/portfolio/ApiUnavailable";
import { HackathonCard } from "@/components/portfolio/HackathonCard";
import { Card } from "@/components/ui/Card";
import { getPublicHackathons } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hackathons",
  description:
    "Hackathons and innovation challenges participated in by Mishal S, including event details and gallery placeholders.",
};

export default async function HackathonsPage() {
  const hackathonsRes = await getPublicHackathons();

  return (
    <PageShell>
      <PageHeader
        eyebrow="Competitions"
        title="Hackathons"
        description="Separate event cards with dates, organizers, outcomes, project links, and accessible full-screen preview support once genuine photos are uploaded."
      />

      {!hackathonsRes.ok ? (
        <ApiUnavailable message={hackathonsRes.message} />
      ) : hackathonsRes.data.length === 0 ? (
        <Card>
          <p className="text-sm text-silver">No published hackathon entries yet.</p>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {hackathonsRes.data.map((item) => (
            <HackathonCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </PageShell>
  );
}
