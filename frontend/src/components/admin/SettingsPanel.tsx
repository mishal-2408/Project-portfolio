"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Plus, Save, Trash2 } from "lucide-react";
import { adminRequest } from "@/components/admin/admin-api";
import type {
  AdminSettingsRecord,
  AdminSocialLink,
} from "@/components/admin/admin-types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface SettingsPanelProps {
  csrfToken: string;
  onUnauthorized: () => void;
}

export function SettingsPanel({ csrfToken, onUnauthorized }: SettingsPanelProps) {
  const [form, setForm] = useState<Omit<AdminSettingsRecord, "id"> | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    adminRequest<AdminSettingsRecord | null>("/api/admin/settings").then((res) => {
      if (!active) return;
      setLoading(false);
      if (!res.ok) {
        if (res.status === 401) onUnauthorized();
        else setError(res.error.message);
        return;
      }
      if (res.data) {
        setForm({
          siteTitle: res.data.siteTitle,
          siteDescription: res.data.siteDescription,
          status: res.data.status,
          socialLinks: res.data.socialLinks,
        });
      } else {
        setForm({
          siteTitle: "",
          siteDescription: "",
          status: "published",
          socialLinks: [],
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

    const res = await adminRequest<AdminSettingsRecord>("/api/admin/settings", {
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
    setSavedMsg("Site settings & social links saved.");
  };

  const updateSocial = (idx: number, patch: Partial<AdminSocialLink>) => {
    if (!form) return;
    const next = form.socialLinks.map((item, i) =>
      i === idx ? { ...item, ...patch } : item,
    );
    setForm({ ...form, socialLinks: next });
  };

  const addSocial = () => {
    if (!form) return;
    setForm({
      ...form,
      socialLinks: [
        ...form.socialLinks,
        {
          id: `link-${form.socialLinks.length + 1}`,
          label: "GitHub",
          href: "https://github.com/",
          icon: "github",
          handle: "",
          order: form.socialLinks.length,
          status: "draft",
        },
      ],
    });
  };

  const removeSocial = (idx: number) => {
    if (!form) return;
    setForm({
      ...form,
      socialLinks: form.socialLinks.filter((_, i) => i !== idx),
    });
  };

  if (loading || !form) {
    return (
      <Card>
        <p className="text-sm text-silver">Loading settings...</p>
      </Card>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-soft-white/15 bg-navy/80 px-3 py-2 text-xs text-soft-white focus:border-sky-accent/70 focus:outline-none";

  return (
    <Card className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-soft-white">
          Social Links &amp; Site Settings
        </h2>
        <p className="text-xs text-silver/80">
          Manage public social profiles and site metadata stored in `settings`.
        </p>
      </div>

      <form onSubmit={(e) => void handleSave(e)} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs font-medium text-soft-white">
            <span>Site Title</span>
            <input
              type="text"
              required
              value={form.siteTitle}
              onChange={(e) => setForm({ ...form, siteTitle: e.target.value })}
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
              <option value="draft">Draft</option>
            </select>
          </label>
        </div>

        <label className="block space-y-1.5 text-xs font-medium text-soft-white">
          <span>Site Description</span>
          <textarea
            rows={2}
            required
            value={form.siteDescription}
            onChange={(e) =>
              setForm({ ...form, siteDescription: e.target.value })
            }
            className={inputClass}
          />
        </label>

        <div className="space-y-3 border-t border-soft-white/10 pt-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-soft-white">
              Social Links
            </h3>
            <Button variant="outline" size="sm" onClick={addSocial}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Link
            </Button>
          </div>

          {form.socialLinks.map((link, idx) => (
            <div
              key={`${link.id}-${idx}`}
              className="grid gap-2.5 rounded-xl border border-soft-white/10 bg-navy/60 p-3.5 sm:grid-cols-12"
            >
              <input
                aria-label="Social link label"
                value={link.label}
                onChange={(e) => updateSocial(idx, { label: e.target.value })}
                placeholder="Label"
                className={`${inputClass} sm:col-span-2`}
              />
              <input
                aria-label="Social link URL"
                type="url"
                value={link.href}
                onChange={(e) => updateSocial(idx, { href: e.target.value })}
                placeholder="https://..."
                className={`${inputClass} sm:col-span-4`}
              />
              <input
                aria-label="Social handle"
                value={link.handle}
                onChange={(e) => updateSocial(idx, { handle: e.target.value })}
                placeholder="handle"
                className={`${inputClass} sm:col-span-2`}
              />
              <select
                aria-label="Social icon"
                value={link.icon}
                onChange={(e) =>
                  updateSocial(idx, {
                    icon: e.target.value === "linkedin" ? "linkedin" : "github",
                  })
                }
                className={`${inputClass} sm:col-span-2`}
              >
                <option value="github">GitHub</option>
                <option value="linkedin">LinkedIn</option>
              </select>
              <div className="flex items-center justify-end gap-1.5 sm:col-span-2">
                <select
                  aria-label="Social status"
                  value={link.status}
                  onChange={(e) =>
                    updateSocial(idx, {
                      status: e.target.value === "draft" ? "draft" : "published",
                    })
                  }
                  className={inputClass}
                >
                  <option value="published">Pub</option>
                  <option value="draft">Draft</option>
                </select>
                <button
                  type="button"
                  onClick={() => removeSocial(idx)}
                  aria-label="Remove social link"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-soft-white/10 text-silver hover:border-amber-highlight/50 hover:text-amber-highlight"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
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
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </form>
    </Card>
  );
}
