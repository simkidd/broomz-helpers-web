"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { use } from "react";
import { BookingView } from "@/components/booking/booking-view";
import { RequireAuth } from "@/components/require-auth";
import { CustomerAccountNav } from "@/components/account/customer-account-nav";
import { ErrorState, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api/client";
import { bookingsApi } from "@/lib/api/modules/bookings.api";

function Detail({ reference }: { reference: string }) {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["my-booking", reference],
    queryFn: () => bookingsApi.myGet(reference),
  });
  return (
    <div className="container-x py-12 lg:py-16">
      <div className="mx-auto max-w-4xl">
        <CustomerAccountNav />
        <Link
          href="/account/bookings"
          className="text-sm font-medium text-navy underline"
        >
          ← All bookings
        </Link>
        <div className="mt-6">
          {q.isLoading ? (
            <Spinner label="Loading booking" />
          ) : q.isError ? (
            <ErrorState
              title={
                (q.error as ApiError).status === 404
                  ? "Booking not found"
                  : "Couldn’t load this booking"
              }
              message={(q.error as ApiError).message}
              onRetry={() => q.refetch()}
            />
          ) : (
            <BookingView
              booking={q.data!}
              onChanged={(b) => qc.setQueryData(["my-booking", reference], b)}
            />
          )}
        </div>
      </div>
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
      <Detail reference={reference} />
    </RequireAuth>
  );
}
