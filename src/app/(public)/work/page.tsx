import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { Button, EmptyState, Photo } from "@/components/ui";
import { serverGetOrNull } from "@/lib/api/server";
import type { Category, PortfolioItem } from "@/lib/api/types";
import { fmtDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Our Work",
  description:
    "Completed cleaning, fumigation, moving, and facility jobs by Broomz Helpers across Nigeria.",
};

export default async function WorkPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const qs = category ? `?category=${encodeURIComponent(category)}` : "";
  const [items, categories] = await Promise.all([
    serverGetOrNull<PortfolioItem[]>(`/portfolio${qs}`),
    serverGetOrNull<Category[]>("/service-categories"),
  ]);

  const list = items ?? [];
  const cats = categories ?? [];

  return (
    <>
      <section className="border-b-2 border-line bg-navy text-white">
        <div className="container-x grid gap-8 py-12 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-8">
            <p className="inline-block border-2 border-gold bg-navy px-3 py-1 text-xs font-black uppercase tracking-wider text-gold">
              Completed jobs
            </p>
            <h1 className="mt-4 text-5xl leading-[0.9] !text-white sm:text-7xl">
              Our work in the field.
            </h1>
          </div>
          <div className="flex flex-col justify-end gap-4 lg:col-span-4">
            <p className="text-base text-white/80">
              Real spaces cleaned, fumigated, moved, and restored by our team.
            </p>
            <Button href="/booking" variant="gold">
              Book a similar job <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </section>

      <div className="container-x py-10 lg:py-14">
        {cats.length > 0 && (
          <nav aria-label="Filter by category" className="mb-8 flex flex-wrap gap-2">
            <Link
              href="/work"
              className={`border-2 border-navy px-3.5 py-1.5 text-xs font-bold ${
                !category
                  ? "bg-gold text-navy brutal-shadow-sm"
                  : "bg-white text-navy hover:bg-paper"
              }`}
            >
              All jobs
            </Link>
            {cats.map((c) => (
              <Link
                key={c.id}
                href={`/work?category=${encodeURIComponent(c.slug)}`}
                className={`border-2 border-navy px-3.5 py-1.5 text-xs font-bold ${
                  category === c.slug
                    ? "bg-gold text-navy brutal-shadow-sm"
                    : "bg-white text-navy hover:bg-paper"
                }`}
              >
                {c.name}
              </Link>
            ))}
          </nav>
        )}

        {list.length === 0 ? (
          <EmptyState
            title="No job photos published yet"
            message={
              category
                ? "Try viewing all categories or book a service with our team."
                : "We’re adding photos of our recent jobs. In the meantime, book a service or request a quote."
            }
            action={
              <Button href="/booking" variant="gold">
                Book a service
              </Button>
            }
          />
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {list.map((job) => (
              <article
                key={job.id}
                className="flex flex-col border-2 border-line bg-white brutal-shadow-sm"
              >
                {job.beforeImageUrl ? (
                  <div className="grid grid-cols-2 border-b-2 border-line">
                    <div className="relative border-r-2 border-line">
                      <Photo
                        src={job.beforeImageUrl}
                        alt={`Before: ${job.title}`}
                        className="aspect-[4/3] w-full border-0"
                        sizes="(max-width: 768px) 50vw, 18vw"
                      />
                      <span className="absolute left-2 top-2 border border-navy bg-white px-2 py-0.5 text-[10px] font-black uppercase text-navy">
                        Before
                      </span>
                    </div>
                    <div className="relative">
                      <Photo
                        src={job.imageUrl}
                        alt={`After: ${job.title}`}
                        className="aspect-[4/3] w-full border-0"
                        sizes="(max-width: 768px) 50vw, 18vw"
                      />
                      <span className="absolute left-2 top-2 border border-navy bg-gold px-2 py-0.5 text-[10px] font-black uppercase text-navy">
                        After
                      </span>
                    </div>
                  </div>
                ) : (
                  <Photo
                    src={job.imageUrl}
                    alt={job.title}
                    className="aspect-[4/3] w-full border-b-2 border-line"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                )}

                <div className="flex flex-1 flex-col p-5">
                  {(job.category?.name || job.serviceName) && (
                    <span className="w-fit border border-navy bg-paper px-2.5 py-0.5 text-[11px] font-bold text-navy">
                      {job.category?.name ?? job.serviceName}
                    </span>
                  )}
                  <h2 className="mt-3 text-xl leading-snug">{job.title}</h2>
                  {job.summary && (
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                      {job.summary}
                    </p>
                  )}
                  {(job.location || job.completedAt) && (
                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-line/20 pt-3 text-xs text-muted">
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
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
