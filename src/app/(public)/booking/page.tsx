import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/site/page-hero";
import { BookingWizard } from "@/components/booking/wizard";
import { Spinner } from "@/components/ui";

export const metadata: Metadata = {
  title: "Book a Service",
  description:
    "Book a Broomz Helpers service online: choose your service, pick an available time and send your request.",
};

export default function BookingPage() {
  return (
    <>
      <PageHero
        tone="gold"
        eyebrow="Online booking"
        title="Start a service request."
      />
      <div className="container-x py-10 lg:py-14">
        <div className="max-w-5xl border-2 border-line bg-white p-5 brutal-shadow sm:p-8">
          <Suspense fallback={<Spinner />}>
            <BookingWizard />
          </Suspense>
        </div>
      </div>
    </>
  );
}
