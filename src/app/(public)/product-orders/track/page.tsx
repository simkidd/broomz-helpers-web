import type { Metadata } from "next";
import { ProductOrderTrackForm } from "@/components/product-orders/track-form";

export const metadata: Metadata = {
  title: "View product order",
  description:
    "View product order details using its reference and your contact details.",
};

export default async function TrackProductOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string }>;
}) {
  const { reference } = await searchParams;

  return (
    <div className="container-x py-10 lg:py-14">
      <header className="mb-8 border-b-2 border-line pb-6">
        <p className="text-sm font-black">Product order requests</p>
        <h1 className="mt-3 text-5xl leading-[0.9] sm:text-6xl">
          View your order.
        </h1>
      </header>
      <div className="max-w-3xl border-2 border-line bg-white p-5 sm:p-8">
        <ProductOrderTrackForm initialReference={reference} />
      </div>
    </div>
  );
}
