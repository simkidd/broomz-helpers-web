import type { Metadata } from "next";
import { ProductCartPage } from "@/components/product-orders/product-cart-page";

export const metadata: Metadata = {
  title: "Shopping cart",
  description: "Review your product selection and continue to checkout.",
};

export default function CartPage() {
  return <ProductCartPage />;
}
