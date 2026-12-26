import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { WorkGallery } from "@/components/site/work-gallery";
import { Button, EmptyState } from "@/components/ui";
import { serverGetOrNull } from "@/lib/api/server";
import type { PortfolioItem } from "@/lib/api/types";

export const metadata: Metadata = {
  title: "Our Work",
  description:
    "Completed cleaning, fumigation, moving, and facility jobs by Broomz Helpers.",
};

export default async function WorkPage() {
  const items = (await serverGetOrNull<PortfolioItem[]>("/portfolio")) ?? [];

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
        {items.length === 0 ? (
          <EmptyState
            title="No job photos published yet"
            message="We’re adding photos of our recent jobs. In the meantime, book a service or request a quote."
            action={
              <Button href="/booking" variant="gold">
                Book a service
              </Button>
            }
          />
        ) : (
          <WorkGallery items={items} />
        )}
      </div>
    </>
  );
}
