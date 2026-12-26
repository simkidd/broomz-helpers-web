"use client";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MoveHorizontal,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button, Photo } from "@/components/ui";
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
    <div className="relative h-full w-full select-none overflow-hidden bg-black/40">
      <Photo
        src={afterUrl}
        alt={`After: ${title}`}
        fit="contain"
        className="h-full w-full border-0"
        sizes="100vw"
      />
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <Photo
          src={beforeUrl}
          alt={`Before: ${title}`}
          fit="contain"
          className="h-full w-full border-0"
          sizes="100vw"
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
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const selected =
    selectedIndex !== null ? (items[selectedIndex] ?? null) : null;

  useEffect(() => {
    if (selectedIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedIndex(null);
      else if (e.key === "ArrowRight")
        setSelectedIndex((idx) =>
          idx === null ? null : (idx + 1) % items.length,
        );
      else if (e.key === "ArrowLeft")
        setSelectedIndex((idx) =>
          idx === null ? null : (idx - 1 + items.length) % items.length,
        );
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedIndex, items.length]);

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((job, idx) => (
          <button
            key={job.id}
            type="button"
            onClick={() => setSelectedIndex(idx)}
            aria-label={job.title}
            className="group relative aspect-[4/3] w-full overflow-hidden border-2 border-line bg-paper text-left brutal-shadow-sm transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <Photo
              src={job.imageUrl}
              alt={job.title}
              fit="cover"
              className="h-full w-full border-0 transition-transform duration-300 group-hover:scale-[1.03]"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
            {job.beforeImageUrl && (
              <span className="absolute right-3 top-3 border border-navy bg-gold px-2.5 py-0.5 text-[11px] font-black uppercase text-navy">
                Before / After
              </span>
            )}
            <div className="absolute inset-x-0 bottom-0 translate-y-2 border-t-2 border-navy bg-navy/90 px-4 py-3 text-white opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
              <p className="truncate text-sm font-bold text-white">
                {job.title}
              </p>
              {(job.category?.name || job.serviceName || job.location) && (
                <p className="mt-0.5 truncate text-xs text-gold">
                  {[job.category?.name ?? job.serviceName, job.location]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>

      {selected &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            className="fixed inset-0 z-50 flex flex-col bg-[#061124]/95 text-white"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedIndex(null);
            }}
          >
            <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/15 px-4 py-3 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <span className="border border-gold bg-gold/15 px-2 py-0.5 font-mono text-xs font-bold text-gold">
                  {(selectedIndex ?? 0) + 1} / {items.length}
                </span>
                <p className="truncate text-sm font-bold text-white">
                  {selected.title}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setSelectedIndex(null)}
                className="inline-flex items-center gap-1.5 border border-white/25 px-3 py-1.5 text-xs font-bold text-white hover:border-gold hover:text-gold"
              >
                <X className="size-4" aria-hidden />
                Close
              </button>
            </header>

            <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 py-4 sm:px-16">
              {items.length > 1 && (
                <button
                  type="button"
                  aria-label="Previous job photo"
                  onClick={() =>
                    setSelectedIndex(
                      ((selectedIndex ?? 0) - 1 + items.length) % items.length,
                    )
                  }
                  className="absolute left-3 top-1/2 z-10 -translate-y-1/2 border-2 border-white/30 bg-navy/80 p-2.5 text-white hover:border-gold hover:text-gold sm:left-5"
                >
                  <ChevronLeft className="size-5" aria-hidden />
                </button>
              )}

              <div className="relative h-full w-full max-w-5xl">
                {selected.beforeImageUrl ? (
                  <BeforeAfterSlider
                    key={selected.id}
                    beforeUrl={selected.beforeImageUrl}
                    afterUrl={selected.imageUrl}
                    title={selected.title}
                  />
                ) : (
                  <Photo
                    src={selected.imageUrl}
                    alt={selected.title}
                    fit="contain"
                    className="h-full w-full border-0"
                    sizes="100vw"
                  />
                )}
              </div>

              {items.length > 1 && (
                <button
                  type="button"
                  aria-label="Next job photo"
                  onClick={() =>
                    setSelectedIndex(((selectedIndex ?? 0) + 1) % items.length)
                  }
                  className="absolute right-3 top-1/2 z-10 -translate-y-1/2 border-2 border-white/30 bg-navy/80 p-2.5 text-white hover:border-gold hover:text-gold sm:right-5"
                >
                  <ChevronRight className="size-5" aria-hidden />
                </button>
              )}
            </div>

            <footer className="shrink-0 border-t border-white/15 bg-navy/90 px-4 py-3 sm:px-6">
              <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-white/75">
                    {(selected.category?.name || selected.serviceName) && (
                      <span className="border border-gold bg-gold px-2 py-0.5 font-bold text-navy">
                        {selected.category?.name ?? selected.serviceName}
                      </span>
                    )}
                    {selected.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5 text-gold" aria-hidden />
                        {selected.location}
                      </span>
                    )}
                    {selected.completedAt && (
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="size-3.5 text-gold" aria-hidden />
                        {fmtDate(selected.completedAt)}
                      </span>
                    )}
                    {selected.beforeImageUrl && (
                      <span className="text-gold">
                        Drag slider to compare Before &amp; After
                      </span>
                    )}
                  </div>
                  {selected.summary && (
                    <p className="line-clamp-2 text-xs text-white/80">
                      {selected.summary}
                    </p>
                  )}
                </div>
                <Button href="/booking" variant="gold" size="sm">
                  Book a similar job
                </Button>
              </div>
            </footer>
          </div>,
          document.body,
        )}
    </>
  );
}
