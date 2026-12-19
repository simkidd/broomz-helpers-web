"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { Minus, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  Button,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Spinner,
  Textarea,
} from "@/components/ui";
import { productOrdersApi } from "@/lib/api/modules/product-orders.api";
import { productsApi } from "@/lib/api/modules/products.api";
import type {
  Product,
  ProductOrder,
  ProductOrderCheckoutResponse,
} from "@/lib/api/types";
import { formatKobo } from "@/lib/format";
import { useProductCartStore } from "@/stores/product-cart.store";

type ContactDetails = {
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryNotes: string;
  customerNotes: string;
};

export function ProductOrderRequestForm() {
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode");
  const initialProduct = searchParams.get("product");
  const isCartCheckout = mode === "cart";
  const isBuyNow = mode === "buy-now";
  const cartItems = useProductCartStore((state) => state.items);
  const cartHydrated = useProductCartStore((state) => state.hydrated);
  const setCartQuantity = useProductCartStore((state) => state.setQuantity);
  const clearCart = useProductCartStore((state) => state.clear);
  const products = useQuery({
    queryKey: ["products-for-order"],
    queryFn: () => productsApi.list({ limit: 100 }),
  });
  const [quantities, setQuantities] = useState<Record<string, number> | null>(
    null,
  );
  const [contact, setContact] = useState<ContactDetails>({
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    deliveryAddress: "",
    deliveryCity: "",
    deliveryState: "",
    deliveryNotes: "",
    customerNotes: "",
  });
  const [result, setResult] = useState<ProductOrder | null>(null);

  const preselectedProduct = products.data?.data.find(
    (item) =>
      item.slug === initialProduct &&
      item.stockQuantity >= item.minOrderQuantity,
  );
  const requestedQuantity = Number(searchParams.get("quantity"));
  const directQuantity =
    Number.isInteger(requestedQuantity) && requestedQuantity > 0
      ? requestedQuantity
      : (preselectedProduct?.minOrderQuantity ?? 1);
  const cartQuantities = Object.fromEntries(
    cartItems.map((item) => [item.productId, item.quantity]),
  );
  const selectedQuantities =
    quantities ??
    (isCartCheckout
      ? cartQuantities
      : preselectedProduct
        ? {
            [preselectedProduct.id]: Math.min(
              preselectedProduct.stockQuantity,
              Math.max(preselectedProduct.minOrderQuantity, directQuantity),
            ),
          }
        : {});
  const selected = Object.values(selectedQuantities).some(
    (quantity) => quantity > 0,
  );
  const selectableProducts = (products.data?.data ?? []).filter((product) => {
    if (isBuyNow) return product.slug === initialProduct;
    if (isCartCheckout)
      return cartItems.some((item) => item.productId === product.id);
    return true;
  });
  const missingCartItems =
    isCartCheckout &&
    cartItems.some(
      (item) =>
        !products.data?.data.some((product) => product.id === item.productId),
    );
  const invalidSelection = Object.entries(selectedQuantities).some(
    ([productId, quantity]) => {
      if (quantity === 0) return false;
      const product = products.data?.data.find((item) => item.id === productId);
      return (
        !product ||
        quantity < product.minOrderQuantity ||
        quantity > product.stockQuantity
      );
    },
  );
  const canSubmit =
    selected &&
    !missingCartItems &&
    !invalidSelection &&
    !products.isLoading &&
    !products.isError;

  const includesQuoteOnlyProduct =
    products.data?.data.some(
      (product) =>
        (selectedQuantities[product.id] ?? 0) > 0 && product.priceKobo === null,
    ) ?? false;
  const canCheckout = selected && !includesQuoteOnlyProduct;
  const selectedTotalKobo = (products.data?.data ?? []).reduce(
    (total, product) =>
      total + (product.priceKobo ?? 0) * (selectedQuantities[product.id] ?? 0),
    0,
  );

  const submit = useMutation<
    ProductOrder | ProductOrderCheckoutResponse,
    Error,
    void
  >({
    mutationFn: () => {
      const body = {
        ...contact,
        contactEmail: contact.contactEmail || undefined,
        deliveryCity: contact.deliveryCity || undefined,
        deliveryState: contact.deliveryState || undefined,
        deliveryNotes: contact.deliveryNotes || undefined,
        customerNotes: contact.customerNotes || undefined,
        items: Object.entries(selectedQuantities)
          .filter(([, quantity]) => quantity > 0)
          .map(([productId, quantity]) => ({ productId, quantity })),
      };
      return canCheckout
        ? productOrdersApi.checkout(body)
        : productOrdersApi.create(body);
    },
    onSuccess: (response) => {
      if ("authorizationUrl" in response) {
        if (isCartCheckout) clearCart();
        window.location.assign(response.authorizationUrl);
        return;
      }
      if (isCartCheckout) clearCart();
      setResult(response);
    },
  });

  if (isCartCheckout && !cartHydrated)
    return <Spinner label="Restoring your cart" />;
  if (result) {
    return (
      <section className="border-2 border-line bg-white p-6 sm:p-8">
        <p className="eyebrow">Request received</p>
        <h2 className="mt-2 text-3xl">We’ll confirm availability and price.</h2>
        <p className="mt-3 text-muted">
          This is an order request, not a purchase. We haven’t taken payment.
          We’ll contact you to confirm the final price and next steps.
        </p>
        <p className="mt-6 text-sm text-muted">Order request reference</p>
        <p className="font-mono text-2xl font-bold text-navy">
          {result.reference}
        </p>
        <Button href="/product-orders/track" variant="outline" className="mt-6">
          Track this request
        </Button>
      </section>
    );
  }
  if (isCartCheckout && cartHydrated && cartItems.length === 0)
    return (
      <EmptyState
        title="Your cart is empty"
        message="Add products before continuing to checkout."
        action={
          <Button href="/products" variant="gold">
            Browse products
          </Button>
        }
      />
    );

  const updateContact = (key: keyof ContactDetails, value: string) =>
    setContact((current) => ({ ...current, [key]: value }));

  const updateQuantity = (product: Product, quantity: number) => {
    const nextQuantity = Math.min(product.stockQuantity, Math.max(0, quantity));
    setQuantities((current) => ({
      ...(current ?? selectedQuantities),
      [product.id]: nextQuantity,
    }));
    if (isCartCheckout) setCartQuantity(product.id, nextQuantity);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    submit.mutate();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(20rem,0.8fr)]"
    >
      <div className="space-y-6 lg:col-start-2 lg:row-start-1 lg:self-start">
        {products.isLoading ? (
          <Spinner label="Loading products" />
        ) : products.isError ? (
          <ErrorState
            title="Couldn’t load products"
            onRetry={() => void products.refetch()}
          />
        ) : selectableProducts.length === 0 ? (
          <div className="border border-dashed border-line p-6 text-muted">
            <p>
              {missingCartItems
                ? "Some products in your cart are no longer available."
                : isCartCheckout
                  ? "Your cart is empty. Add products before checking out."
                  : isBuyNow
                    ? "This product is no longer available."
                    : "No products are available to request right now. Please contact us."}
            </p>
            {(isCartCheckout || isBuyNow) && (
              <Button
                href={isCartCheckout ? "/cart" : "/products"}
                variant="outline"
                className="mt-4"
              >
                {isCartCheckout ? "Return to cart" : "Browse products"}
              </Button>
            )}
          </div>
        ) : (
          <section className="border-2 border-line bg-white p-5 sm:p-6">
            <h2 className="text-2xl">
              {isCartCheckout
                ? "Review your cart"
                : isBuyNow
                  ? "Review your item"
                  : "Choose products and quantities"}
            </h2>
            {!isCartCheckout && !isBuyNow && (
              <p className="mt-2 border-l-4 border-gold bg-paper p-4 text-sm text-muted">
                Choose quantities up to the available stock. Products with a
                listed price can be paid for online. Adding a quote-only product
                turns the whole submission into a quote request.
              </p>
            )}
            <ul className="mt-5 divide-y divide-line border-y border-line bg-white">
              {selectableProducts.map((product) => {
                const quantity = selectedQuantities[product.id] ?? 0;
                return (
                  <li
                    key={product.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-4"
                  >
                    <div>
                      <p className="font-medium text-navy">{product.name}</p>
                      <p className="text-sm text-muted">
                        {product.priceKobo !== null
                          ? `${formatKobo(product.priceKobo)}${product.unit ? ` / ${product.unit}` : ""}`
                          : "Price on request"}
                        {product.stockQuantity < product.minOrderQuantity &&
                          " · Out of stock"}
                        {product.stockQuantity >= product.minOrderQuantity &&
                          " · In stock"}
                        {product.stockQuantity >= product.minOrderQuantity &&
                          ` · Minimum order ${product.minOrderQuantity}`}
                      </p>
                    </div>
                    <div
                      className="flex items-center gap-2"
                      role="group"
                      aria-label={`Quantity of ${product.name}`}
                    >
                      <button
                        type="button"
                        aria-label={`Remove ${product.name}`}
                        disabled={quantity === 0}
                        onClick={() =>
                          updateQuantity(
                            product,
                            quantity <= product.minOrderQuantity
                              ? 0
                              : quantity - 1,
                          )
                        }
                        className="border border-line p-2 disabled:opacity-30"
                      >
                        <Minus className="size-4" aria-hidden />
                      </button>
                      <span
                        className="w-8 text-center tabular-nums"
                        aria-live="polite"
                      >
                        {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Add ${product.name}`}
                        disabled={
                          product.stockQuantity < product.minOrderQuantity ||
                          quantity >= product.stockQuantity
                        }
                        onClick={() =>
                          updateQuantity(
                            product,
                            quantity === 0
                              ? product.minOrderQuantity
                              : Math.min(product.stockQuantity, quantity + 1),
                          )
                        }
                        className="border border-line p-2 disabled:opacity-30"
                      >
                        <Plus className="size-4" aria-hidden />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            {canCheckout && (
              <p className="mt-4 flex justify-between border-b border-line pb-4 font-semibold">
                <span>Order total</span>
                <span>{formatKobo(selectedTotalKobo)}</span>
              </p>
            )}
            {includesQuoteOnlyProduct && (
              <p className="mt-4 text-sm text-muted">
                This selection includes a product without a set price, so it
                will be sent as a quote request instead of being paid online.
              </p>
            )}
            {!selected && (
              <p className="mt-2 text-sm text-muted">
                Choose at least one in-stock product.
              </p>
            )}
            {missingCartItems && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                A cart item is no longer available. Return to your cart to
                remove it.
              </p>
            )}
            {invalidSelection && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                One or more quantities are no longer available. Adjust the
                quantities before continuing.
              </p>
            )}
            {isCartCheckout && (
              <Button href="/cart" variant="ghost" className="mt-3">
                Return to cart
              </Button>
            )}
          </section>
        )}

        {submit.isError && (
          <p role="alert" className="text-sm text-red-700">
            {submit.error instanceof Error
              ? submit.error.message
              : "We couldn’t submit your request. Please try again."}
          </p>
        )}
        <Button
          type="submit"
          variant="gold"
          size="lg"
          loading={submit.isPending}
          disabled={!canSubmit}
          className="w-full"
        >
          {canCheckout ? "Continue to secure payment" : "Request a quote"}
        </Button>
      </div>

      <section className="lg:col-start-1 lg:row-start-1">
        <h2 className="text-2xl">Contact and delivery details</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Full name" required>
            {(props) => (
              <Input
                autoComplete="name"
                required
                value={contact.contactName}
                onChange={(event) =>
                  updateContact("contactName", event.target.value)
                }
                {...props}
              />
            )}
          </Field>
          <Field label="Phone number" required>
            {(props) => (
              <Input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                value={contact.contactPhone}
                onChange={(event) =>
                  updateContact("contactPhone", event.target.value)
                }
                {...props}
              />
            )}
          </Field>
          <Field
            label={canCheckout ? "Email address" : "Email (optional)"}
            required={canCheckout}
            className="sm:col-span-2"
          >
            {(props) => (
              <Input
                type="email"
                autoComplete="email"
                required={canCheckout}
                value={contact.contactEmail}
                onChange={(event) =>
                  updateContact("contactEmail", event.target.value)
                }
                {...props}
              />
            )}
          </Field>
          <Field label="Delivery address" required className="sm:col-span-2">
            {(props) => (
              <Input
                autoComplete="street-address"
                required
                value={contact.deliveryAddress}
                onChange={(event) =>
                  updateContact("deliveryAddress", event.target.value)
                }
                {...props}
              />
            )}
          </Field>
          <Field label="City / area">
            {(props) => (
              <Input
                value={contact.deliveryCity}
                onChange={(event) =>
                  updateContact("deliveryCity", event.target.value)
                }
                {...props}
              />
            )}
          </Field>
          <Field label="State">
            {(props) => (
              <Input
                value={contact.deliveryState}
                onChange={(event) =>
                  updateContact("deliveryState", event.target.value)
                }
                {...props}
              />
            )}
          </Field>
          <Field
            label="Delivery instructions (optional)"
            className="sm:col-span-2"
          >
            {(props) => (
              <Textarea
                rows={2}
                value={contact.deliveryNotes}
                onChange={(event) =>
                  updateContact("deliveryNotes", event.target.value)
                }
                {...props}
              />
            )}
          </Field>
          <Field label="Other notes (optional)" className="sm:col-span-2">
            {(props) => (
              <Textarea
                rows={3}
                value={contact.customerNotes}
                onChange={(event) =>
                  updateContact("customerNotes", event.target.value)
                }
                {...props}
              />
            )}
          </Field>
        </div>
      </section>
    </form>
  );
}
