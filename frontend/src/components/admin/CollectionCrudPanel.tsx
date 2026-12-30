"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { adminRequest } from "@/components/admin/admin-api";
import type { GenericAdminRecord } from "@/components/admin/admin-types";
import type { CollectionConfig } from "@/components/admin/collection-configs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";

interface CollectionCrudPanelProps {
  config: CollectionConfig;
  csrfToken: string;
  onUnauthorized: () => void;
  onChanged?: () => void;
}

function buildPayload(
  config: CollectionConfig,
  draft: Record<string, unknown>,
): { ok: true; payload: Record<string, unknown> } | { ok: false; message: string } {
  const payload: Record<string, unknown> = {};

  for (const field of config.fields) {
    const raw = draft[field.key];
    if (field.kind === "number") {
      payload[field.key] = Number(raw ?? 0);
    } else if (field.kind === "boolean") {
      payload[field.key] = Boolean(raw);
    } else if (field.kind === "lines") {
      const text = Array.isArray(raw) ? raw.join("\n") : String(raw ?? "");
      payload[field.key] = text
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
    } else if (field.kind === "json") {
      const text = typeof raw === "string" ? raw.trim() : JSON.stringify(raw ?? []);
      try {
        payload[field.key] = text ? JSON.parse(text) : [];
      } catch {
        return { ok: false, message: `Invalid JSON in "${field.label}".` };
      }
    } else {
      const str = typeof raw === "string" ? raw : "";
      payload[field.key] = str;
    }
  }

  return { ok: true, payload };
}

function toEditorState(
  config: CollectionConfig,
  record: Record<string, unknown>,
): Record<string, unknown> {
  const next: Record<string, unknown> = {};
  for (const field of config.fields) {
    const val = record[field.key];
    if (field.kind === "lines") {
      next[field.key] = Array.isArray(val) ? val.join("\n") : "";
    } else if (field.kind === "json") {
      next[field.key] = JSON.stringify(val ?? [], null, 2);
    } else if (field.kind === "boolean") {
      next[field.key] = Boolean(val);
    } else if (field.kind === "number") {
      next[field.key] = typeof val === "number" ? val : 0;
    } else {
      next[field.key] = val ?? "";
    }
  }
  return next;
}

