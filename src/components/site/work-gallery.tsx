"use client";

import { CalendarDays, MapPin, MoveHorizontal } from "lucide-react";
import { useState } from "react";
import { Button, Dialog, Photo } from "@/components/ui";
import type { PortfolioItem } from "@/lib/api/types";
import { fmtDate } from "@/lib/format";

function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  title,
}: {
  beforeUrl: string;
  afterUrl: string;
  title: string;
}) {
  const [position, setPosition] = useState(50);

  return (
    <div className="relative aspect-[4/3] w-full select-none overflow-hidden border-2 border-navy bg-paper">
      <Photo
        src={afterUrl}
        alt={`After: ${title}`}
        className="h-full w-full border-0"
        sizes="(max-width: 768px) 100vw, 720px"
      />
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <Photo
          src={beforeUrl}
          alt={`Before: ${title}`}
          className="h-full w-full border-0"
          sizes="(max-width: 768px) 100vw, 720px"
        />
      </div>

      <span className="pointer-events-none absolute left-3 top-3 border border-navy bg-white px-2.5 py-0.5 text-[11px] font-black uppercase text-navy">
        Before
      </span>
      <span className="pointer-events-none absolute right-3 top-3 border border-navy bg-gold px-2.5 py-0.5 text-[11px] font-black uppercase text-navy">
        After
      </span>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-gold shadow-[0_0_0_1px_#071b3b]"
        style={{ left: `${position}%` }}
      >
        <span className="absolute left-1/2 top-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-navy bg-gold text-navy brutal-shadow-sm">
          <MoveHorizontal className="size-4" />
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={position}
        aria-label={`Compare before and after for ${title}`}
        onChange={(e) => setPosition(Number(e.target.value))}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}

export function WorkGallery({ items }: { items: PortfolioItem[] }) {
  const [selected, setSelected] = useState<PortfolioItem | null>(null);

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((job) => (
          <button
            key={job.id}
            type="button"
            onClick={() => setSelected(job)}
            className="group flex flex-col border-2 border-line bg-white text-left brutal-shadow-sm transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <div className="relative w-full border-b-2 border-line bg-paper">
              <Photo
                src={job.imageUrl}
                alt={job.title}
                className="aspect-[4/3] w-full border-0"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
              {job.beforeImageUrl && (
                <span className="absolute right-3 top-3 border border-navy bg-gold px-2.5 py-0.5 text-[11px] font-black uppercase text-navy">
                  Before / After
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col p-5">
              {(job.category?.name || job.serviceName) && (
                <span className="w-fit border border-navy bg-paper px-2.5 py-0.5 text-[11px] font-bold text-navy">
                  {job.category?.name ?? job.serviceName}
                </span>
              )}
              <h2 className="mt-3 text-xl leading-snug group-hover:text-gold-dark">
                {job.title}
              </h2>
              {(job.location || job.completedAt) && (
                <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-4 text-xs text-muted">
                  {job.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3.5 text-navy" aria-hidden />
                      {job.location}
                    </span>
                  )}
                  {job.completedAt && (
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="size-3.5 text-navy" aria-hidden />
                      {fmtDate(job.completedAt)}
                    </span>
                  )}
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.title ?? "Job showcase"}
        wide
      >
        {selected && (
          <div className="space-y-5">
            {selected.beforeImageUrl ? (
              <div className="space-y-2">
                <BeforeAfterSlider
                  key={selected.id}
                  beforeUrl={selected.beforeImageUrl}
                  afterUrl={selected.imageUrl}
                  title={selected.title}
                />
                <p className="text-center text-xs text-muted">
                  Drag the slider left or right to compare before and after.
                </p>
              </div>
            ) : (
              <Photo
                src={selected.imageUrl}
                alt={selected.title}
                className="aspect-[4/3] w-full border-2 border-navy"
                sizes="(max-width: 768px) 100vw, 720px"
              />
            )}

            <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
              {(selected.category?.name || selected.serviceName) && (
                <span className="border border-navy bg-gold px-2.5 py-0.5 font-bold text-navy">
                  {selected.category?.name ?? selected.serviceName}
                </span>
              )}
              {selected.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5 text-navy" aria-hidden />
                  {selected.location}
                </span>
              )}
              {selected.completedAt && (
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="size-3.5 text-navy" aria-hidden />
                  {fmtDate(selected.completedAt)}
                </span>
              )}
            </div>

            {selected.summary && (
              <p className="whitespace-pre-line text-sm leading-relaxed text-ink">
                {selected.summary}
              </p>
            )}

            <div className="flex justify-end gap-3 border-t border-line pt-4">
              <Button variant="ghost" onClick={() => setSelected(null)}>
                Close
              </Button>
              <Button href="/booking" variant="gold">
                Book a similar job
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}
