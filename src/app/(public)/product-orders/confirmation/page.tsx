import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductOrderPaymentConfirmation } from "@/components/product-orders/confirmation";
import { Spinner } from "@/components/ui";

export const metadata: Metadata = {
  title: "Product order payment",
  robots: { index: false },
};

export default function ProductOrderConfirmationPage() {
  return (
    <div className="container-x py-10 lg:py-14">
      <div className="mx-auto max-w-3xl">
        <Suspense fallback={<Spinner />}>
          <ProductOrderPaymentConfirmation />
        </Suspense>
      </div>
    </div>
  );
}
