"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { use } from "react";
import { CustomerAccountNav } from "@/components/account/customer-account-nav";
import { RequireAuth } from "@/components/require-auth";
import { ErrorState, Skeleton, StatusBadge } from "@/components/ui";
import { ApiError } from "@/lib/api/client";
import { productOrdersApi } from "@/lib/api/modules/product-orders.api";
import { fmtDateTime, formatKobo } from "@/lib/format";

function ProductOrderDetail({ reference }: { reference: string }) {
  const order = useQuery({
    queryKey: ["my-product-order", reference],
    queryFn: () => productOrdersApi.myGet(reference),
  });

  return (
    <div className="container-x py-10 lg:py-14">
      <CustomerAccountNav />
      <Link
        href="/account/product-orders"
        className="text-sm font-bold text-navy underline underline-offset-4"
      >
        All product requests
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
              <p className="text-sm text-muted">Product request</p>
              <h1 className="mt-1 font-mono text-2xl font-black text-navy">
                {order.data!.reference}
              </h1>
              <p className="mt-2 text-sm text-muted">
                Submitted {fmtDateTime(order.data!.createdAt)}
              </p>
            </div>
            <StatusBadge status={order.data!.status} />
          </header>
          <div className="p-5 sm:p-7">
            <h2 className="text-lg font-bold">Requested items</h2>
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
            <p className="mt-4 flex justify-between gap-4">
              <span className="font-semibold">Confirmed quote</span>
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
              {order.data!.deliveryNotes && (
                <p className="mt-2 text-sm text-muted">
                  Note: {order.data!.deliveryNotes}
                </p>
              )}
            </div>
            <p className="mt-6 border-t border-line pt-4 text-sm text-muted">
              This request is not a purchase. We’ll confirm availability,
              pricing, delivery, and next steps with you before payment.
            </p>
          </div>
        </article>
      )}
    </div>
  );
}

export default function Page({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = use(params);
  return (
    <RequireAuth roles={["CUSTOMER"]} loginPath="/account/login">
      <ProductOrderDetail reference={reference} />
    </RequireAuth>
  );
}
