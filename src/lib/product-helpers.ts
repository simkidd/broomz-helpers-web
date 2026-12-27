import type { Product, ProductVariant } from "@/lib/api/types";

export function isVariantAvailable(
  product: Product,
  variant?: ProductVariant | null,
): boolean {
  if (product.madeToOrder) return true;
  if (variant) return variant.stockQuantity >= product.minOrderQuantity;
  if (product.variants && product.variants.length > 0) {
    return product.variants.some(
      (v) => v.stockQuantity >= product.minOrderQuantity,
    );
  }
  return product.stockQuantity >= product.minOrderQuantity;
}

export function maxOrderQuantity(
  product: Product,
  variant?: ProductVariant | null,
): number {
  if (product.madeToOrder) return 1000;
  return variant ? variant.stockQuantity : product.stockQuantity;
}

export function displayProductPrice(product: Product): {
  priceKobo: number | null;
  isStartingFrom: boolean;
} {
  if (product.variants && product.variants.length > 0) {
    const priced = product.variants
      .map((v) => v.priceKobo)
      .filter((p): p is number => p !== null);
    if (priced.length === 0) return { priceKobo: null, isStartingFrom: false };
    const min = Math.min(...priced);
    const max = Math.max(...priced);
    return { priceKobo: min, isStartingFrom: min !== max };
  }
  return { priceKobo: product.priceKobo, isStartingFrom: false };
}
