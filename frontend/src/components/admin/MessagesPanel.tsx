"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, CheckCircle2, MailOpen, Trash2 } from "lucide-react";
import { adminRequest } from "@/components/admin/admin-api";
import type { AdminMessageRecord } from "@/components/admin/admin-types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";

interface MessagesPanelProps {
  csrfToken: string;
  onUnauthorized: () => void;
  onChanged?: () => void;
}

export function MessagesPanel({
  csrfToken,
  onUnauthorized,
  onChanged,
}: MessagesPanelProps) {
  const [items, setItems] = useState<AdminMessageRecord[]>([]);
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminMessageRecord | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const qs = filter === "all" ? "" : `?status=${filter}`;
    const res = await adminRequest<AdminMessageRecord[]>(`/api/admin/messages${qs}`);
    setLoading(false);

    if (!res.ok) {
      if (res.status === 401) onUnauthorized();
      else setError(res.error.message);
      return;
    }
    setItems(res.data);
  }, [filter, onUnauthorized]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 20);
    return () => window.clearTimeout(timer);
  }, [load]);

  const toggleRead = async (msg: AdminMessageRecord) => {
    const res = await adminRequest<AdminMessageRecord>(`/api/admin/messages/${msg.id}`, {
      method: "PATCH",
      body: { isRead: !msg.isRead },
      csrfToken,
    });
    if (!res.ok) {
      if (res.status === 401) onUnauthorized();
      else setError(res.error.message);
      return;
    }
    setNotice(!msg.isRead ? "Marked as read." : "Marked as unread.");
    onChanged?.();
    await load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await adminRequest<{ deleted: boolean }>(
      `/api/admin/messages/${deleteTarget.id}`,
      { method: "DELETE", csrfToken },
    );
    if (!res.ok) {
      if (res.status === 401) onUnauthorized();
      else setError(res.error.message);
      return;
    }
    setDeleteTarget(null);
    setNotice("Message deleted.");
    onChanged?.();
    await load();
  };

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-soft-white">
            Visitor Messages
          </h2>
          <p className="text-xs text-silver/80">
            Private inbox submitted from the public Contact page. Never exposed publicly.
          </p>
        </div>
        <select
          value={filter}
          onChange={(e) =>
            setFilter(
              e.target.value === "unread" || e.target.value === "read"
                ? e.target.value
                : "all",
            )
          }
          aria-label="Filter messages"
          className="rounded-xl border border-soft-white/15 bg-navy/80 px-3 py-1.5 text-xs text-soft-white"
        >
          <option value="all">All messages</option>
          <option value="unread">Unread only</option>
          <option value="read">Read only</option>
        </select>
      </div>

      {notice && (
        <p role="status" className="flex items-center gap-2 rounded-xl border border-sky-accent/35 bg-sky-accent/10 px-3 py-2 text-xs text-sky-accent">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-xl border border-amber-highlight/35 bg-amber-highlight/10 px-3 py-2 text-xs text-amber-highlight">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-6 text-center text-xs text-silver">Loading messages...</p>
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-soft-white/15 py-10 text-center text-xs text-silver/75">
          No messages found.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((msg) => (
            <div
              key={msg.id}
              className="space-y-2.5 rounded-xl border border-soft-white/10 bg-navy/60 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-soft-white">{msg.subject}</p>
                    <Badge variant={msg.isRead ? "muted" : "sky"}>
                      {msg.isRead ? "Read" : "Unread"}
                    </Badge>
                  </div>
                  <p className="text-xs text-silver/75">
                    {msg.name} &lt;{msg.email}&gt;
                    {msg.createdAt
                      ? ` · ${new Date(msg.createdAt).toLocaleString()}`
                      : ""}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void toggleRead(msg)}
                    aria-label={msg.isRead ? "Mark unread" : "Mark read"}
                    title={msg.isRead ? "Mark unread" : "Mark read"}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-soft-white/10 px-2.5 text-[11px] text-silver hover:border-sky-accent/50 hover:text-soft-white cursor-pointer"
                  >
                    {msg.isRead ? (
                      <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {msg.isRead ? "Unread" : "Read"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(msg)}
                    aria-label="Delete message"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-soft-white/10 text-silver hover:border-amber-highlight/60 hover:text-amber-highlight"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <p className="whitespace-pre-line text-xs leading-relaxed text-silver">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Delete Message"
        description="Permanently removes this message from MongoDB."
        maxWidth="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-silver">
            Delete message <strong className="text-soft-white">{deleteTarget?.subject}</strong>?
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
              Delete
            </Button>
          </div>
        </div>
      </Dialog>
    </Card>
  );
}
