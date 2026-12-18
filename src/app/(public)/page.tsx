import Link from "next/link";
import { FaInstagram, FaTiktok } from "react-icons/fa6";
import { ArrowRight, Check, Phone, ShieldCheck } from "lucide-react";
import { Button, ErrorState, Photo } from "@/components/ui";
import { ServiceIcon } from "@/components/site/service-icon";
import { contactFrom, igUrl, ttUrl } from "@/components/site/contact";
import { serverGet, serverGetOrNull } from "@/lib/api/server";
import type { Paginated, PublicSettings, Service } from "@/lib/api/types";
import { BRAND } from "@/lib/env";
import { telHref } from "@/lib/format";
import { isLegacyProductOrderService } from "@/lib/service-catalog";

export default async function HomePage() {
  const [svcRes, settings] = await Promise.all([
    serverGet<Paginated<Service>>("/services?limit=50").catch(() => null),
    serverGetOrNull<PublicSettings>("/settings/public"),
  ]);
  const services = (svcRes?.data ?? []).filter(
    (service) => !isLegacyProductOrderService(service),
  );
  const contact = contactFrom(settings);

  return (
    <>
      <section className="border-b-2 border-line bg-navy text-white">
        <div className="container-x grid min-h-[620px] lg:grid-cols-12">
          <div className="flex flex-col justify-between py-10 lg:col-span-7 lg:border-r-2 lg:border-line lg:pr-12 lg:py-14">
            <div>
              <p className="inline-block border-2 border-white bg-navy px-3 py-1 text-sm font-black">
                {BRAND.business}
              </p>
              <h1 className="mt-8 max-w-[9ch] text-[clamp(3.5rem,8vw,7.5rem)] leading-[0.86] !text-white">
                Clean spaces. Done properly.
              </h1>
            </div>
            <div className="mt-10 flex flex-col items-start gap-5 sm:flex-row sm:items-end sm:justify-between">
              <p className="max-w-md text-lg leading-relaxed text-white/85">
                Cleaning, fumigation, moving, errands and logistics from one
                reliable Nigerian team.
              </p>
              <Button href="/booking" variant="gold" size="lg">
                Book now <ArrowRight className="size-5" />
              </Button>
            </div>
          </div>
          <div className="relative hidden lg:col-span-5 lg:block">
            <Photo
              src="/images/hero.jpg"
              alt="Broomz Helpers team at work"
              className="h-full w-full"
              icon={<ShieldCheck className="size-24" />}
            />
            <div className="absolute bottom-6 left-6 border-2 border-line bg-gold px-5 py-4 text-navy brutal-shadow">
              <p className="text-sm font-black">Available nationwide</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b-2 border-line bg-paper">
        <div className="container-x grid lg:grid-cols-[7fr_5fr]">
          <div className="border-b-2 border-line py-12 lg:border-b-0 lg:border-r-2 lg:pr-12 lg:py-16">
            <p className="text-sm font-black">What we handle</p>
            <h2 className="mt-3 max-w-2xl text-4xl leading-tight sm:text-5xl">
              One team. Many jobs. No loose ends.
            </h2>
          </div>
          <div className="py-12 lg:py-16 lg:pl-12">
            <p className="text-lg leading-relaxed text-muted">
              From a one-room clean to a full property move, Broomz turns
              everyday tasks into a clear, trackable booking.
            </p>
            <Link
              href="/about"
              className="mt-6 inline-flex items-center gap-3 border-b-2 border-navy pb-1 text-sm font-black"
            >
              Meet Broomz <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="container-x py-12 lg:py-16">
          <div className="flex items-end justify-between gap-4 border-b-2 border-line pb-5">
            <h2 className="text-4xl sm:text-5xl">Services</h2>
            <Button href="/services" variant="outline">
              View directory
            </Button>
          </div>
          {services.length === 0 ? (
            <div className="mt-8">
              <ErrorState title="Services are temporarily unavailable" />
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3">
              {services.slice(0, 9).map((service, index) => (
                <Link
                  key={service.id}
                  href={`/services/${service.slug}`}
                  className="group relative min-h-52 border-b-2 border-line py-6 md:[&:nth-child(odd)]:border-r-2 md:[&:nth-child(odd)]:pr-6 md:[&:nth-child(even)]:pl-6 lg:min-h-60 lg:border-r-2 lg:[&:nth-child(3n)]:border-r-0 lg:px-6"
                >
                  <span className="text-sm font-black">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <ServiceIcon
                    slug={service.slug}
                    kind={service.kind}
                    className="mt-8 size-9 text-corporate"
                  />
                  <h3 className="mt-5 max-w-[16ch] text-2xl group-hover:underline">
                    {service.name}
                  </h3>
                  <ArrowRight className="absolute bottom-6 right-6 size-6 transition-transform group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="border-y-2 border-line bg-gold">
        <div className="container-x grid lg:grid-cols-12">
          <div className="flex items-center border-b-2 border-line py-10 lg:col-span-4 lg:border-b-0 lg:border-r-2 lg:pr-8">
            <h2 className="text-4xl leading-[0.95] sm:text-5xl">
              How a booking moves.
            </h2>
          </div>
          <ol className="grid sm:grid-cols-3 lg:col-span-8">
            {["Choose", "Schedule", "Confirm"].map((step, index) => (
              <li
                key={step}
                className="flex min-h-40 flex-col justify-between border-b-2 border-line p-6 last:border-b-0 sm:border-b-0 sm:border-r-2 sm:last:border-r-0"
              >
                <span className="flex size-8 items-center justify-center border-2 border-navy bg-paper text-sm font-black">
                  {index + 1}
                </span>
                <h3 className="text-2xl">{step}</h3>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-navy text-white">
        <div className="container-x grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:py-16">
          {[
            ["Professional", "Reviewed before confirmation"],
            ["Reliable", "Real availability"],
            ["Trackable", "Updates at every stage"],
            ["Direct", "Questions answered clearly"],
          ].map(([title, text]) => (
            <div key={title} className="border-t-2 border-gold pt-4">
              <h3 className="!text-white text-2xl">
                <Check className="mr-2 inline size-5 text-gold" />
                {title}
              </h3>
              <p className="mt-2 text-white/65">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-b-2 border-line bg-paper">
        <div className="container-x flex flex-col gap-8 py-12 md:flex-row md:items-end md:justify-between lg:py-16">
          <div>
            <p className="text-sm font-black">Talk to us</p>
            <h2 className="mt-3 max-w-xl text-4xl sm:text-5xl">
              Tell us the job. We’ll handle the rest.
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            {contact.phones.map((phone) => (
              <Button key={phone} href={telHref(phone)} variant="outline">
                <Phone className="size-4" />
                {phone}
              </Button>
            ))}
            <Button href="/contact" variant="gold">
              Send enquiry
            </Button>
          </div>
        </div>
      </section>

      <div className="container-x flex justify-between py-5 text-sm">
        <span>Broomz Empire Limited</span>
        <div className="flex gap-4">
          <a
            href={igUrl(contact.instagram)}
            aria-label="Instagram"
            className="hover:text-gold-dark"
          >
            <FaInstagram className="size-5" aria-hidden />
          </a>
          <a
            href={ttUrl(contact.tiktok)}
            aria-label="TikTok"
            className="hover:text-gold-dark"
          >
            <FaTiktok className="size-5" aria-hidden />
          </a>
        </div>
      </div>
    </>
  );
}
