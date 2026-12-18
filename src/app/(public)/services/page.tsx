import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ErrorState, Photo } from "@/components/ui";
import { ServiceIcon } from "@/components/site/service-icon";
import { serverGet } from "@/lib/api/server";
import type { Paginated, Service } from "@/lib/api/types";
import { isLegacyProductOrderService } from "@/lib/service-catalog";

export const metadata: Metadata = {
  title: "Our Services",
  description:
    "Browse Broomz Helpers cleaning, fumigation, moving, errands and logistics services.",
};

export default async function ServicesPage() {
  let services: Service[] | null = null;
  try {
    services = (await serverGet<Paginated<Service>>("/services?limit=50"))
      .data.filter((service) => !isLegacyProductOrderService(service));
  } catch {
    /* handled below */
  }

  return (
    <>
      <section className="border-b-2 border-line bg-gold">
        <div className="container-x grid items-end gap-8 py-12 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-8">
            <p className="text-sm font-black">Service directory</p>
            <h1 className="mt-4 text-6xl leading-[0.86] sm:text-7xl">
              Choose the job. We’ll take it from here.
            </h1>
          </div>
          <p className="max-w-md text-lg lg:col-span-4">
            Browse the full range, open a service and send an accurate request.
          </p>
        </div>
      </section>
      <div className="container-x py-10 lg:py-14">
        {!services ? (
          <ErrorState title="We couldn’t load our services" />
        ) : (
          <ol className="grid border-t-2 border-line md:grid-cols-2">
            {services.map((service, index) => (
              <li
                key={service.id}
                className="border-b-2 border-line md:[&:nth-child(odd)]:border-r-2"
              >
                <Link
                  href={`/services/${service.slug}`}
                  className="group grid min-h-72 grid-cols-[4rem_1fr] gap-5 p-5 sm:p-7"
                >
                  <span className="text-sm font-black">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="flex min-w-0 flex-col">
                    <Photo
                      src={service.imageUrl}
                      alt={service.name}
                      className="aspect-[16/8] w-full border-2 border-line"
                      icon={
                        <ServiceIcon
                          slug={service.slug}
                          kind={service.kind}
                          className="size-12"
                        />
                      }
                    />
                    <p className="mt-5 text-sm font-black">
                      {service.category.name}
                    </p>
                    <h2 className="mt-2 text-3xl group-hover:underline">
                      {service.name}
                    </h2>
                    <p className="mt-3 max-w-lg text-muted">
                      {service.summary ?? service.description}
                    </p>
                    <ArrowRight className="mt-auto ml-auto size-6 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  );
}
