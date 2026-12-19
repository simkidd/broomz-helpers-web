"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ArrowRight, CalendarDays, PackageCheck, UserRound } from "lucide-react";
import { RequireAuth } from "@/components/require-auth";
import { CustomerAccountNav } from "@/components/account/customer-account-nav";
import { Button, EmptyState, ErrorState, Skeleton, StatusBadge } from "@/components/ui";
import { useUser } from "@/hooks/use-user";
import { bookingsApi } from "@/lib/api/modules/bookings.api";
import { productOrdersApi } from "@/lib/api/modules/product-orders.api";
import { ApiError } from "@/lib/api/client";
import { fmtDateTime } from "@/lib/format";

function AccountOverview() {
  const { user, logout } = useUser();
  const bookings = useQuery({
    queryKey: ["my-bookings", "overview", 1],
    queryFn: () => bookingsApi.myList({ page: 1, limit: 5 }),
  });
  const productOrders = useQuery({
    queryKey: ["my-product-orders", "overview", 1],
    queryFn: () => productOrdersApi.myList({ page: 1, limit: 5 }),
  });

  const recent = [
    ...(bookings.data?.data ?? []).map((booking) => ({
      id: booking.id,
      reference: booking.reference,
      label: booking.service.name,
      status: booking.status,
      createdAt: booking.createdAt,
      href: `/account/bookings/${booking.reference}`,
    })),
    ...(productOrders.data?.data ?? []).map((order) => ({
      id: order.id,
      reference: order.reference,
      label: "Product request",
      status: order.status,
      createdAt: order.createdAt,
      href: `/account/product-orders/${order.reference}`,
    })),
  ]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 5);

  return (
    <div className="container-x py-10 lg:py-14">
      <CustomerAccountNav />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Customer account</p>
          <h1 className="mt-1 text-4xl">Welcome, {user?.firstName}</h1>
          <p className="mt-2 text-muted">
            Manage service bookings, product requests, and your details.
          </p>
        </div>
        <Button variant="outline" onClick={() => void logout()}>
          Sign out
        </Button>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Link
          href="/account/bookings"
          className="group border-2 border-line bg-white p-5 transition-colors hover:bg-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <CalendarDays className="size-6 text-gold-dark" aria-hidden />
          <p className="mt-4 text-sm text-muted">Service bookings</p>
          <p className="mt-1 text-3xl font-black text-navy">
            {bookings.data?.meta.total ?? (bookings.isLoading ? "—" : 0)}
          </p>
          <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-navy">
            View bookings <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </span>
        </Link>
        <Link
          href="/account/product-orders"
          className="group border-2 border-line bg-white p-5 transition-colors hover:bg-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <PackageCheck className="size-6 text-gold-dark" aria-hidden />
          <p className="mt-4 text-sm text-muted">Product requests</p>
          <p className="mt-1 text-3xl font-black text-navy">
            {productOrders.data?.meta.total ?? (productOrders.isLoading ? "—" : 0)}
          </p>
          <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-navy">
            Track requests <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </span>
        </Link>
        <Link
          href="/account/profile"
          className="group border-2 border-line bg-white p-5 transition-colors hover:bg-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <UserRound className="size-6 text-gold-dark" aria-hidden />
          <p className="mt-4 text-sm text-muted">Account details</p>
          <p className="mt-1 text-lg font-bold text-navy">{user?.email}</p>
          <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-navy">
            Manage profile <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </span>
        </Link>
      </div>

      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl">Recent activity</h2>
            <p className="mt-1 text-sm text-muted">
              Your latest bookings and product requests.
            </p>
          </div>
          <div className="flex gap-3 text-sm font-bold">
            <Link href="/booking" className="text-navy underline underline-offset-4">
              Book a service
            </Link>
            <Link href="/products" className="text-navy underline underline-offset-4">
              Browse products
            </Link>
          </div>
        </div>
        {bookings.isError || productOrders.isError ? (
          <ErrorState
            title="Couldn’t load your recent activity"
            message={
              (bookings.error as ApiError | null)?.message ??
              (productOrders.error as ApiError | null)?.message
            }
            onRetry={() => {
              void bookings.refetch();
              void productOrders.refetch();
            }}
          />
        ) : bookings.isLoading || productOrders.isLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-20" />
            ))}
          </div>
        ) : recent.length === 0 ? (
          <EmptyState
            title="No activity yet"
            message="Your bookings and product requests will appear here."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Button href="/booking" variant="gold">Book a service</Button>
                <Button href="/products" variant="outline">Browse products</Button>
              </div>
            }
          />
        ) : (
          <ul className="divide-y divide-line border-y border-line bg-white">
            {recent.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-paper"
                >
                  <div>
                    <p className="font-bold text-navy">{item.label}</p>
                    <p className="mt-1 text-sm text-muted">
                      {item.reference} · {fmtDateTime(item.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function Page() {
  return (
    <RequireAuth roles={["CUSTOMER"]} loginPath="/account/login">
      <AccountOverview />
    </RequireAuth>
  );
}
