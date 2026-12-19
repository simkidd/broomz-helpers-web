import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductOrderRequestForm } from "@/components/product-orders/request-form";
import { Spinner } from "@/components/ui";

export const metadata: Metadata = {
  title: "Product checkout",
  description:
    "Review your product order and add contact and delivery details.",
};

export default function NewProductOrderPage() {
  return (
    <div className="container-x py-10 lg:py-14">
      <header className="mb-8 border-b-2 border-line pb-6">
        <p className="text-sm font-black">Product order</p>
        <h1 className="mt-3 text-5xl leading-[0.9] sm:text-6xl">
          Complete your order.
        </h1>
        <p className="mt-4 max-w-2xl text-muted">
          Review your items and enter delivery details. Priced products can be
          paid for online; quote-only items are sent as a request.
        </p>
      </header>
      <div className="max-w-6xl border-2 border-line bg-paper p-5 sm:p-8">
        <Suspense fallback={<Spinner />}>
          <ProductOrderRequestForm />
        </Suspense>
      </div>
    </div>
  );
}
