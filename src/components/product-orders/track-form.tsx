"use client";

import { useMutation } from "@tanstack/react-query";
import { Button, Field, Input, StatusBadge } from "@/components/ui";
import { productOrdersApi } from "@/lib/api/modules/product-orders.api";
import {
  formatKobo,
  fmtDate,
  fmtDateTime,
  productOrderStatusLabel,
  titleCase,
} from "@/lib/format";

export function ProductOrderTrackForm({
  initialReference,
}: {
  initialReference?: string;
}) {
  const lookup = useMutation({
    mutationFn: productOrdersApi.lookup,
  });

  return (
    <div className="space-y-8">
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          lookup.mutate({
            reference: String(form.get("reference") ?? ""),
            contact: String(form.get("contact") ?? ""),
          });
        }}
      >
        <Field label="Order reference" required>
          {(props) => (
            <Input
              name="reference"
              defaultValue={initialReference}
              placeholder="BHO-261218-AB12C"
              required
              autoCapitalize="characters"
              {...props}
            />
          )}
        </Field>
        <Field label="Phone or email used on the request" required>
          {(props) => (
            <Input name="contact" required minLength={5} {...props} />
          )}
        </Field>
        {lookup.isError && (
          <p role="alert" className="text-sm text-red-700 sm:col-span-2">
            {lookup.error instanceof Error
              ? lookup.error.message
              : "We couldn’t find that request."}
          </p>
        )}
        <div className="sm:col-span-2">
          <Button type="submit" variant="gold" loading={lookup.isPending}>
            View order
          </Button>
        </div>
      </form>

      {lookup.data && (
        <section className="border-t border-line pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-muted">Product order</p>
              <p className="font-mono text-xl font-bold text-navy">
                {lookup.data.reference}
              </p>
            </div>
            <StatusBadge
              status={lookup.data.status}
              label={productOrderStatusLabel(
                lookup.data.status,
                lookup.data.paymentStatus,
              )}
            />
          </div>
          <p className="mt-2 text-sm text-muted">
            Submitted {fmtDateTime(lookup.data.createdAt)} ·{" "}
            {productOrderStatusLabel(
              lookup.data.status,
              lookup.data.paymentStatus,
            )}
          </p>
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {lookup.data.items.map((item, index) => (
              <li
                key={`${item.description}-${index}`}
                className="flex justify-between gap-4 py-3 text-sm"
              >
                <span>
                  {item.description} × {item.quantity}
                </span>
                <span>{formatKobo(item.totalKobo)}</span>
              </li>
            ))}
          </ul>
          {lookup.data.shippingKobo > 0 && (
            <p className="mt-3 text-sm text-muted">
              Shipping{lookup.data.shippingOption ? ` (${titleCase(lookup.data.shippingOption.replaceAll("_", " "))})` : ""}:{" "}
              <strong className="text-navy">{formatKobo(lookup.data.shippingKobo)}</strong>
            </p>
          )}
          {lookup.data.deliveryDate && (
            <p className="mt-2 text-sm text-muted">
              Preferred delivery date:{" "}
              <strong className="text-navy">{fmtDate(lookup.data.deliveryDate)}</strong>
            </p>
          )}
          <p className="mt-4 text-sm">
            {lookup.data.paymentStatus ? "Order total:" : "Final quote:"}{" "}
            <strong>
              {lookup.data.quotedAmountKobo === null
                ? "To be confirmed"
                : formatKobo(lookup.data.quotedAmountKobo)}
            </strong>
          </p>
          {lookup.data.paymentStatus && (
            <p className="mt-2 text-sm">
              Payment:{" "}
              {lookup.data.paymentStatus === "SUCCESS"
                ? "received"
                : titleCase(lookup.data.paymentStatus.replaceAll("_", " "))}
              {lookup.data.amountRefundedKobo > 0 &&
                ` · Refunded ${formatKobo(lookup.data.amountRefundedKobo)}`}
            </p>
          )}
          <p className="mt-3 text-sm text-muted">
            {lookup.data.paymentStatus
              ? "Your order is being processed."
              : "This is a quote request, not a purchase. We’ll contact you about the final price and next steps."}
          </p>
          {lookup.data.paymentStatus === "PENDING" && lookup.data.paymentUrl && (
            <Button href={lookup.data.paymentUrl} variant="gold" className="mt-4">
              Continue to payment
            </Button>
          )}
        </section>
      )}
    </div>
  );
}
