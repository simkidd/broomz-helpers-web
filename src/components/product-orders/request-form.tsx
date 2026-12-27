"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { Building2, Check, CheckCircle2, Copy, CreditCard, Minus, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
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
  BankAccount,
  Product,
  ProductOrder,
  ProductOrderCheckoutResponse,
  ProductVariant,
  ShippingOption,
} from "@/lib/api/types";
import { formatKobo } from "@/lib/format";
import { isVariantAvailable, maxOrderQuantity } from "@/lib/product-helpers";
import { useProductCartStore } from "@/stores/product-cart.store";

const FALLBACK_SHIPPING_OPTIONS: ShippingOption[] = [
  {
    id: "STANDARD",
    label: "Standard delivery",
    description: "Delivered within 2–3 business days",
    priceKobo: 250_000,
  },
  {
    id: "EXPRESS",
    label: "Express delivery",
    description: "Next business day delivery",
    priceKobo: 500_000,
  },
  {
    id: "SAME_DAY",
    label: "Same-day Uyo dispatch",
    description: "For orders placed before 2:00 PM within Uyo",
    priceKobo: 750_000,
  },
  {
    id: "PICKUP",
    label: "Office pickup",
    description: "Collect your order directly from our office",
    priceKobo: 0,
  },
];

type ContactDetails = {
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryDate: string;
  shippingOption: string;
  paymentMethod: "PAYSTACK" | "BANK_TRANSFER";
  deliveryNotes: string;
  customerNotes: string;
};

