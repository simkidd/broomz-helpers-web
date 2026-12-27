"use client";

import Link from "next/link";
import { ArrowRight, Minus, Package, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { Button, EmptyState, ErrorState, Photo, Spinner } from "@/components/ui";
import { productsApi } from "@/lib/api/modules/products.api";
import { formatKobo } from "@/lib/format";
import { isVariantAvailable, maxOrderQuantity } from "@/lib/product-helpers";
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
  const lines = items.map((item) => {
    const product = productsById.get(item.productId);
    const variant = product?.variants?.find((v) => v.id === item.variantId);
    return { item, product, variant };
  });
  const allPriced = lines.every(({ product, variant }) => {
    if (!product) return false;
    return (variant ? variant.priceKobo : product.priceKobo) !== null;
  });
  const orderTotal = lines.reduce((total, { item, product, variant }) => {
    const unitPrice = (variant ? variant.priceKobo : product?.priceKobo) ?? 0;
    return total + unitPrice * item.quantity;
  }, 0);
  const unavailable = lines.some(
    ({ item, product, variant }) =>
      !product ||
      !isVariantAvailable(product, variant) ||
      item.quantity < product.minOrderQuantity ||
      item.quantity > maxOrderQuantity(product, variant),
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
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-line pb-6">
        <div>
          <p className="text-xs font-black uppercase tracking-wider text-gold-dark">
            Broomz Store
          </p>
          <h1 className="mt-2 text-4xl leading-[0.95] sm:text-5xl">
            Your shopping cart
          </h1>
        </div>
        <Link
          href="/products"
          className="text-sm font-semibold text-navy underline hover:text-gold-dark"
        >
          ← Continue shopping
        </Link>
      </header>
      {items.length === 0 ? (
        <div className="max-w-3xl">
          <EmptyState
            title="Your cart is empty"
            message="Browse the store and add the items you want to order."
            action={
              <Button href="/products" variant="gold">
                <ShoppingBag className="size-4" aria-hidden />
                Browse store
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <ul className="divide-y divide-line border-2 border-line bg-white brutal-shadow-sm">
            {lines.map(({ item, product, variant }) => {
              const available = product ? isVariantAvailable(product, variant) : false;
              const maxQty = product ? maxOrderQuantity(product, variant) : 0;
              const unitPrice = variant
                ? variant.priceKobo
                : (product?.priceKobo ?? null);
              return (
              <li
                key={`${item.productId}:${item.variantId ?? ""}`}
                className="grid gap-4 p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center"
              >
                <Link
                  href={product ? `/products/${product.slug}` : "/products"}
                  className="shrink-0"
                >
                  <Photo
                    src={product?.images[0]?.url}
                    alt={product?.images[0]?.altText ?? product?.name ?? "Product"}
                    className={`size-20 border-2 border-line bg-paper ${
                      product && !available ? "grayscale opacity-60" : ""
                    }`}
                    sizes="80px"
                    icon={<Package className="size-7" strokeWidth={1.3} />}
                  />
                </Link>
                <div className="min-w-0">
                  {product ? (
                    <>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/products/${product.slug}`}
                          className="font-semibold text-navy hover:text-gold-dark"
                        >
                          {product.name}
                        </Link>
                        {variant && (
                          <span className="border border-line bg-paper px-1.5 py-0.5 text-xs font-bold text-navy">
                            {variant.label}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-muted">
                        {unitPrice === null
                          ? "Price on request"
                          : `${formatKobo(unitPrice)}${!variant && product.unit ? ` / ${product.unit}` : ""}`}
                      </p>
                      {!available ? (
                        <p className="mt-1 text-sm font-medium text-red-700">
                          Out of stock
                        </p>
                      ) : item.quantity > maxQty ? (
                        <p className="mt-1 text-sm font-medium text-red-700">
                          Reduce the quantity to continue.
                        </p>
                      ) : product.madeToOrder && product.prepDays > 0 ? (
                        <p className="mt-1 text-xs font-medium text-emerald-800">
                          Prepared fresh · Ready in {product.prepDays}{" "}
                          {product.prepDays === 1 ? "day" : "days"}
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <p className="font-semibold text-red-700">
                      This product is no longer available.
                    </p>
                  )}
                  {unitPrice !== null && product && (
                    <p className="mt-2 text-sm font-semibold text-navy">
                      {formatKobo(unitPrice * item.quantity)}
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
                          item.quantity <= product.minOrderQuantity || !available
                        }
                        onClick={() =>
                          setQuantity(
                            item.productId,
                            item.quantity - 1,
                            item.variantId,
                          )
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
                        disabled={item.quantity >= maxQty || !available}
                        onClick={() =>
                          setQuantity(
                            item.productId,
                            item.quantity + 1,
                            item.variantId,
                          )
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
                    onClick={() => removeItem(item.productId, item.variantId)}
                    className="ml-2 border border-line p-2 text-red-700 hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
              </li>
              );
            })}
          </ul>
          <aside className="h-fit border-2 border-line bg-white p-6 brutal-shadow-sm">
            <h2 className="text-xl font-black">Order summary</h2>
            {allPriced ? (
              <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
                <p className="flex justify-between">
                  <span className="text-muted">Items subtotal</span>
                  <strong className="text-navy">{formatKobo(orderTotal)}</strong>
                </p>
                <p className="text-xs text-muted">
                  Shipping price and preferred delivery date are selected at
                  checkout.
                </p>
              </div>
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
              {allPriced ? "Proceed to checkout" : "Request a quote"}
              <ArrowRight className="size-4" aria-hidden />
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
