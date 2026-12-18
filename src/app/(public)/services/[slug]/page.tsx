import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check, Clock } from "lucide-react";
import { Button, ErrorState, Photo } from "@/components/ui";
import { ServiceIcon } from "@/components/site/service-icon";
import { ServerApiError, serverGet } from "@/lib/api/server";
import type { Paginated, PricingModel, Service } from "@/lib/api/types";
import { formatKobo } from "@/lib/format";
import { isLegacyProductOrderService } from "@/lib/service-catalog";

type Props = { params: Promise<{ slug: string }> };

const PRICING_TEXT: Record<PricingModel, string> = {
  FIXED: "Fixed price",
  STARTING_FROM:
    "Starting price — your final quotation is confirmed after we review your request",
  QUOTATION_REQUIRED:
    "Priced by quotation — we review your request and confirm the price before you pay",
  CONSULTATION_REQUIRED:
    "Consultation first — we agree the scope and price with you after a consultation",
};

async function load(
  slug: string,
): Promise<
  { service?: Service; services?: Service[]; category?: string } | "error"
> {
  try {
    return {
      service: await serverGet<Service>(`/services/${encodeURIComponent(slug)}`)
        .then((service) =>
          isLegacyProductOrderService(service) ? undefined : service,
        ),
    };
  } catch (e) {
    if (!(e instanceof ServerApiError) || e.status !== 404) return "error";
  }
  // not a service slug — maybe a category slug (header dropdown links to categories)
  try {
    const list = await serverGet<Paginated<Service>>(
      `/services?category=${encodeURIComponent(slug)}&limit=50`,
    );
    const services = list.data.filter(
      (service) => !isLegacyProductOrderService(service),
    );
    return services.length
      ? { services, category: services[0].category.name }
      : {};
  } catch {
    return "error";
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = await load(slug);
  if (r === "error" || (!r.service && !r.services)) return { title: "Service" };
  if (r.service) {
    const s = r.service;
    return {
      title: s.name,
      description: (s.summary ?? s.description).slice(0, 160),
      openGraph: {
        title: s.name,
        description: (s.summary ?? s.description).slice(0, 160),
        images: s.imageUrl ? [s.imageUrl] : undefined,
      },
    };
  }
  return { title: r.category };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const r = await load(slug);
  if (r === "error")
    return (
      <div className="container-x py-20">
        <ErrorState
          title="We couldn’t load this service"
          message="Please refresh the page or contact us."
        />
      </div>
    );
  if (!r.service && !r.services) notFound();

  if (r.services && !r.service) {
    return (
      <div className="container-x py-14 lg:py-20">
        <p className="eyebrow">Services</p>
        <h1 className="mt-2 text-4xl">{r.category}</h1>
        <ul className="mt-10 grid gap-6 md:grid-cols-2">
          {r.services.map((s) => (
            <li key={s.id} className="border border-line bg-white p-6">
              <h2 className="text-2xl">{s.name}</h2>
              <p className="mt-2 text-muted">{s.summary ?? s.description}</p>
              <Button
                href={`/services/${s.slug}`}
                variant="outline"
                className="mt-4"
              >
                View service
              </Button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const s = r.service!;
  const required = s.bookingFields.filter((f) => f.required);
  const optional = s.bookingFields.filter((f) => !f.required);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    description: s.summary ?? s.description,
    provider: { "@type": "Organization", name: "Broomz Empire Limited" },
    areaServed: "NG",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="bg-navy text-white">
        <div className="container-x grid items-center gap-10 py-12 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6">
            <p className="eyebrow !text-gold">{s.category.name}</p>
            <h1 className="mt-3 !text-white text-4xl sm:text-5xl">{s.name}</h1>
            <p className="mt-5 text-lg leading-relaxed text-white/75">
              {s.summary ?? s.description}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                href={`/booking?service=${s.slug}`}
                variant="gold"
                size="lg"
              >
                Book this service
              </Button>
              <Button
                href={`/contact?category=${s.category.slug}`}
                variant="light"
                size="lg"
              >
                Ask a question
              </Button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <Photo
              src={s.imageUrl}
              alt={s.name}
              className="aspect-[16/10] w-full border border-gold/30"
              icon={
                <ServiceIcon
                  slug={s.slug}
                  kind={s.kind}
                  className="size-20 opacity-50"
                />
              }
            />
          </div>
        </div>
      </section>

      <div className="container-x grid gap-12 py-14 lg:grid-cols-12 lg:py-20">
        <div className="space-y-12 lg:col-span-7">
          <section>
            <h2 className="text-2xl">About this service</h2>
            <div className="mt-4 space-y-4 whitespace-pre-line text-lg leading-relaxed text-muted">
              {s.description}
            </div>
          </section>
          {s.benefits.length > 0 && (
            <section>
              <h2 className="text-2xl">Benefits</h2>
              <ul className="mt-4 space-y-3">
                {s.benefits.map((b) => (
                  <li key={b} className="flex gap-3 text-lg text-muted">
                    <Check
                      className="mt-1 size-5 shrink-0 text-gold-dark"
                      aria-hidden
                    />
                    {b}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {s.bookingFields.length > 0 && (
            <section>
              <h2 className="text-2xl">What we’ll ask you when you book</h2>
              <p className="mt-2 text-muted">
                So we can prepare properly, you’ll be asked for the following.
              </p>
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {required.map((f) => (
                  <li key={f.key} className="flex justify-between gap-4 py-3">
                    <span className="text-navy">{f.label}</span>
                    <span className="text-sm text-muted">Required</span>
                  </li>
                ))}
                {optional.map((f) => (
                  <li key={f.key} className="flex justify-between gap-4 py-3">
                    <span className="text-navy">{f.label}</span>
                    <span className="text-sm text-muted">Optional</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <aside className="lg:col-span-4 lg:col-start-9">
          <div className="sticky top-24 space-y-5 border border-line bg-white p-6">
            <h2 className="text-xl">Pricing</h2>
            {s.basePriceKobo !== null &&
              s.pricingModel !== "QUOTATION_REQUIRED" &&
              s.pricingModel !== "CONSULTATION_REQUIRED" && (
                <p className="font-serif text-3xl text-navy">
                  {s.pricingModel === "STARTING_FROM" ? "From " : ""}
                  {formatKobo(s.basePriceKobo)}
                </p>
              )}
            <p className="text-muted">{PRICING_TEXT[s.pricingModel]}.</p>
            {s.depositType !== "NONE" && (
              <p className="text-sm text-muted">
                A deposit may be requested to confirm your booking.
              </p>
            )}
            {s.estimatedDurationMinutes && (
              <p className="flex items-center gap-2 text-sm text-muted">
                <Clock className="size-4" aria-hidden />
                Typical duration: about{" "}
                {s.estimatedDurationMinutes >= 60
                  ? `${Math.round(s.estimatedDurationMinutes / 6) / 10} hours`
                  : `${s.estimatedDurationMinutes} minutes`}
              </p>
            )}
            <Button
              href={`/booking?service=${s.slug}`}
              variant="gold"
              className="w-full"
            >
              Book now
            </Button>
          </div>
        </aside>
      </div>
    </>
  );
}
