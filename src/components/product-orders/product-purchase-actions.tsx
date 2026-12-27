"use client";

import { Minus, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui";
import type { Product } from "@/lib/api/types";
import { formatKobo } from "@/lib/format";
import {
  displayProductPrice,
  isVariantAvailable,
  maxOrderQuantity,
} from "@/lib/product-helpers";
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
  const variants = product.variants ?? [];
  const defaultVariant =
    variants.find((v) => isVariantAvailable(product, v)) ?? variants[0];
  const [selectedVariantId, setSelectedVariantId] = useState<
    string | undefined
  >(defaultVariant?.id);
  const [quantity, setQuantity] = useState(product.minOrderQuantity);

  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) ?? defaultVariant;
  const available = isVariantAvailable(product, selectedVariant);
  const maxQty = maxOrderQuantity(product, selectedVariant);
  const activePriceKobo = selectedVariant
    ? selectedVariant.priceKobo
    : product.priceKobo;

  const addToCart = () => {
    if (!available) return;
    addItem(product.id, quantity, maxQty, selectedVariant?.id);
    toast.success(
      selectedVariant
        ? `${product.name} (${selectedVariant.label}) added to cart`
        : `${product.name} added to cart`,
    );
  };

  const buyNow = () => {
    if (!available) return;
    const params = new URLSearchParams({
      mode: "buy-now",
      product: product.slug,
      quantity: String(quantity),
      ...(selectedVariant ? { variant: selectedVariant.id } : {}),
    });
    router.push(`/product-orders/new?${params}`);
  };

  if (compact) {
    const summaryPrice = displayProductPrice(product);
    const shownPrice = selectedVariant
      ? selectedVariant.priceKobo
      : summaryPrice.priceKobo;
    return (
      <div className="space-y-3">
        <p className="font-serif text-xl font-black text-navy">
          {shownPrice !== null ? formatKobo(shownPrice) : "Price on request"}
          {shownPrice !== null && !selectedVariant && product.unit && (
            <span className="ml-1 font-sans text-xs font-normal text-muted">
              / {product.unit}
            </span>
          )}
        </p>

        {variants.length > 0 && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Select size for ${product.name}`}>
            {variants.map((v) => {
              const vAvailable = isVariantAvailable(product, v);
              const active = selectedVariant?.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  disabled={!vAvailable}
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`border px-2 py-1 text-xs font-bold transition-colors ${
                    active
                      ? "border-navy bg-gold text-navy"
                      : "border-line bg-paper text-navy hover:bg-white"
                  } ${!vAvailable ? "line-through opacity-40" : ""}`}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
        )}

        {available ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full"
            onClick={addToCart}
          >
            Add to cart
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled
            className="w-full opacity-50"
          >
            Out of stock
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-5">
      {variants.length > 0 && (
        <div>
          <div className="flex items-baseline justify-between">
            <p className="text-sm font-bold text-navy">Select size / option</p>
            <p className="font-serif text-xl font-black text-navy">
              {activePriceKobo !== null
                ? formatKobo(activePriceKobo)
                : "Price on request"}
            </p>
          </div>
          <div
            className="mt-2.5 flex flex-wrap gap-2"
            role="group"
            aria-label={`Select size for ${product.name}`}
          >
            {variants.map((v) => {
              const vAvailable = isVariantAvailable(product, v);
              const active = selectedVariant?.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  disabled={!vAvailable}
                  onClick={() => {
                    setSelectedVariantId(v.id);
                    setQuantity(product.minOrderQuantity);
                  }}
                  className={`border-2 px-3.5 py-2 text-sm font-bold transition-colors ${
                    active
                      ? "border-navy bg-gold text-navy brutal-shadow-sm"
                      : "border-line bg-white text-navy hover:bg-paper"
                  } ${!vAvailable ? "line-through opacity-40" : ""}`}
                >
                  <span>{v.label}</span>
                  {v.priceKobo !== null && (
                    <span className="ml-2 text-xs font-normal text-navy/80">
                      {formatKobo(v.priceKobo)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {available && (
        <>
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
                disabled={quantity >= maxQty}
                onClick={() =>
                  setQuantity((value) => Math.min(maxQty, value + 1))
                }
                className="border border-line p-2 disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
              >
                <Plus className="size-4" aria-hidden />
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="gold" size="lg" onClick={buyNow}>
              {activePriceKobo === null ? "Request a quote" : "Buy now"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={addToCart}
            >
              Add to cart
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
