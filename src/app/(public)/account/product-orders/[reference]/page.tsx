"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { use } from "react";
import { Button, ErrorState, Skeleton, StatusBadge } from "@/components/ui";
import { ApiError } from "@/lib/api/client";
import { productOrdersApi } from "@/lib/api/modules/product-orders.api";
import {
  fmtDate,
  fmtDateTime,
  formatKobo,
  productOrderStatusLabel,
  titleCase,
} from "@/lib/format";

function ProductOrderDetail({ reference }: { reference: string }) {
  const order = useQuery({
    queryKey: ["my-product-order", reference],
    queryFn: () => productOrdersApi.myGet(reference),
  });

  return (
    <>
      <Link
        href="/account/product-orders"
        className="text-sm font-bold text-navy underline underline-offset-4"
      >
        All product orders
      </Link>
      {order.isLoading ? (
        <div className="mt-6 space-y-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-64" />
        </div>
      ) : order.isError ? (
        <div className="mt-6">
          <ErrorState
            title={
              (order.error as ApiError).status === 404
                ? "Product request not found"
                : "Couldn’t load this product request"
            }
            message={(order.error as ApiError).message}
            onRetry={() => void order.refetch()}
          />
        </div>
      ) : (
        <article className="mt-6 max-w-3xl border-2 border-line bg-white">
          <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-line p-5 sm:p-7">
            <div>
              <p className="text-sm text-muted">Product order</p>
              <h1 className="mt-1 font-mono text-2xl font-black text-navy">
                {order.data!.reference}
              </h1>
              <p className="mt-2 text-sm text-muted">
                Submitted {fmtDateTime(order.data!.createdAt)}
              </p>
            </div>
            <StatusBadge
              status={order.data!.status}
              label={productOrderStatusLabel(
                order.data!.status,
                order.data!.paymentStatus,
              )}
            />
          </header>
          <div className="p-5 sm:p-7">
            {order.data!.paymentStatus === "PENDING" &&
              order.data!.paymentUrl && (
                <Button
                  href={order.data!.paymentUrl}
                  variant="gold"
                  className="mb-5"
                >
                  Continue to payment
                </Button>
              )}
            <h2 className="text-lg font-bold">Items</h2>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {order.data!.items.map((item, index) => (
                <li
                  key={`${item.description}-${index}`}
                  className="flex justify-between gap-4 py-3 text-sm"
                >
                  <span>{item.description} × {item.quantity}</span>
                  <span>{formatKobo(item.totalKobo)}</span>
                </li>
              ))}
            </ul>
            {order.data!.shippingOption && (
              <p className="mt-3 flex justify-between gap-4 text-sm text-muted">
                <span>
                  Shipping ({titleCase(order.data!.shippingOption.replaceAll("_", " "))})
                </span>
                <span>
                  {order.data!.shippingKobo === 0
                    ? "Free"
                    : formatKobo(order.data!.shippingKobo)}
                </span>
              </p>
            )}
            <p className="mt-4 flex justify-between gap-4">
              <span className="font-semibold">
                {order.data!.paymentStatus ? "Order total" : "Final quote"}
              </span>
              <strong>
                {order.data!.quotedAmountKobo === null
                  ? "Not available yet"
                  : formatKobo(order.data!.quotedAmountKobo)}
              </strong>
            </p>
            <div className="mt-6 border-t border-line pt-5">
              <h2 className="text-lg font-bold">Delivery details</h2>
              <p className="mt-2 text-sm">
                {order.data!.deliveryAddress ?? "Address not provided"}
                {[order.data!.deliveryCity, order.data!.deliveryState]
                  .filter(Boolean)
                  .map((part) => `, ${part}`)
                  .join("")}
              </p>
              {order.data!.deliveryDate && (
                <p className="mt-2 text-sm text-muted">
                  Preferred delivery date: {fmtDate(order.data!.deliveryDate)}
                </p>
              )}
              {order.data!.deliveryNotes && (
                <p className="mt-2 text-sm text-muted">
                  Note: {order.data!.deliveryNotes}
                </p>
              )}
            </div>
            {order.data!.paymentStatus ? (
              <p className="mt-2 text-sm text-muted">
                Payment:{" "}
                {order.data!.paymentStatus === "SUCCESS"
                  ? "received"
                  : titleCase(order.data!.paymentStatus.replaceAll("_", " "))}
                {order.data!.amountRefundedKobo > 0 &&
                  ` · Refunded ${formatKobo(order.data!.amountRefundedKobo)}`}
              </p>
            ) : (
              <p className="mt-6 border-t border-line pt-4 text-sm text-muted">
                This is a quote request, not a purchase. We’ll contact you
                about pricing and next steps.
              </p>
            )}
          </div>
        </article>
      )}
    </>
  );
}

export default function Page({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = use(params);
  return <ProductOrderDetail reference={reference} />;
}
