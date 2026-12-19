"use client";

import { Minus, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui";
import type { Product } from "@/lib/api/types";
import { useProductCartStore } from "@/stores/product-cart.store";

export function ProductPurchaseActions({
  product,
  compact = false,
}: {
  product: Product;
  compact?: boolean;
}) {
  const router = useRouter();
  const addItem = useProductCartStore((state) => state.addItem);
  const [quantity, setQuantity] = useState(product.minOrderQuantity);
  const available = product.stockQuantity >= product.minOrderQuantity;

  if (!available) return null;

  const addToCart = () => {
    addItem(product.id, quantity, product.stockQuantity);
    toast.success(`${product.name} added to cart`);
  };

  const buyNow = () => {
    const params = new URLSearchParams({
      mode: "buy-now",
      product: product.slug,
      quantity: String(quantity),
    });
    router.push(`/product-orders/new?${params}`);
  };

  if (compact)
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-3 w-full"
        onClick={addToCart}
      >
        Add to cart
      </Button>
    );

  return (
    <div className="mt-8 space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium">Quantity</span>
        <div
          className="flex items-center gap-2"
          role="group"
          aria-label={`Quantity of ${product.name}`}
        >
          <button
            type="button"
            aria-label={`Remove one ${product.name}`}
            disabled={quantity <= product.minOrderQuantity}
            onClick={() =>
              setQuantity((value) =>
                Math.max(product.minOrderQuantity, value - 1),
              )
            }
            className="border border-line p-2 disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
          >
            <Minus className="size-4" aria-hidden />
          </button>
          <span className="w-8 text-center tabular-nums" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            aria-label={`Add one ${product.name}`}
            disabled={quantity >= product.stockQuantity}
            onClick={() =>
              setQuantity((value) => Math.min(product.stockQuantity, value + 1))
            }
            className="border border-line p-2 disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
          >
            <Plus className="size-4" aria-hidden />
          </button>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="gold" size="lg" onClick={buyNow}>
          {product.priceKobo === null ? "Request a quote" : "Buy now"}
        </Button>
        <Button type="button" variant="outline" size="lg" onClick={addToCart}>
          Add to cart
        </Button>
      </div>
    </div>
  );
}
