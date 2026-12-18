"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { Minus, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, ErrorState, Field, Input, Spinner, Textarea } from "@/components/ui";
import { productOrdersApi } from "@/lib/api/modules/product-orders.api";
import { productsApi } from "@/lib/api/modules/products.api";
import type { Product, ProductOrder } from "@/lib/api/types";
import { formatKobo } from "@/lib/format";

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
  const initialProduct = searchParams.get("product");
  const products = useQuery({
    queryKey: ["products-for-order"],
    queryFn: () => productsApi.list({ limit: 100 }),
  });
  const [quantities, setQuantities] =
    useState<Record<string, number> | null>(null);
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
    (item) => item.slug === initialProduct && item.inStock,
  );
  const selectedQuantities =
    quantities ??
    (preselectedProduct
      ? { [preselectedProduct.id]: preselectedProduct.minOrderQuantity }
      : {});

  const submit = useMutation({
    mutationFn: () =>
      productOrdersApi.create({
        ...contact,
        contactEmail: contact.contactEmail || undefined,
        deliveryCity: contact.deliveryCity || undefined,
        deliveryState: contact.deliveryState || undefined,
        deliveryNotes: contact.deliveryNotes || undefined,
        customerNotes: contact.customerNotes || undefined,
        items: Object.entries(selectedQuantities)
          .filter(([, quantity]) => quantity > 0)
          .map(([productId, quantity]) => ({ productId, quantity })),
      }),
    onSuccess: setResult,
  });

  const selected = Object.values(selectedQuantities).some(
    (quantity) => quantity > 0,
  );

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

  const updateContact = (key: keyof ContactDetails, value: string) =>
    setContact((current) => ({ ...current, [key]: value }));

  const updateQuantity = (product: Product, quantity: number) =>
    setQuantities((current) => ({
      ...(current ?? selectedQuantities),
      [product.id]: Math.max(0, quantity),
    }));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    submit.mutate();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {products.isLoading ? (
        <Spinner label="Loading products" />
      ) : products.isError ? (
        <ErrorState
          title="Couldn’t load products"
          onRetry={() => void products.refetch()}
        />
      ) : products.data!.data.length === 0 ? (
        <p className="border border-dashed border-line p-6 text-muted">
          No products are available to request right now. Please contact us.
        </p>
      ) : (
        <section>
          <h2 className="text-2xl">Choose products and quantities</h2>
          <p className="mt-2 border-l-4 border-gold bg-paper p-4 text-sm text-muted">
            Prices shown are indicative. We’ll confirm stock and the final total
            with you before any payment.
          </p>
          <ul className="mt-5 divide-y divide-line border-y border-line bg-white">
            {products.data!.data.map((product) => {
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
                      {!product.inStock && " · Out of stock"}
                      {product.inStock &&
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
                      disabled={!product.inStock}
                      onClick={() =>
                        updateQuantity(
                          product,
                          quantity === 0
                            ? product.minOrderQuantity
                            : quantity + 1,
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
          {!selected && (
            <p className="mt-2 text-sm text-muted">
              Choose at least one in-stock product.
            </p>
          )}
        </section>
      )}

      <section>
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
          <Field label="Email (optional)">
            {(props) => (
              <Input
                type="email"
                autoComplete="email"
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
          <Field label="Delivery instructions (optional)" className="sm:col-span-2">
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
        disabled={!selected || products.isLoading || products.isError}
      >
        Submit product order request
      </Button>
    </form>
  );
}
