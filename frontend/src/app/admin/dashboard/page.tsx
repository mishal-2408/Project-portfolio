import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import type { AdminSessionInfo } from "@/components/admin/admin-types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
};

const INTERNAL_API_URL = (
  process.env.INTERNAL_API_URL ?? "http://127.0.0.1:4000"
).replace(/\/$/, "");

export default async function AdminDashboardPage() {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  let session: AdminSessionInfo | null = null;

  if (cookieHeader) {
    try {
      const response = await fetch(`${INTERNAL_API_URL}/api/auth/me`, {
        headers: {
          Cookie: cookieHeader,
          Accept: "application/json",
        },
        cache: "no-store",
      });

      if (response.ok) {
        const json = (await response.json()) as { data?: AdminSessionInfo };
        if (json.data?.authenticated) {
          session = json.data;
        }
      }
    } catch {
      session = null;
    }
  }

  if (!session) {
    redirect("/admin/login");
  }

  return <AdminDashboard initialSession={session} />;
}
