"use client";

import { useMutation } from "@tanstack/react-query";
import { Button, Field, Input, StatusBadge } from "@/components/ui";
import { productOrdersApi } from "@/lib/api/modules/product-orders.api";
import { formatKobo, fmtDateTime, titleCase } from "@/lib/format";

export function ProductOrderTrackForm() {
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
        <Field label="Order request reference" required>
          {(props) => (
            <Input
              name="reference"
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
            Find request
          </Button>
        </div>
      </form>

      {lookup.data && (
        <section className="border-t border-line pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-muted">Order request</p>
              <p className="font-mono text-xl font-bold text-navy">
                {lookup.data.reference}
              </p>
            </div>
            <StatusBadge status={lookup.data.status} />
          </div>
          <p className="mt-2 text-sm text-muted">
            Submitted {fmtDateTime(lookup.data.createdAt)} ·{" "}
            {titleCase(lookup.data.status.replaceAll("_", " "))}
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
          <p className="mt-4 text-sm">
            Final total:{" "}
            <strong>
              {lookup.data.quotedAmountKobo === null
                ? "To be confirmed"
                : formatKobo(lookup.data.quotedAmountKobo)}
            </strong>
          </p>
          <p className="mt-3 text-sm text-muted">
            This request is not a purchase. We’ll contact you to confirm
            availability, final price, and next steps before payment.
          </p>
        </section>
      )}
    </div>
  );
}
