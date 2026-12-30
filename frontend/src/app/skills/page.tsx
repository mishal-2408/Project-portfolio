import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageShell } from "@/components/layout/PageShell";
import { ApiUnavailable } from "@/components/portfolio/ApiUnavailable";
import { TechBadge } from "@/components/portfolio/TechLogo";
import { Card } from "@/components/ui/Card";
import { getPublicSkills } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Skills",
  description:
    "Categorized programming, web development, database, AI/ML, tooling, and CS foundation skills of Mishal S.",
};

export default async function SkillsPage() {
  const skillsRes = await getPublicSkills();

  return (
    <PageShell>
      <PageHeader
        eyebrow="Capabilities"
        title="Skills & Technologies"
        description="Organized by domain with real technology logos and readable labels. No invented proficiency percentages are displayed — only confirmed experience notes such as Java (Basic)."
      />

      {!skillsRes.ok ? (
        <ApiUnavailable message={skillsRes.message} />
      ) : skillsRes.data.length === 0 ? (
        <Card>
          <p className="text-sm text-silver">No published skills yet.</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {skillsRes.data.map((category) => (
            <Card key={category.id} className="flex flex-col gap-4">
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-soft-white">
                  {category.title}
                </h2>
                <p className="text-xs leading-relaxed text-silver/80">
                  {category.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {category.items.map((skill) => (
                  <TechBadge key={skill.id ?? `${category.id}-${skill.name}`} skill={skill} />
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </PageShell>
  );
}
