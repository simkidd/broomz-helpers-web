import type { Metadata } from "next";
import { ProductOrderTrackForm } from "@/components/product-orders/track-form";

export const metadata: Metadata = {
  title: "Track product order request",
  description:
    "Look up a product order request using its reference and your contact details.",
};

export default function TrackProductOrderPage() {
  return (
    <div className="container-x py-10 lg:py-14">
      <header className="mb-8 border-b-2 border-line pb-6">
        <p className="text-sm font-black">Product order requests</p>
        <h1 className="mt-3 text-5xl leading-[0.9] sm:text-6xl">
          Track your request.
        </h1>
      </header>
      <div className="max-w-3xl border-2 border-line bg-white p-5 sm:p-8">
        <ProductOrderTrackForm />
      </div>
    </div>
  );
}
