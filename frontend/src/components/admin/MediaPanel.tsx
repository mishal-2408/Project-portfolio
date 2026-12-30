"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Link2,
  Trash2,
  Upload,
} from "lucide-react";
import { adminRequest, adminUpload } from "@/components/admin/admin-api";
import type {
  AdminMediaRecord,
  GenericAdminRecord,
} from "@/components/admin/admin-types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";

interface MediaPanelProps {
  csrfToken: string;
  onUnauthorized: () => void;
  onChanged?: () => void;
}

const CATEGORY_OPTIONS = [
  { value: "profile", label: "Profile Photo (Image)" },
  { value: "project", label: "Project Screenshot (Image)" },
  { value: "hackathon", label: "Hackathon Photo (Image)" },
  { value: "achievement", label: "Achievement Proof (Image)" },
  { value: "certification", label: "Certification (Image / PDF)" },
  { value: "resume", label: "Resume (PDF only)" },
] as const;

const ATTACH_OPTIONS = [
  { value: "", label: "Do not attach yet (library only)" },
  { value: "profile-photo", label: "Profile Photo" },
  { value: "project-thumbnail", label: "Project Thumbnail" },
  { value: "project-screenshot", label: "Project Screenshot Gallery" },
  { value: "hackathon-gallery", label: "Hackathon Photo Gallery" },
  { value: "achievement-media", label: "Achievement Supporting Media" },
  { value: "certification-media", label: "Certification Credential Preview" },
  { value: "resume-pdf", label: "Resume PDF" },
] as const;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MediaPanel({
  csrfToken,
  onUnauthorized,
  onChanged,
}: MediaPanelProps) {
  const [items, setItems] = useState<AdminMediaRecord[]>([]);
  const [projects, setProjects] = useState<GenericAdminRecord[]>([]);
  const [hackathons, setHackathons] = useState<GenericAdminRecord[]>([]);
  const [achievements, setAchievements] = useState<GenericAdminRecord[]>([]);
  const [certifications, setCertifications] = useState<GenericAdminRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState<string>("project");
  const [altText, setAltText] = useState("");
  const [caption, setCaption] = useState("");
  const [visibility, setVisibility] = useState<"private" | "public">("private");
  const [targetType, setTargetType] = useState("");
  const [targetId, setTargetId] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<AdminMediaRecord | null>(null);
  const [attachTarget, setAttachTarget] = useState<AdminMediaRecord | null>(null);
  const [attachType, setAttachType] = useState("project-screenshot");
  const [attachRecordId, setAttachRecordId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const [mediaRes, projRes, hackRes, achRes, certRes] = await Promise.all([
      adminRequest<AdminMediaRecord[]>("/api/admin/media"),
      adminRequest<GenericAdminRecord[]>("/api/admin/projects"),
      adminRequest<GenericAdminRecord[]>("/api/admin/hackathons"),
      adminRequest<GenericAdminRecord[]>("/api/admin/achievements"),
      adminRequest<GenericAdminRecord[]>("/api/admin/certifications"),
    ]);
    setLoading(false);

    if (!mediaRes.ok) {
      if (mediaRes.status === 401) onUnauthorized();
      else setError(mediaRes.error.message);
      return;
    }

    setItems(mediaRes.data);
    if (projRes.ok) setProjects(projRes.data);
    if (hackRes.ok) setHackathons(hackRes.data);
    if (achRes.ok) setAchievements(achRes.data);
    if (certRes.ok) setCertifications(certRes.data);
  }, [onUnauthorized]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 20);
    return () => window.clearTimeout(timer);
  }, [load]);

  const recordsForTarget = (type: string): Array<{ id: string; label: string }> => {
    if (type === "project-thumbnail" || type === "project-screenshot") {
      return projects.map((p) => ({ id: p.id, label: String(p.title ?? p.slug) }));
    }
    if (type === "hackathon-gallery") {
      return hackathons.map((h) => ({ id: h.id, label: String(h.event ?? h.slug) }));
    }
    if (type === "achievement-media") {
      return achievements.map((a) => ({ id: a.id, label: String(a.title ?? a.slug) }));
    }
    if (type === "certification-media") {
      return certifications.map((c) => ({ id: c.id, label: String(c.title ?? c.slug) }));
    }
    return [];
  };

  const needsRecordId = (type: string) =>
    type !== "" && type !== "profile-photo" && type !== "resume-pdf";

  const handleUpload = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!file) {
      setError("Choose a PNG, JPEG, WebP image or PDF file first.");
      return;
    }

    if (needsRecordId(targetType) && !targetId) {
      setError("Select which portfolio record should receive this upload.");
      return;
    }

    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", category);
    fd.append("altText", altText);
    fd.append("caption", caption);
    fd.append("visibility", visibility);
    if (targetType) {
      fd.append("targetType", targetType);
      if (needsRecordId(targetType) && targetId) {
        fd.append("targetId", targetId);
      }
    }

    setUploading(true);
    const res = await adminUpload<AdminMediaRecord>("/api/admin/media", fd, csrfToken);
    setUploading(false);

    if (!res.ok) {
      if (res.status === 401) onUnauthorized();
      else setError(res.error.message);
      return;
    }

    setFile(null);
    setAltText("");
    setCaption("");
    setTargetType("");
    setTargetId("");
    const input = document.getElementById("media-file-input") as HTMLInputElement | null;
    if (input) input.value = "";
    setNotice(`Uploaded "${res.data.originalName}" (${res.data.visibility}).`);
    onChanged?.();
    await load();
  };

  const toggleVisibility = async (item: AdminMediaRecord) => {
    const next = item.visibility === "public" ? "private" : "public";
    const res = await adminRequest<AdminMediaRecord>(`/api/admin/media/${item.id}`, {
      method: "PATCH",
      body: { visibility: next },
      csrfToken,
    });
    if (!res.ok) {
      if (res.status === 401) onUnauthorized();
      else setError(res.error.message);
      return;
    }
    setNotice(`Visibility changed to ${next}.`);
    await load();
  };

  const handleAttach = async () => {
    if (!attachTarget) return;
    if (needsRecordId(attachType) && !attachRecordId) {
      setError("Choose a target record first.");
      return;
    }
    setError(null);
    const res = await adminRequest<{ attached: boolean }>(
      `/api/admin/media/${attachTarget.id}/attach`,
      {
        method: "POST",
        body: {
          targetType: attachType,
          ...(needsRecordId(attachType) ? { targetId: attachRecordId } : {}),
        },
        csrfToken,
      },
    );
    if (!res.ok) {
      if (res.status === 401) onUnauthorized();
      else setError(res.error.message);
      return;
    }
    setAttachTarget(null);
    setNotice("Media attached to portfolio record.");
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await adminRequest<{ deleted: boolean }>(
      `/api/admin/media/${deleteTarget.id}`,
      { method: "DELETE", csrfToken },
    );
    if (!res.ok) {
      if (res.status === 401) onUnauthorized();
      else setError(res.error.message);
      return;
    }
    setDeleteTarget(null);
    setNotice("Media deleted and all references detached.");
    onChanged?.();
    await load();
  };

  const inputClass =
    "w-full rounded-xl border border-soft-white/15 bg-navy/80 px-3 py-2 text-xs text-soft-white focus:border-sky-accent/70 focus:outline-none";

  return (
    <div className="space-y-5">
      <Card className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-soft-white">Upload Media</h2>
          <p className="text-xs text-silver/80">
            Verified PNG, JPEG, WebP images (max 5 MB) and PDFs (max 10 MB). Files
            default to <strong className="text-soft-white">Private</strong> until you
            explicitly toggle them Public. SVG/HTML/executables are rejected by magic-byte inspection.
          </p>
        </div>

        <form onSubmit={(e) => void handleUpload(e)} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-xs font-medium text-soft-white">
              <span>File</span>
              <input
                id="media-file-input"
                type="file"
                accept="image/png,image/jpeg,image/webp,application/pdf"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className={inputClass}
              />
            </label>

            <label className="block space-y-1 text-xs font-medium text-soft-white">
              <span>Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block space-y-1 text-xs font-medium text-soft-white">
              <span>Alt Text (for accessibility)</span>
              <input
                type="text"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Describe the image"
                className={inputClass}
              />
            </label>

            <label className="block space-y-1 text-xs font-medium text-soft-white">
              <span>Caption (optional)</span>
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Shown beneath galleries"
                className={inputClass}
              />
            </label>

            <label className="block space-y-1 text-xs font-medium text-soft-white">
              <span>Initial Visibility</span>
              <select
                value={visibility}
                onChange={(e) =>
                  setVisibility(e.target.value === "public" ? "public" : "private")
                }
                className={inputClass}
              >
                <option value="private">Private (admin only)</option>
                <option value="public">Public (visible on site)</option>
              </select>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-xs font-medium text-soft-white">
              <span>Attach To (optional)</span>
              <select
                value={targetType}
                onChange={(e) => {
                  setTargetType(e.target.value);
                  setTargetId("");
                }}
                className={inputClass}
              >
                {ATTACH_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            {needsRecordId(targetType) && (
              <label className="block space-y-1 text-xs font-medium text-soft-white">
                <span>Target Record</span>
                <select
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select record...</option>
                  {recordsForTarget(targetType).map((rec) => (
                    <option key={rec.id} value={rec.id}>
                      {rec.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-amber-highlight/35 bg-amber-highlight/10 px-3 py-2 text-xs text-amber-highlight">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="flex items-center gap-2 rounded-xl border border-sky-accent/35 bg-sky-accent/10 px-3 py-2 text-xs text-sky-accent">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {notice}
            </p>
          )}

          <Button type="submit" variant="primary" disabled={uploading}>
            <Upload className="h-4 w-4" aria-hidden="true" />
            {uploading ? "Uploading..." : "Upload File"}
          </Button>
        </form>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-lg font-semibold text-soft-white">Media Library</h2>
        {loading ? (
          <p className="py-6 text-center text-xs text-silver">Loading media...</p>
        ) : items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-soft-white/15 py-8 text-center text-xs text-silver/75">
            No media files uploaded yet.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col overflow-hidden rounded-xl border border-soft-white/10 bg-navy/60"
              >
                <div className="relative flex aspect-video items-center justify-center bg-navy">
                  {item.mimeType.startsWith("image/") ? (
                    <Image
                      src={item.url}
                      alt={item.altText || item.originalName}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center gap-1.5 text-sky-accent hover:underline"
                    >
                      <FileText className="h-8 w-8" aria-hidden="true" />
                      <span className="text-xs font-medium">Preview PDF</span>
                    </a>
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-2 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-xs font-medium text-soft-white" title={item.originalName}>
                      {item.originalName}
                    </p>
                    <Badge variant={item.visibility === "public" ? "sky" : "amber"}>
                      {item.visibility}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-silver/75">
                    {item.category} &middot; {formatBytes(item.sizeBytes)}
                  </p>
                  <div className="mt-auto flex items-center justify-end gap-1.5 border-t border-soft-white/10 pt-2.5">
                    <button
                      type="button"
                      onClick={() => void toggleVisibility(item)}
                      aria-label={item.visibility === "public" ? "Make private" : "Make public"}
                      title={item.visibility === "public" ? "Set Private" : "Set Public"}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-soft-white/10 text-silver hover:border-sky-accent/50 hover:text-soft-white"
                    >
                      {item.visibility === "public" ? (
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAttachTarget(item);
                        setAttachRecordId("");
                      }}
                      aria-label="Attach media"
                      title="Attach to record"
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-soft-white/10 text-silver hover:border-sky-accent/50 hover:text-soft-white"
                    >
                      <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      aria-label="Delete media"
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-soft-white/10 text-silver hover:border-amber-highlight/60 hover:text-amber-highlight"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Dialog
        open={attachTarget !== null}
        onClose={() => setAttachTarget(null)}
        title="Attach Media to Record"
        description={attachTarget?.originalName}
        maxWidth="md"
      >
        <div className="space-y-3.5">
          <label className="block space-y-1 text-xs font-medium text-soft-white">
            <span>Target Slot</span>
            <select
              value={attachType}
              onChange={(e) => {
                setAttachType(e.target.value);
                setAttachRecordId("");
              }}
              className={inputClass}
            >
              {ATTACH_OPTIONS.filter((o) => o.value !== "").map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          {needsRecordId(attachType) && (
            <label className="block space-y-1 text-xs font-medium text-soft-white">
              <span>Select Record</span>
              <select
                value={attachRecordId}
                onChange={(e) => setAttachRecordId(e.target.value)}
                className={inputClass}
              >
                <option value="">Choose...</option>
                {recordsForTarget(attachType).map((rec) => (
                  <option key={rec.id} value={rec.id}>
                    {rec.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setAttachTarget(null)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={() => void handleAttach()}>
              Attach
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Delete Media File"
        description="Removes the stored file and detaches references from all portfolio records."
        maxWidth="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-silver">
            Permanently delete <strong className="text-soft-white">{deleteTarget?.originalName}</strong>?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void confirmDelete()}
              className="border-amber-highlight/40 text-amber-highlight"
            >
              Delete File
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
