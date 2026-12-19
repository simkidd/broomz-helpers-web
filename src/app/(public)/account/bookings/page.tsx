"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import {
  Button,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Pagination,
  Skeleton,
  StatusBadge,
} from "@/components/ui";
import { RequireAuth } from "@/components/require-auth";
import { CustomerAccountNav } from "@/components/account/customer-account-nav";
import { ApiError } from "@/lib/api/client";
import { bookingsApi } from "@/lib/api/modules/bookings.api";
import { useUser } from "@/hooks/use-user";

import { fmtDate, formatKobo } from "@/lib/format";

const claimSchema = z.object({
  reference: z.string().trim().min(5, "Enter the booking reference"),
  contact: z.string().trim().min(5, "Enter the phone or email used"),
});

function MyBookings() {
  const { user, logout } = useUser();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const list = useQuery({
    queryKey: ["my-bookings", page],
    queryFn: () => bookingsApi.myList({ page, limit: 10 }),
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(claimSchema),
    defaultValues: { reference: "", contact: "" },
  });
  const claim = useMutation({
    mutationFn: (v: z.infer<typeof claimSchema>) => bookingsApi.claim(v),
    onSuccess: () => {
      toast.success("Booking added to your account");
      reset();
      void qc.invalidateQueries({ queryKey: ["my-bookings"] });
    },
    onError: (e: ApiError) => toast.error(e.message),
  });
  return (
    <div className="container-x py-12 lg:py-16">
      <CustomerAccountNav />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">My account</p>
          <h1 className="mt-1 text-4xl">My bookings</h1>
          <p className="mt-1 text-muted">{user?.email}</p>
        </div>
        <div className="flex gap-3">
          <Button href="/booking" variant="gold">
            New booking
          </Button>
          <Button variant="outline" onClick={() => void logout()}>
            Sign out
          </Button>
        </div>
      </div>
      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {list.isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          ) : list.isError ? (
            <ErrorState
              title="Couldn’t load your bookings"
              message={(list.error as ApiError).message}
              onRetry={() => list.refetch()}
            />
          ) : list.data!.data.length === 0 ? (
            <EmptyState
              title="No bookings yet"
              message="When you book a service while signed in, it appears here."
              action={
                <Button href="/booking" variant="gold">
                  Book a service
                </Button>
              }
            />
          ) : (
            <>
              <ul className="divide-y divide-line border-y border-line bg-white">
                {list.data!.data.map((b) => (
                  <li key={b.id}>
                    <Link
                      href={`/account/bookings/${b.reference}`}
                      className="flex flex-wrap items-center justify-between gap-3 p-5 hover:bg-paper"
                    >
                      <div>
                        <p className="font-mono text-sm font-bold text-navy">
                          {b.reference}
                        </p>
                        <p className="font-serif text-lg">{b.service.name}</p>
                        <p className="text-sm text-muted">
                          {b.scheduledStart
                            ? fmtDate(b.scheduledStart)
                            : "No time slot"}{" "}
                          ·{" "}
                          {b.quotedAmountKobo !== null
                            ? formatKobo(b.quotedAmountKobo)
                            : "Quote pending"}
                        </p>
                      </div>
                      <StatusBadge status={b.status} />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-4">
                <Pagination meta={list.data!.meta} onPage={setPage} />
              </div>
            </>
          )}
        </div>
        <aside className="lg:col-span-4">
          <form
            noValidate
            onSubmit={handleSubmit((v) => claim.mutate(v))}
            className="space-y-4 border border-line bg-white p-5"
          >
            <h2 className="text-lg">Booked as a guest before?</h2>
            <p className="text-sm text-muted">
              Add an earlier booking to your account using its reference and the
              phone or email you used.
            </p>
            <Field label="Booking reference" error={errors.reference?.message}>
              {(p) => <Input {...p} {...register("reference")} />}
            </Field>
            <Field label="Phone or email used" error={errors.contact?.message}>
              {(p) => <Input {...p} {...register("contact")} />}
            </Field>
            <Button type="submit" variant="outline" loading={claim.isPending}>
              Add booking
            </Button>
          </form>
        </aside>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <RequireAuth roles={["CUSTOMER"]} loginPath="/account/login">
      <MyBookings />
    </RequireAuth>
  );
}
