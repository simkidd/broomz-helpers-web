"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { Button, EmptyState, ErrorState, Spinner } from "@/components/ui";
import { productsApi } from "@/lib/api/modules/products.api";
import { formatKobo } from "@/lib/format";
import { useProductCartStore } from "@/stores/product-cart.store";
import { useQuery } from "@tanstack/react-query";

export function ProductCartPage() {
  const router = useRouter();
  const items = useProductCartStore((state) => state.items);
  const hydrated = useProductCartStore((state) => state.hydrated);
  const setQuantity = useProductCartStore((state) => state.setQuantity);
  const removeItem = useProductCartStore((state) => state.removeItem);
  const products = useQuery({
    queryKey: ["cart-products"],
    queryFn: () => productsApi.list({ limit: 100 }),
  });

  const productsById = useMemo(
    () =>
      new Map(
        (products.data?.data ?? []).map((product) => [product.id, product]),
      ),
    [products.data],
  );
  const lines = items.map((item) => ({
    item,
    product: productsById.get(item.productId),
  }));
  const allPriced = lines.every(
    ({ product }) => product !== undefined && product.priceKobo !== null,
  );
  const orderTotal = lines.reduce(
    (total, { item, product }) =>
      total + (product?.priceKobo ?? 0) * item.quantity,
    0,
  );
  const unavailable = lines.some(
    ({ item, product }) =>
      !product ||
      product.stockQuantity < product.minOrderQuantity ||
      item.quantity < product.minOrderQuantity ||
      item.quantity > product.stockQuantity,
  );

  if (!hydrated || products.isLoading) return <Spinner label="Loading cart" />;
  if (products.isError)
    return (
      <div className="container-x py-12">
        <ErrorState
          title="We couldn’t load your cart"
          message="Your saved items are still here. Please try again."
          onRetry={() => void products.refetch()}
        />
      </div>
    );

  return (
    <div className="container-x py-10 lg:py-14">
      <header className="mb-8 border-b-2 border-line pb-6">
        <p className="text-sm font-black">Your selection</p>
        <h1 className="mt-3 text-5xl leading-[0.9] sm:text-6xl">
          Shopping cart.
        </h1>
      </header>
      {items.length === 0 ? (
        <div className="max-w-3xl">
          <EmptyState
            title="Your cart is empty"
            message="Browse products and add the items you want to order."
            action={
              <Button href="/products" variant="gold">
                Browse products
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <ul className="divide-y divide-line border-y border-line bg-white">
            {lines.map(({ item, product }) => (
              <li
                key={item.productId}
                className="grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
              >
                <div className="min-w-0">
                  {product ? (
                    <>
                      <Link
                        href={`/products/${product.slug}`}
                        className="font-semibold text-navy hover:text-gold-dark"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-1 text-sm text-muted">
                        {product.priceKobo === null
                          ? "Price on request"
                          : `${formatKobo(product.priceKobo)}${product.unit ? ` / ${product.unit}` : ""}`}
                      </p>
                      {product.stockQuantity < product.minOrderQuantity ? (
                        <p className="mt-1 text-sm font-medium text-red-700">
                          Out of stock
                        </p>
                      ) : item.quantity > product.stockQuantity ? (
                        <p className="mt-1 text-sm font-medium text-red-700">
                          Reduce the quantity to continue.
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <p className="font-semibold text-red-700">
                      This product is no longer available.
                    </p>
                  )}
                  {product?.priceKobo !== null && product && (
                    <p className="mt-2 text-sm font-semibold text-navy">
                      {formatKobo(product.priceKobo * item.quantity)}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {product && (
                    <>
                      <button
                        type="button"
                        aria-label={`Decrease ${product.name} quantity`}
                        disabled={
                          item.quantity <= product.minOrderQuantity ||
                          product.stockQuantity < product.minOrderQuantity
                        }
                        onClick={() =>
                          setQuantity(item.productId, item.quantity - 1)
                        }
                        className="border border-line p-2 disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
                      >
                        <Minus className="size-4" aria-hidden />
                      </button>
                      <span className="w-8 text-center tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${product.name} quantity`}
                        disabled={
                          item.quantity >= product.stockQuantity ||
                          product.stockQuantity < product.minOrderQuantity
                        }
                        onClick={() =>
                          setQuantity(item.productId, item.quantity + 1)
                        }
                        className="border border-line p-2 disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
                      >
                        <Plus className="size-4" aria-hidden />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    aria-label={`Remove ${product?.name ?? "unavailable product"} from cart`}
                    onClick={() => removeItem(item.productId)}
                    className="ml-2 border border-line p-2 text-red-700 hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <aside className="h-fit border-2 border-line bg-paper p-5">
            <h2 className="text-xl font-semibold">Order summary</h2>
            {allPriced ? (
              <p className="mt-4 flex justify-between border-t border-line pt-4 font-semibold">
                <span>Total</span>
                <span>{formatKobo(orderTotal)}</span>
              </p>
            ) : (
              <p className="mt-4 border-t border-line pt-4 text-sm text-muted">
                Your selection includes a quote-only product. We’ll confirm
                pricing before payment.
              </p>
            )}
            <Button
              type="button"
              variant="gold"
              className="mt-5 w-full"
              disabled={unavailable}
              onClick={() => router.push("/product-orders/new?mode=cart")}
            >
              {allPriced ? "Continue to checkout" : "Request a quote"}
            </Button>
            {unavailable && (
              <p role="status" className="mt-3 text-sm text-red-700">
                Remove unavailable items or adjust quantities to continue.
              </p>
            )}
            <Button href="/products" variant="ghost" className="mt-2 w-full">
              Continue shopping
            </Button>
          </aside>
        </div>
      )}
    </div>
  );
}