export function ProductOrderRequestForm() {
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode");
  const initialProduct = searchParams.get("product");
  const initialVariant = searchParams.get("variant");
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
  const shippingQuery = useQuery({
    queryKey: ["product-order-shipping-options"],
    queryFn: () => productOrdersApi.shippingOptions(),
  });
  const shippingOptions = shippingQuery.data ?? FALLBACK_SHIPPING_OPTIONS;
  const [mountedAt] = useState(() => Date.now());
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
    deliveryDate: "",
    shippingOption: "STANDARD",
    paymentMethod: "PAYSTACK",
    deliveryNotes: "",
    customerNotes: "",
  });
  const [result, setResult] = useState<ProductOrder | null>(null);
  const [bankTransferResult, setBankTransferResult] = useState<{
    order: ProductOrder;
    bankAccount: BankAccount | null;
  } | null>(null);
  const [transferConfirmed, setTransferConfirmed] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);

  const confirmTransfer = useMutation({
    mutationFn: (reference: string) =>
      productOrdersApi.confirmTransfer({
        reference,
        contact: contact.contactPhone || contact.contactEmail,
      }),
    onSuccess: (updated) => {
      setBankTransferResult((prev) =>
        prev ? { ...prev, order: updated } : prev,
      );
      setTransferConfirmed(true);
      toast.success("Transfer confirmation submitted. We’re verifying it.");
    },
    onError: (err) => {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not confirm transfer right now.",
      );
    },
  });

  const lineKey = (productId: string, variantId?: string) =>
    variantId ? `${productId}:${variantId}` : productId;
  const parseLineKey = (key: string) => {
    const [productId, variantId] = key.split(":");
    return { productId, variantId: variantId || undefined };
  };
  const allProducts = products.data?.data ?? [];
  const productsById = new Map(allProducts.map((p) => [p.id, p]));
  const preselectedProduct = allProducts.find(
    (item) => item.slug === initialProduct,
  );
  const preselectedVariant = preselectedProduct
    ? (preselectedProduct.variants?.find((v) => v.id === initialVariant) ??
      (preselectedProduct.variants?.length
        ? preselectedProduct.variants[0]
        : undefined))
    : undefined;
  const preselectedAvailable = preselectedProduct
    ? isVariantAvailable(preselectedProduct, preselectedVariant)
    : false;
  const requestedQuantity = Number(searchParams.get("quantity"));
  const directQuantity =
    Number.isInteger(requestedQuantity) && requestedQuantity > 0
      ? requestedQuantity
      : (preselectedProduct?.minOrderQuantity ?? 1);
  const cartQuantities = Object.fromEntries(
    cartItems.map((item) => [
      lineKey(item.productId, item.variantId),
      item.quantity,
    ]),
  );
  const selectedQuantities =
    quantities ??
    (isCartCheckout
      ? cartQuantities
      : preselectedProduct && preselectedAvailable
        ? {
            [lineKey(preselectedProduct.id, preselectedVariant?.id)]: Math.min(
              maxOrderQuantity(preselectedProduct, preselectedVariant),
              Math.max(preselectedProduct.minOrderQuantity, directQuantity),
            ),
          }
        : {});
  const selected = Object.values(selectedQuantities).some(
    (quantity) => quantity > 0,
  );
  const selectableLines = (() => {
    if (isCartCheckout) {
      return cartItems
        .map((item) => {
          const product = productsById.get(item.productId);
          if (!product) return null;
          const variant = product.variants?.find(
            (v) => v.id === item.variantId,
          );
          return { product, variant };
        })
        .filter((entry): entry is { product: Product; variant: ProductVariant | undefined } => entry !== null);
    }
    const baseProducts = isBuyNow
      ? allProducts.filter((product) => product.slug === initialProduct)
      : allProducts;
    return baseProducts.flatMap<{
      product: Product;
      variant: ProductVariant | undefined;
    }>((product) => {
      if (product.variants && product.variants.length > 0) {
        const matchingVariants =
          isBuyNow && initialVariant
            ? product.variants.filter((v) => v.id === initialVariant)
            : product.variants;
        return matchingVariants.map((variant) => ({ product, variant }));
      }
      return [{ product, variant: undefined }];
    });
  })();
  const missingCartItems =
    isCartCheckout &&
    cartItems.some((item) => !productsById.has(item.productId));
  const invalidSelection = Object.entries(selectedQuantities).some(
    ([key, quantity]) => {
      if (quantity === 0) return false;
      const { productId, variantId } = parseLineKey(key);
      const product = productsById.get(productId);
      const variant = product?.variants?.find((v) => v.id === variantId);
      return (
        !product ||
        !isVariantAvailable(product, variant) ||
        quantity < product.minOrderQuantity ||
        quantity > maxOrderQuantity(product, variant)
      );
    },
  );
  const canSubmit =
    selected &&
    !missingCartItems &&
    !invalidSelection &&
    !products.isLoading &&
    !products.isError;

  const includesQuoteOnlyProduct = Object.entries(selectedQuantities).some(
    ([key, quantity]) => {
      if (quantity <= 0) return false;
      const { productId, variantId } = parseLineKey(key);
      const product = productsById.get(productId);
      if (!product) return false;
      const variant = product.variants?.find((v) => v.id === variantId);
      return (variant ? variant.priceKobo : product.priceKobo) === null;
    },
  );
  const canCheckout = selected && !includesQuoteOnlyProduct;
  const selectedTotalKobo = Object.entries(selectedQuantities).reduce(
    (total, [key, quantity]) => {
      if (quantity <= 0) return total;
      const { productId, variantId } = parseLineKey(key);
      const product = productsById.get(productId);
      if (!product) return total;
      const variant = product.variants?.find((v) => v.id === variantId);
      const unitPrice = (variant ? variant.priceKobo : product.priceKobo) ?? 0;
      return total + unitPrice * quantity;
    },
    0,
  );
  const maxPrepDays = Object.entries(selectedQuantities).reduce(
    (max, [key, quantity]) => {
      if (quantity <= 0) return max;
      const { productId } = parseLineKey(key);
      const product = productsById.get(productId);
      if (!product || !product.madeToOrder) return max;
      return Math.max(max, product.prepDays ?? 0);
    },
    0,
  );
  const selectedShipping =
    shippingOptions.find((option) => option.id === contact.shippingOption) ??
    shippingOptions[0];
  const orderGrandTotalKobo = selectedTotalKobo + selectedShipping.priceKobo;
  const minDeliveryDateIso = new Date(mountedAt + maxPrepDays * 86_400_000)
    .toISOString()
    .slice(0, 10);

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
        deliveryDate: contact.deliveryDate || undefined,
        shippingOption: contact.shippingOption || undefined,
        paymentMethod: canCheckout ? contact.paymentMethod : undefined,
        deliveryNotes: contact.deliveryNotes || undefined,
        customerNotes: contact.customerNotes || undefined,
        items: Object.entries(selectedQuantities)
          .filter(([, quantity]) => quantity > 0)
          .map(([key, quantity]) => {
            const { productId, variantId } = parseLineKey(key);
            return variantId
              ? { productId, variantId, quantity }
              : { productId, quantity };
          }),
      };
      return canCheckout
        ? productOrdersApi.checkout(body)
        : productOrdersApi.create(body);
    },
    onSuccess: (response) => {
      if ("order" in response) {
        if (isCartCheckout) clearCart();
        if (response.authorizationUrl) {
          window.location.assign(response.authorizationUrl);
          return;
        }
        setBankTransferResult({
          order: response.order,
          bankAccount: response.bankAccount ?? null,
        });
        return;
      }
      if (isCartCheckout) clearCart();
      setResult(response);
    },
  });

  if (isCartCheckout && !cartHydrated)
    return <Spinner label="Restoring your cart" />;
  if (bankTransferResult) {
    const { order, bankAccount } = bankTransferResult;
    if (transferConfirmed) {
      return (
        <section className="border-2 border-line bg-white p-6 brutal-shadow-sm sm:p-8">
          <CheckCircle2 className="size-10 text-emerald-700" aria-hidden />
          <p className="eyebrow mt-3">Transfer submitted</p>
          <h2 className="mt-2 text-3xl">We’re verifying your payment</h2>
          <p className="mt-3 text-sm text-muted">
            Thank you! Our team has been notified of your bank transfer for
            order <strong className="font-mono text-navy">{order.reference}</strong>{" "}
            ({formatKobo(order.quotedAmountKobo)}). Once confirmed, we’ll
            process your delivery.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              href={`/product-orders/track?reference=${encodeURIComponent(order.reference)}`}
              variant="gold"
            >
              Track this order
            </Button>
            <Button href="/products" variant="outline">
              Continue shopping
            </Button>
          </div>
        </section>
      );
    }

    return (
      <section className="border-2 border-line bg-white p-6 brutal-shadow-sm sm:p-8">
        <p className="eyebrow">Order placed · Bank transfer</p>
        <h2 className="mt-2 text-3xl">Complete your bank transfer</h2>
        <p className="mt-3 text-sm text-muted">
          Your stock has been reserved. Transfer the exact amount below and use
          your order reference as the payment narration, then click{" "}
          <strong className="text-navy">I have made this transfer</strong>.
        </p>

        <div className="mt-6 grid gap-4 border-2 border-navy bg-paper p-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase text-muted">
              Order reference (narration)
            </p>
            <p className="mt-1 font-mono text-xl font-black text-navy">
              {order.reference}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-muted">
              Amount to transfer
            </p>
            <p className="mt-1 font-serif text-2xl font-black text-navy">
              {formatKobo(order.quotedAmountKobo)}
            </p>
          </div>
        </div>

        {bankAccount ? (
          <div className="mt-6 space-y-3 border-2 border-line bg-white p-5">
            <h3 className="text-base font-black text-navy">
              Transfer destination
            </h3>
            <dl className="grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-muted">Bank name</dt>
                <dd className="font-semibold text-navy">{bankAccount.bankName}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Account name</dt>
                <dd className="font-semibold text-navy">
                  {bankAccount.accountName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Account number</dt>
                <dd className="flex items-center gap-2 font-mono font-bold text-navy">
                  <span>{bankAccount.accountNumber}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(
                        bankAccount.accountNumber,
                      );
                      setCopiedAccount(true);
                      toast.success("Account number copied");
                      setTimeout(() => setCopiedAccount(false), 2000);
                    }}
                    className="inline-flex items-center gap-1 border border-navy px-2 py-0.5 text-xs hover:bg-paper"
                  >
                    {copiedAccount ? (
                      <Check className="size-3.5" aria-hidden />
                    ) : (
                      <Copy className="size-3.5" aria-hidden />
                    )}
                    Copy
                  </button>
                </dd>
              </div>
            </dl>
          </div>
        ) : (
          <p className="mt-6 border-l-4 border-gold bg-paper p-4 text-sm text-muted">
            Our team will send you the bank transfer account details shortly via
            phone/email. Quote reference{" "}
            <strong className="font-mono text-navy">{order.reference}</strong>.
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            type="button"
            variant="gold"
            loading={confirmTransfer.isPending}
            onClick={() => confirmTransfer.mutate(order.reference)}
          >
            I have made this transfer
          </Button>
          <Button
            href={`/product-orders/track?reference=${encodeURIComponent(order.reference)}`}
            variant="outline"
          >
            Track this order
          </Button>
          <Button href="/products" variant="ghost">
            Continue shopping
          </Button>
        </div>
      </section>
    );
  }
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

  const updateQuantity = (
    product: Product,
    variant: ProductVariant | undefined,
    quantity: number,
  ) => {
    const maxQty = maxOrderQuantity(product, variant);
    const nextQuantity = Math.min(maxQty, Math.max(0, quantity));
    const key = lineKey(product.id, variant?.id);
    setQuantities((current) => ({
      ...(current ?? selectedQuantities),
      [key]: nextQuantity,
    }));
    if (isCartCheckout) setCartQuantity(product.id, nextQuantity, variant?.id);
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
        ) : selectableLines.length === 0 ? (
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
              {selectableLines.map(({ product, variant }) => {
                const key = lineKey(product.id, variant?.id);
                const quantity = selectedQuantities[key] ?? 0;
                const available = isVariantAvailable(product, variant);
                const maxQty = maxOrderQuantity(product, variant);
                const unitPrice = variant
                  ? variant.priceKobo
                  : product.priceKobo;
                const displayName = variant
                  ? `${product.name} (${variant.label})`
                  : product.name;
                return (
                  <li
                    key={key}
                    className="flex flex-wrap items-center justify-between gap-3 p-4"
                  >
                    <div>
                      <p className="font-medium text-navy">{displayName}</p>
                      <p className="text-sm text-muted">
                        {unitPrice !== null
                          ? `${formatKobo(unitPrice)}${!variant && product.unit ? ` / ${product.unit}` : ""}`
                          : "Price on request"}
                        {!available && " · Out of stock"}
                        {available &&
                          (product.madeToOrder && product.prepDays > 0
                            ? ` · Prepared fresh · Ready in ${product.prepDays} ${product.prepDays === 1 ? "day" : "days"}`
                            : " · In stock")}
                        {available &&
                          ` · Minimum order ${product.minOrderQuantity}`}
                      </p>
                    </div>
                    <div
                      className="flex items-center gap-2"
                      role="group"
                      aria-label={`Quantity of ${displayName}`}
                    >
                      <button
                        type="button"
                        aria-label={`Remove ${displayName}`}
                        disabled={quantity === 0}
                        onClick={() =>
                          updateQuantity(
                            product,
                            variant,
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
                        aria-label={`Add ${displayName}`}
                        disabled={!available || quantity >= maxQty}
                        onClick={() =>
                          updateQuantity(
                            product,
                            variant,
                            quantity === 0
                              ? product.minOrderQuantity
                              : Math.min(maxQty, quantity + 1),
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
              <div className="mt-4 space-y-2 border-b border-line pb-4 text-sm">
                <p className="flex justify-between text-muted">
                  <span>Items subtotal</span>
                  <span>{formatKobo(selectedTotalKobo)}</span>
                </p>
                <p className="flex justify-between text-muted">
                  <span>Shipping ({selectedShipping.label})</span>
                  <span>
                    {selectedShipping.priceKobo === 0
                      ? "Free"
                      : formatKobo(selectedShipping.priceKobo)}
                  </span>
                </p>
                <p className="flex justify-between border-t border-line pt-2 text-base font-semibold text-navy">
                  <span>Order total</span>
                  <span>{formatKobo(orderGrandTotalKobo)}</span>
                </p>
              </div>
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
          {!canCheckout
            ? "Request a quote"
            : contact.paymentMethod === "BANK_TRANSFER"
              ? "Place order for bank transfer"
              : "Pay with Paystack"}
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
            label={
              canCheckout && contact.paymentMethod === "PAYSTACK"
                ? "Email address"
                : "Email (optional)"
            }
            required={canCheckout && contact.paymentMethod === "PAYSTACK"}
            className="sm:col-span-2"
          >
            {(props) => (
              <Input
                type="email"
                autoComplete="email"
                required={canCheckout && contact.paymentMethod === "PAYSTACK"}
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
            label="Preferred delivery date"
            help={
              maxPrepDays > 0
                ? `Prepared fresh items require at least ${maxPrepDays} ${maxPrepDays === 1 ? "day" : "days"} preparation before delivery.`
                : "Optional — choose when you’d like to receive your order."
            }
            className="sm:col-span-2"
          >
            {(props) => (
              <Input
                type="date"
                min={minDeliveryDateIso}
                value={contact.deliveryDate}
                onChange={(event) =>
                  updateContact("deliveryDate", event.target.value)
                }
                {...props}
              />
            )}
          </Field>
          <div className="sm:col-span-2">
            <p className="mb-2 text-sm font-semibold text-navy">
              Select shipping option
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {shippingOptions.map((option) => {
                const active = contact.shippingOption === option.id;
                return (
                  <label
                    key={option.id}
                    className={`flex cursor-pointer items-start justify-between gap-3 border-2 p-3 text-sm transition-colors ${
                      active
                        ? "border-navy bg-gold/15 brutal-shadow-sm"
                        : "border-line bg-white hover:bg-paper"
                    }`}
                  >
                    <span className="flex items-start gap-2.5">
                      <input
                        type="radio"
                        name="shippingOption"
                        value={option.id}
                        checked={active}
                        onChange={() =>
                          updateContact("shippingOption", option.id)
                        }
                        className="mt-1 accent-[#071B3B]"
                      />
                      <span>
                        <span className="block font-bold text-navy">
                          {option.label}
                        </span>
                        <span className="block text-xs text-muted">
                          {option.description}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 font-bold text-navy">
                      {option.priceKobo === 0
                        ? "Free"
                        : formatKobo(option.priceKobo)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
          {canCheckout && (
            <div className="sm:col-span-2">
              <p className="mb-2 text-sm font-semibold text-navy">
                Payment method
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer items-start gap-3 border-2 p-3 text-sm transition-colors ${
                    contact.paymentMethod === "PAYSTACK"
                      ? "border-navy bg-gold/15 brutal-shadow-sm"
                      : "border-line bg-white hover:bg-paper"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="PAYSTACK"
                    checked={contact.paymentMethod === "PAYSTACK"}
                    onChange={() => updateContact("paymentMethod", "PAYSTACK")}
                    className="mt-1 accent-[#071B3B]"
                  />
                  <span>
                    <span className="flex items-center gap-1.5 font-bold text-navy">
                      <CreditCard className="size-4" aria-hidden />
                      Paystack
                    </span>
                    <span className="block text-xs text-muted">
                      Instant checkout with card, transfer, or USSD
                    </span>
                  </span>
                </label>
                <label
                  className={`flex cursor-pointer items-start gap-3 border-2 p-3 text-sm transition-colors ${
                    contact.paymentMethod === "BANK_TRANSFER"
                      ? "border-navy bg-gold/15 brutal-shadow-sm"
                      : "border-line bg-white hover:bg-paper"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="BANK_TRANSFER"
                    checked={contact.paymentMethod === "BANK_TRANSFER"}
                    onChange={() =>
                      updateContact("paymentMethod", "BANK_TRANSFER")
                    }
                    className="mt-1 accent-[#071B3B]"
                  />
                  <span>
                    <span className="flex items-center gap-1.5 font-bold text-navy">
                      <Building2 className="size-4" aria-hidden />
                      Bank transfer
                    </span>
                    <span className="block text-xs text-muted">
                      Transfer directly to our company bank account
                    </span>
                  </span>
                </label>
              </div>
            </div>
          )}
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
