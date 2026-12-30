import { HomeHub } from "@/components/intro/HomeHub";
import { ApiUnavailable } from "@/components/portfolio/ApiUnavailable";
import { getPublicProfile } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const profileRes = await getPublicProfile();

  if (!profileRes.ok) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center gap-6 bg-navy px-6 py-12 text-soft-white">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">Mishal S</h1>
          <p className="text-sm text-silver">
            Full-Stack Developer &amp; AI/ML Enthusiast
          </p>
        </div>
        <ApiUnavailable message={profileRes.message} />
      </main>
    );
  }

  return <HomeHub profile={profileRes.data} />;
}
