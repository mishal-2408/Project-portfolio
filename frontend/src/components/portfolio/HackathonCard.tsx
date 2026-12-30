"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, Maximize2, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyMedia } from "@/components/ui/EmptyMedia";
import type { HackathonItem, HackathonMediaItem } from "@/types/portfolio";

interface HackathonCardProps {
  item: HackathonItem;
}

export function HackathonCard({ item }: HackathonCardProps) {
  const [preview, setPreview] = useState<HackathonMediaItem | null>(null);

  return (
    <Card accent="amber" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium text-silver/80">{item.organizer}</p>
          <h2 className="text-xl font-semibold text-soft-white">{item.event}</h2>
        </div>
        <Badge variant="amber">{item.result}</Badge>
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-silver/80">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-sky-accent" aria-hidden="true" />
          {item.date}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-sky-accent" aria-hidden="true" />
          {item.scaleNote}
        </span>
      </div>

      <p className="text-sm leading-relaxed text-silver">{item.description}</p>

      {item.gallery.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {item.gallery.map((media) => (
            <button
              key={media.id}
              type="button"
              onClick={() => setPreview(media)}
              className="group relative overflow-hidden rounded-xl border border-soft-white/10 text-left focus-visible:outline-2 focus-visible:outline-sky-accent"
            >
              <div className="relative aspect-video w-full">
                <Image
                  src={media.src}
                  alt={media.alt}
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-md bg-navy/80 px-2 py-1 text-[10px] font-medium text-soft-white">
                  <Maximize2 className="h-3 w-3" aria-hidden="true" />
                  Expand
                </span>
              </div>
              <p className="bg-navy/70 px-3 py-2 text-xs text-silver">
                {media.caption}
              </p>
            </button>
          ))}
        </div>
      ) : (
        <EmptyMedia
          kind="image"
          aspect="wide"
          title="Genuine event photos awaiting upload"
          hint="Only real photographs from this event will be uploaded in Phase 5 — never generated or stock imagery."
        />
      )}

      {item.relatedProjectSlug && item.relatedProjectTitle && (
        <div className="mt-auto border-t border-soft-white/10 pt-4">
          <Link
            href={`/projects/${item.relatedProjectSlug}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-accent transition-opacity hover:opacity-85"
          >
            Related project: {item.relatedProjectTitle}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}

      <Dialog
        open={preview !== null}
        onClose={() => setPreview(null)}
        title={preview?.caption ?? item.event}
        description={`${item.event} · ${item.date}`}
        maxWidth="4xl"
      >
        {preview && (
          <div className="space-y-3">
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-soft-white/10 bg-navy">
              <Image
                src={preview.src}
                alt={preview.alt}
                fill
                unoptimized
                className="object-contain"
              />
            </div>
            <p className="text-sm text-silver">{preview.caption}</p>
          </div>
        )}
      </Dialog>
    </Card>
  );
}
