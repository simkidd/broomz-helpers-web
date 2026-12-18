import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfirmationClient } from "@/components/booking/confirmation-client";
import { Spinner } from "@/components/ui";

export const metadata: Metadata = {
  title: "Booking confirmation",
  robots: { index: false },
};

export default function ConfirmationPage() {
  return (
    <div className="container-x py-12 lg:py-16">
      <div className="mx-auto max-w-4xl">
        <Suspense fallback={<Spinner />}>
          <ConfirmationClient />
        </Suspense>
      </div>
    </div>
  );
}
