"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Save } from "lucide-react";
import { adminRequest } from "@/components/admin/admin-api";
import type { AdminProfileRecord } from "@/components/admin/admin-types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface ProfilePanelProps {
  csrfToken: string;
  onUnauthorized: () => void;
}

export function ProfilePanel({ csrfToken, onUnauthorized }: ProfilePanelProps) {
  const [form, setForm] = useState<Omit<AdminProfileRecord, "id"> | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    adminRequest<AdminProfileRecord | null>("/api/admin/profile").then((res) => {
      if (!active) return;
      setLoading(false);
      if (!res.ok) {
        if (res.status === 401) onUnauthorized();
        else setError(res.error.message);
        return;
      }
      if (res.data) {
        setForm({
          name: res.data.name,
          headline: res.data.headline,
          tagline: res.data.tagline,
          location: res.data.location,
          email: res.data.email,
          bio: res.data.bio,
          status: res.data.status,
        });
      } else {
        setForm({
          name: "",
          headline: "",
          tagline: "",
          location: "",
          email: "",
          bio: "",
          status: "published",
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

    const res = await adminRequest<AdminProfileRecord>("/api/admin/profile", {
      method: "PATCH",
      body: form,
      csrfToken,
    });
    setSaving(false);

    if (!res.ok) {
      if (res.status === 401) onUnauthorized();
      else setError(res.error.message);
      return;
    }
    setSavedMsg("Profile saved to MongoDB. Changes are live on the public site.");
  };

  if (loading || !form) {
    return (
      <Card>
        <p className="text-sm text-silver">Loading profile...</p>
      </Card>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-soft-white/15 bg-navy/80 px-3.5 py-2 text-sm text-soft-white focus:border-sky-accent/70 focus:outline-none";

  return (
    <Card className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-soft-white">Profile</h2>
        <p className="text-xs text-silver/80">
          Singleton public identity shown on Home, About, Footer, and Contact.
        </p>
      </div>

      <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs font-medium text-soft-white">
            <span>Public Name</span>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </label>
          <label className="space-y-1.5 text-xs font-medium text-soft-white">
            <span>Location</span>
            <input
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className={inputClass}
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs font-medium text-soft-white">
            <span>Public Email</span>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
            />
          </label>
          <label className="space-y-1.5 text-xs font-medium text-soft-white">
            <span>Publication Status</span>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value === "draft" ? "draft" : "published",
                })
              }
              className={inputClass}
            >
              <option value="published">Published</option>
              <option value="draft">Draft (hidden publicly)</option>
            </select>
          </label>
        </div>

        <label className="block space-y-1.5 text-xs font-medium text-soft-white">
          <span>Role / Headline</span>
          <input
            type="text"
            required
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            className={inputClass}
          />
        </label>

        <label className="block space-y-1.5 text-xs font-medium text-soft-white">
          <span>Tagline</span>
          <input
            type="text"
            required
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className={inputClass}
          />
        </label>

        <label className="block space-y-1.5 text-xs font-medium text-soft-white">
          <span>About Bio</span>
          <textarea
            rows={4}
            required
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className={inputClass}
          />
        </label>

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
          {saving ? "Saving..." : "Save Profile"}
        </Button>
      </form>
    </Card>
  );
}
