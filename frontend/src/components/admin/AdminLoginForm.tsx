"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { adminRequest } from "@/components/admin/admin-api";
import type { AdminSessionInfo } from "@/components/admin/admin-types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<{ code?: string; message: string } | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const res = await adminRequest<AdminSessionInfo>("/api/auth/login", {
      method: "POST",
      body: { username, password },
    });

    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setPassword("");
    router.push("/admin/dashboard");
    router.refresh();
  };

  const inputClass =
    "w-full rounded-xl border border-soft-white/15 bg-navy/80 px-3.5 py-2.5 text-sm text-soft-white placeholder:text-silver/45 focus:border-sky-accent/70 focus:outline-none";

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-10">
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-silver transition-colors hover:text-sky-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Portfolio
        </Link>
      </div>

      <Card className="space-y-6">
        <div className="space-y-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-accent/30 bg-sky-accent/10 text-sky-accent">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-semibold text-soft-white">
            Owner Sign In
          </h1>
          <p className="text-xs leading-relaxed text-silver">
            Single-owner console. Sign in with your owner username and password.
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-username"
              className="text-xs font-medium text-soft-white"
            >
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter owner username"
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="text-xs font-medium text-soft-white"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className={inputClass}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-amber-highlight/35 bg-amber-highlight/10 px-3.5 py-3 text-xs leading-relaxed text-amber-highlight"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                <p>{error.message}</p>
                {error.code === "AUTH_NOT_CONFIGURED" && (
                  <p className="text-silver/90">
                    Configure <code className="font-mono">SESSION_SECRET</code> (32+ chars) and{" "}
                    <code className="font-mono">ADMIN_USERNAME</code> privately in{" "}
                    <code className="font-mono">backend/.env</code>, then run{" "}
                    <code className="font-mono">npm run admin:setup</code>.
                  </p>
                )}
              </div>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={submitting}
            className="w-full"
          >
            {submitting ? "Signing in..." : "Sign In to Dashboard"}
          </Button>
        </form>

        <div className="flex items-center gap-2 border-t border-soft-white/10 pt-4 text-[11px] text-silver/70">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-sky-accent" aria-hidden="true" />
          No public registration &middot; HttpOnly session &amp; CSRF protection
        </div>
      </Card>
    </div>
  );
}
