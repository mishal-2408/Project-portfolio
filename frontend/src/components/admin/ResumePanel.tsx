"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Info, Save } from "lucide-react";
import { adminRequest } from "@/components/admin/admin-api";
import type { AdminResumeRecord } from "@/components/admin/admin-types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface ResumePanelProps {
  csrfToken: string;
  onUnauthorized: () => void;
}

export function ResumePanel({ csrfToken, onUnauthorized }: ResumePanelProps) {
  const [form, setForm] = useState<{
    label: string;
    isApprovedPublic: boolean;
    updatedNote: string;
    status: "draft" | "published";
    hasMedia: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    adminRequest<AdminResumeRecord | null>("/api/admin/resume").then((res) => {
      if (!active) return;
      setLoading(false);
      if (!res.ok) {
        if (res.status === 401) onUnauthorized();
        else setError(res.error.message);
        return;
      }
      if (res.data) {
        setForm({
          label: res.data.label,
          isApprovedPublic: res.data.isApprovedPublic,
          updatedNote: res.data.updatedNote ?? "",
          status: res.data.status,
          hasMedia: Boolean(res.data.mediaId),
        });
      } else {
        setForm({
          label: "Public Resume PDF",
          isApprovedPublic: false,
          updatedNote: "",
          status: "draft",
          hasMedia: false,
        });
      }
    });
    return () => {
      active = false;
    };
  }, [onUnauthorized]);

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!form) return;
    setSaving(true);
    setError(null);
    setSavedMsg(null);

    const res = await adminRequest<AdminResumeRecord>("/api/admin/resume", {
      method: "PATCH",
      body: {
        label: form.label,
        isApprovedPublic: form.isApprovedPublic,
        updatedNote: form.updatedNote,
        status: form.status,
      },
      csrfToken,
    });
    setSaving(false);

    if (!res.ok) {
      if (res.status === 401) onUnauthorized();
      else setError(res.error.message);
      return;
    }
    setSavedMsg("Resume publication settings saved.");
  };

  if (loading || !form) {
    return (
      <Card>
        <p className="text-sm text-silver">Loading resume settings...</p>
      </Card>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-soft-white/15 bg-navy/80 px-3.5 py-2 text-sm text-soft-white focus:border-sky-accent/70 focus:outline-none";

  return (
    <Card className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-soft-white">Resume</h2>
        <p className="text-xs text-silver/80">
          Public PDF stays unavailable until a redacted file is uploaded (Phase 5)
          and both Published and Owner-Approved flags are enabled.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-highlight/30 bg-amber-highlight/10 px-3.5 py-3 text-xs text-amber-highlight">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p>
          {form.hasMedia
            ? "A resume PDF is attached. Replace it anytime via Media Library (Resume PDF slot)."
            : "No PDF uploaded yet. Upload your redacted PDF in Media Library and attach it to the Resume PDF slot, then toggle Visibility to Public."}
        </p>
      </div>

      <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
        <label className="block space-y-1.5 text-xs font-medium text-soft-white">
          <span>Display Label</span>
          <input
            type="text"
            required
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
            className={inputClass}
          />
        </label>

        <label className="block space-y-1.5 text-xs font-medium text-soft-white">
          <span>Note</span>
          <textarea
            rows={2}
            value={form.updatedNote}
            onChange={(e) => setForm({ ...form, updatedNote: e.target.value })}
            className={inputClass}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs font-medium text-soft-white">
            <span>Publication Status</span>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value === "published" ? "published" : "draft",
                })
              }
              className={inputClass}
            >
              <option value="draft">Draft (hidden)</option>
              <option value="published">Published</option>
            </select>
          </label>

          <label className="flex items-center gap-2.5 self-end rounded-xl border border-soft-white/10 bg-navy/60 px-3.5 py-2.5 text-xs text-silver">
            <input
              type="checkbox"
              checked={form.isApprovedPublic}
              onChange={(e) =>
                setForm({ ...form, isApprovedPublic: e.target.checked })
              }
              className="h-4 w-4 accent-sky-400"
            />
            Approved for public download (phone redacted)
          </label>
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-amber-highlight/35 bg-amber-highlight/10 px-3.5 py-2.5 text-xs text-amber-highlight">
            {error}
          </p>
        )}
        {savedMsg && (
          <p role="status" className="flex items-center gap-2 rounded-xl border border-sky-accent/35 bg-sky-accent/10 px-3.5 py-2.5 text-xs text-sky-accent">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {savedMsg}
          </p>
        )}

        <Button type="submit" variant="primary" disabled={saving}>
          <Save className="h-4 w-4" aria-hidden="true" />
          {saving ? "Saving..." : "Save Resume Settings"}
        </Button>
      </form>
    </Card>
  );
}