export function CollectionCrudPanel({
  config,
  csrfToken,
  onUnauthorized,
  onChanged,
}: CollectionCrudPanelProps) {
  const [items, setItems] = useState<GenericAdminRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<GenericAdminRecord | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (statusFilter !== "all") params.set("status", statusFilter);
    const qs = params.toString();

    const res = await adminRequest<GenericAdminRecord[]>(
      `${config.endpoint}${qs ? `?${qs}` : ""}`,
    );
    setLoading(false);

    if (!res.ok) {
      if (res.status === 401) onUnauthorized();
      else setError(res.error.message);
      return;
    }
    setItems(res.data);
  }, [config.endpoint, search, statusFilter, onUnauthorized]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 100);
    return () => window.clearTimeout(timer);
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setDraft(
      toEditorState(config, {
        ...config.defaults,
        order: items.length,
      }),
    );
    setError(null);
    setEditorOpen(true);
  };

  const openEdit = (item: GenericAdminRecord) => {
    setEditingId(item.id);
    setDraft(toEditorState(config, item));
    setError(null);
    setEditorOpen(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const built = buildPayload(config, draft);
    if (!built.ok) {
      setError(built.message);
      return;
    }

    setSaving(true);
    const res = await adminRequest<GenericAdminRecord>(
      editingId ? `${config.endpoint}/${editingId}` : config.endpoint,
      {
        method: editingId ? "PATCH" : "POST",
        body: built.payload,
        csrfToken,
      },
    );
    setSaving(false);

    if (!res.ok) {
      if (res.status === 401) onUnauthorized();
      else setError(res.error.message);
      return;
    }

    setEditorOpen(false);
    setNotice(editingId ? "Record updated." : "Record created.");
    onChanged?.();
    await load();
  };

  const toggleStatus = async (item: GenericAdminRecord) => {
    const nextStatus = item.status === "published" ? "draft" : "published";
    const built = buildPayload(config, {
      ...toEditorState(config, item),
      status: nextStatus,
    });
    if (!built.ok) return;

    const res = await adminRequest<GenericAdminRecord>(
      `${config.endpoint}/${item.id}`,
      { method: "PATCH", body: built.payload, csrfToken },
    );
    if (!res.ok) {
      if (res.status === 401) onUnauthorized();
      else setError(res.error.message);
      return;
    }
    setNotice(`Status set to ${nextStatus}.`);
    onChanged?.();
    await load();
  };

  const bumpOrder = async (item: GenericAdminRecord, delta: number) => {
    const nextOrder = Math.max(0, (typeof item.order === "number" ? item.order : 0) + delta);
    const built = buildPayload(config, {
      ...toEditorState(config, item),
      order: nextOrder,
    });
    if (!built.ok) return;

    const res = await adminRequest<GenericAdminRecord>(
      `${config.endpoint}/${item.id}`,
      { method: "PATCH", body: built.payload, csrfToken },
    );
    if (!res.ok) {
      if (res.status === 401) onUnauthorized();
      else setError(res.error.message);
      return;
    }
    await load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await adminRequest<{ deleted: boolean }>(
      `${config.endpoint}/${deleteTarget.id}`,
      { method: "DELETE", csrfToken },
    );
    if (!res.ok) {
      if (res.status === 401) onUnauthorized();
      else setError(res.error.message);
      return;
    }
    setDeleteTarget(null);
    setNotice("Record deleted.");
    onChanged?.();
    await load();
  };

  const inputClass =
    "w-full rounded-xl border border-soft-white/15 bg-navy/80 px-3 py-2 text-xs text-soft-white focus:border-sky-accent/70 focus:outline-none";

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-soft-white">
            {config.title}
          </h2>
          <p className="text-xs text-silver/80">{config.description}</p>
        </div>
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add New
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-48 flex-1">
          <Search
            className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-silver/50"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${config.title.toLowerCase()}...`}
            aria-label={`Search ${config.title}`}
            className={`${inputClass} pl-8`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(
              e.target.value === "published" || e.target.value === "draft"
                ? e.target.value
                : "all",
            )
          }
          aria-label="Filter by status"
          className={`${inputClass} w-auto`}
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {notice && (
        <p role="status" className="flex items-center gap-2 rounded-xl border border-sky-accent/35 bg-sky-accent/10 px-3 py-2 text-xs text-sky-accent">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {notice}
        </p>
      )}
      {error && !editorOpen && (
        <p role="alert" className="rounded-xl border border-amber-highlight/35 bg-amber-highlight/10 px-3 py-2 text-xs text-amber-highlight">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-6 text-center text-xs text-silver">Loading {config.title.toLowerCase()}...</p>
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-soft-white/15 py-8 text-center text-xs text-silver/75">
          No matching records in MongoDB.
        </p>
      ) : (
        <div className="divide-y divide-soft-white/10 rounded-xl border border-soft-white/10 bg-navy/45">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-medium text-soft-white">
                    {String(item[config.primaryField] ?? item.id)}
                  </p>
                  <Badge variant={item.status === "published" ? "sky" : "amber"}>
                    {item.status === "published" ? "Published" : "Draft"}
                  </Badge>
                </div>
                <p className="truncate text-xs text-silver/75">
                  {String(item[config.secondaryField] ?? "")} &middot; order:{" "}
                  {typeof item.order === "number" ? item.order : 0}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void bumpOrder(item, -1)}
                  aria-label="Move up"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-soft-white/10 text-silver hover:border-sky-accent/50 hover:text-soft-white"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => void bumpOrder(item, 1)}
                  aria-label="Move down"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-soft-white/10 text-silver hover:border-sky-accent/50 hover:text-soft-white"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => void toggleStatus(item)}
                  aria-label={item.status === "published" ? "Set draft" : "Publish"}
                  title={item.status === "published" ? "Unpublish" : "Publish"}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-soft-white/10 text-silver hover:border-sky-accent/50 hover:text-soft-white"
                >
                  {item.status === "published" ? (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  aria-label="Edit record"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-soft-white/10 text-silver hover:border-sky-accent/50 hover:text-soft-white"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  aria-label="Delete record"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-soft-white/10 text-silver hover:border-amber-highlight/60 hover:text-amber-highlight"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingId ? `Edit ${config.title}` : `New ${config.title} Entry`}
        description="Validated server-side with Zod before saving to MongoDB."
        maxWidth="2xl"
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
          {config.fields.map((field) => (
            <div key={field.key} className="space-y-1">
              {field.kind === "boolean" ? (
                <label className="flex items-center gap-2 rounded-xl border border-soft-white/10 bg-navy/60 px-3 py-2 text-xs text-silver">
                  <input
                    type="checkbox"
                    checked={Boolean(draft[field.key])}
                    onChange={(e) =>
                      setDraft({ ...draft, [field.key]: e.target.checked })
                    }
                    className="h-4 w-4 accent-sky-400"
                  />
                  {field.label}
                </label>
              ) : (
                <label className="block space-y-1 text-xs font-medium text-soft-white">
                  <span>{field.label}</span>
                  {field.kind === "textarea" || field.kind === "lines" || field.kind === "json" ? (
                    <textarea
                      rows={field.kind === "json" ? 5 : 3}
                      required={field.required}
                      value={String(draft[field.key] ?? "")}
                      onChange={(e) =>
                        setDraft({ ...draft, [field.key]: e.target.value })
                      }
                      placeholder={field.placeholder}
                      className={`${inputClass} ${field.kind === "json" ? "font-mono text-[11px]" : ""}`}
                    />
                  ) : field.kind === "select" ? (
                    <select
                      value={String(draft[field.key] ?? "")}
                      onChange={(e) =>
                        setDraft({ ...draft, [field.key]: e.target.value })
                      }
                      className={inputClass}
                    >
                      {field.options?.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.kind === "number" ? "number" : "text"}
                      required={field.required}
                      value={String(draft[field.key] ?? "")}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          [field.key]:
                            field.kind === "number" ? Number(e.target.value) : e.target.value,
                        })
                      }
                      placeholder={field.placeholder}
                      className={inputClass}
                    />
                  )}
                  {field.hint && (
                    <span className="block text-[11px] font-normal text-silver/65">
                      {field.hint}
                    </span>
                  )}
                </label>
              )}
            </div>
          ))}

          {error && (
            <p role="alert" className="rounded-xl border border-amber-highlight/35 bg-amber-highlight/10 px-3 py-2 text-xs text-amber-highlight">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-soft-white/10 pt-3">
            <Button variant="outline" size="sm" onClick={() => setEditorOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Save Changes" : "Create Entry"}
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Deletion"
        description="This permanently removes the document from MongoDB."
        maxWidth="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-silver">
            Delete{" "}
            <strong className="text-soft-white">
              {String(deleteTarget?.[config.primaryField] ?? "this record")}
            </strong>
            ? This cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void confirmDelete()}
              className="border-amber-highlight/40 text-amber-highlight hover:border-amber-highlight"
            >
              Delete Permanently
            </Button>
          </div>
        </div>
      </Dialog>
    </Card>
  );
}
