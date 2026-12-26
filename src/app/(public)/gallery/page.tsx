import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { WorkGallery } from "@/components/site/work-gallery";
import { Button, EmptyState } from "@/components/ui";
import { serverGetOrNull } from "@/lib/api/server";
import type { PortfolioItem } from "@/lib/api/types";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Photos of completed cleaning, fumigation, moving, and facility jobs by Broomz Helpers.",
};

export default async function GalleryPage() {
  const items = (await serverGetOrNull<PortfolioItem[]>("/portfolio")) ?? [];

  return (
    <>
      <PageHero
        tone="navy"
        eyebrow="Gallery"
        title="Completed jobs."
        description="Real spaces cleaned, fumigated, moved, and restored by our team."
      />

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
