import type { Metadata } from "next";
import { ProductOrderTrackForm } from "@/components/product-orders/track-form";

export const metadata: Metadata = {
  title: "Track Order — Broomz Store",
  description:
    "View your store order status using its reference and your contact details.",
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
        <p className="text-xs font-black uppercase tracking-wider text-gold-dark">
          Broomz Store · Order tracking
        </p>
        <h1 className="mt-2 text-4xl leading-[0.95] sm:text-5xl">
          Track your order
        </h1>
      </header>
      <div className="max-w-3xl border-2 border-line bg-white p-5 brutal-shadow-sm sm:p-8">
        <ProductOrderTrackForm initialReference={reference} />
      </div>
    </div>
  );
}
