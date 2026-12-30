"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, KeyRound, LogOut, ShieldCheck } from "lucide-react";
import { adminRequest } from "@/components/admin/admin-api";
import type { AdminSessionInfo } from "@/components/admin/admin-types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface SecurityPanelProps {
  session: AdminSessionInfo;
  onUnauthorized: () => void;
  onLogout: () => void;
}

export function SecurityPanel({
  session,
  onUnauthorized,
  onLogout,
}: SecurityPanelProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleChangePassword = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword.length < 12) {
      setError("New password must be at least 12 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setSaving(true);
    const res = await adminRequest<{ changed: boolean }>(
      "/api/auth/change-password",
      {
        method: "POST",
        body: { currentPassword, newPassword },
        csrfToken: session.csrfToken,
      },
    );
    setSaving(false);

    if (!res.ok) {
      if (res.status === 401 && res.error.code === "SESSION_EXPIRED") {
        onUnauthorized();
      } else {
        setError(res.error.message);
      }
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setSuccess(
      "Password updated. All other active sessions have been revoked.",
    );
  };

  const inputClass =
    "w-full rounded-xl border border-soft-white/15 bg-navy/80 px-3.5 py-2 text-sm text-soft-white focus:border-sky-accent/70 focus:outline-none";

  return (
    <div className="space-y-5">
      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-base font-semibold text-soft-white">
            <ShieldCheck className="h-5 w-5 text-sky-accent" aria-hidden="true" />
            Active Owner Session
          </div>
          <Button variant="outline" size="sm" onClick={onLogout}>
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </Button>
        </div>
        <div className="grid gap-2 text-xs text-silver sm:grid-cols-3">
          <p>
            Owner: <span className="font-mono text-soft-white">{session.username}</span>
          </p>
          <p>
            Idle expiry:{" "}
            <span className="font-mono text-soft-white">
              {new Date(session.expiresAt).toLocaleTimeString()}
            </span>
          </p>
          <p>
            Max expiry:{" "}
            <span className="font-mono text-soft-white">
              {new Date(session.absoluteExpiresAt).toLocaleTimeString()}
            </span>
          </p>
        </div>
        <p className="text-[11px] text-silver/70">
          Signing out revokes the server-side session in MongoDB. Use a strong,
          unique password before deploying publicly.
        </p>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center gap-2 text-base font-semibold text-soft-white">
          <KeyRound className="h-4 w-4 text-sky-accent" aria-hidden="true" />
          Change Password
        </div>

        <form onSubmit={(e) => void handleChangePassword(e)} className="space-y-4 max-w-lg">
          <label className="block space-y-1.5 text-xs font-medium text-soft-white">
            <span>Current Password</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block space-y-1.5 text-xs font-medium text-soft-white">
            <span>New Password (min 12 chars)</span>
            <input
              type="password"
              required
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block space-y-1.5 text-xs font-medium text-soft-white">
            <span>Confirm New Password</span>
            <input
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={inputClass}
            />
          </label>

          {error && (
            <p role="alert" className="rounded-xl border border-amber-highlight/35 bg-amber-highlight/10 px-3.5 py-2.5 text-xs text-amber-highlight">
              {error}
            </p>
          )}
          {success && (
            <p role="status" className="flex items-center gap-2 rounded-xl border border-sky-accent/35 bg-sky-accent/10 px-3.5 py-2.5 text-xs text-sky-accent">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              {success}
            </p>
          )}

          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? "Updating..." : "Update Password"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
