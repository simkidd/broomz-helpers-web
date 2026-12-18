import type { Metadata } from "next";
import { Suspense } from "react";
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
      <section className="border-b-2 border-line bg-gold">
        <div className="container-x py-10 lg:py-14">
          <p className="text-sm font-black">Online booking</p>
          <h1 className="mt-3 text-6xl leading-[0.86] sm:text-7xl">
            Start a service request.
          </h1>
        </div>
      </section>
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
