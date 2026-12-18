import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductOrderRequestForm } from "@/components/product-orders/request-form";
import { Spinner } from "@/components/ui";

export const metadata: Metadata = {
  title: "Request cleaning products",
  description:
    "Choose cleaning products and quantities, then send a request for availability and final pricing.",
};

export default function NewProductOrderPage() {
  return (
    <div className="container-x py-10 lg:py-14">
      <header className="mb-8 border-b-2 border-line pb-6">
        <p className="text-sm font-black">Product order request</p>
        <h1 className="mt-3 text-5xl leading-[0.9] sm:text-6xl">
          Request cleaning products.
        </h1>
        <p className="mt-4 max-w-2xl text-muted">
          Choose products and quantities. We’ll confirm availability and the
          final price with you. No payment is taken when you submit this request.
        </p>
      </header>
      <div className="max-w-3xl border-2 border-line bg-paper p-5 sm:p-8">
        <Suspense fallback={<Spinner />}>
          <ProductOrderRequestForm />
        </Suspense>
      </div>
    </div>
  );
}
