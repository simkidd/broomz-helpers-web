"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { CustomerAccountNav } from "@/components/account/customer-account-nav";
import { RequireAuth } from "@/components/require-auth";
import {
  Button,
  EmptyState,
  ErrorState,
  Pagination,
  Skeleton,
  StatusBadge,
} from "@/components/ui";
import { ApiError } from "@/lib/api/client";
import { productOrdersApi } from "@/lib/api/modules/product-orders.api";
import { fmtDateTime, formatKobo } from "@/lib/format";

function MyProductOrders() {
  const [page, setPage] = useState(1);
  const orders = useQuery({
    queryKey: ["my-product-orders", page],
    queryFn: () => productOrdersApi.myList({ page, limit: 10 }),
  });

  return (
    <div className="container-x py-10 lg:py-14">
      <CustomerAccountNav />
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Customer account</p>
          <h1 className="mt-1 text-4xl">Product requests</h1>
          <p className="mt-2 text-muted">
            Review request progress, quoted totals, and delivery details.
          </p>
        </div>
        <Button href="/products" variant="gold">Browse products</Button>
      </header>
      {orders.isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((index) => <Skeleton key={index} className="h-24" />)}
        </div>
      ) : orders.isError ? (
        <ErrorState
          title="Couldn’t load product requests"
          message={(orders.error as ApiError).message}
          onRetry={() => void orders.refetch()}
        />
      ) : orders.data!.data.length === 0 ? (
        <EmptyState
          title="No product requests yet"
          message="Requests you make while signed in will appear here. Guest requests can still be tracked with their reference."
          action={<Button href="/products" variant="gold">Browse products</Button>}
        />
      ) : (
        <>
          <ul className="divide-y divide-line border-y border-line bg-white">
            {orders.data!.data.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/account/product-orders/${order.reference}`}
                  className="flex flex-wrap items-center justify-between gap-4 p-5 hover:bg-paper"
                >
                  <div>
                    <p className="font-mono text-sm font-bold text-navy">
                      {order.reference}
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      Submitted {fmtDateTime(order.createdAt)} ·{" "}
                      {order.items.length} {order.items.length === 1 ? "item" : "items"}
                    </p>
                    <p className="mt-2 text-sm font-semibold">
                      {order.quotedAmountKobo === null
                        ? "Quote pending"
                        : formatKobo(order.quotedAmountKobo)}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <Pagination meta={orders.data!.meta} onPage={setPage} />
          </div>
        </>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <RequireAuth roles={["CUSTOMER"]} loginPath="/account/login">
      <MyProductOrders />
    </RequireAuth>
  );
}
