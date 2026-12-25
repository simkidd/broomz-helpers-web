import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductOrderRequestForm } from "@/components/product-orders/request-form";
import { Spinner } from "@/components/ui";

export const metadata: Metadata = {
  title: "Checkout — Broomz Store",
  description:
    "Review your order, choose delivery date and shipping, and pay with Paystack or bank transfer.",
};

export default function NewProductOrderPage() {
  return (
    <div className="container-x py-10 lg:py-14">
      <header className="mb-8 border-b-2 border-line pb-6">
        <p className="text-xs font-black uppercase tracking-wider text-gold-dark">
          Broomz Store · Checkout
        </p>
        <h1 className="mt-2 text-4xl leading-[0.95] sm:text-5xl">
          Complete your order
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-muted">
          Choose your shipping method, preferred delivery date, and pay online
          with Paystack or direct bank transfer.
        </p>
      </header>
      <div className="max-w-6xl border-2 border-line bg-white p-5 brutal-shadow-sm sm:p-8">
        <Suspense fallback={<Spinner />}>
          <ProductOrderRequestForm />
        </Suspense>
      </div>
    </div>
  );
}
