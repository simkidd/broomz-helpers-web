"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { AdminTitle } from "@/components/admin/shell";
import { BookingDetailDialog } from "@/components/admin/booking-detail";
import { SearchBox, TableWrap, Td, Th } from "@/components/admin/search-box";
import { useAdminList } from "@/components/admin/use-list";
import {
  Button,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  Pagination,
  Skeleton,
  Spinner,
  StatusBadge,
  Textarea,
} from "@/components/ui";
import { ApiError } from "@/lib/api/client";
import { adminApi } from "@/lib/api/modules/admin.api";
import type { Customer } from "@/lib/api/types";
import { fmtDate, formatKobo } from "@/lib/format";

interface CustomerDetail extends Customer {
  bookings: {
    id: string;
    reference: string;
    status: string;
    scheduledStart: string | null;
    quotedAmountKobo: number | null;
    amountPaidKobo: number;
    service: { name: string };
  }[];
}

export default function CustomersPage() {
  const list = useAdminList<Customer>("admin-customers", "/admin/customers");
  const [open, setOpen] = useState<string | null>(null);
  const [booking, setBooking] = useState<string | null>(null);
  return (
    <>
      <AdminTitle title="Customers">
        <SearchBox
          value={list.search}
          onChange={list.setSearch}
          placeholder="Name, phone, email…"
        />
      </AdminTitle>
      {list.isError ? (
        <ErrorState
          title="Couldn’t load customers"
          onRetry={() => list.refetch()}
        />
      ) : list.isLoading ? (
        <Skeleton className="h-48" />
      ) : list.data!.data.length === 0 ? (
        <EmptyState
          title="No customers yet"
          message="Customers appear here when they book or register."
        />
      ) : (
        <>
          <TableWrap>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Phone</Th>
                <Th>Email</Th>
                <Th>Account</Th>
                <Th className="text-right">Bookings</Th>
                <Th>Since</Th>
              </tr>
            </thead>
            <tbody>
              {list.data!.data.map((c) => (
                <tr
                  key={c.id}
                  tabIndex={0}
                  className="cursor-pointer hover:bg-paper"
                  onClick={() => setOpen(c.id)}
                  onKeyDown={(e) => e.key === "Enter" && setOpen(c.id)}
                >
                  <Td className="font-medium text-navy">{c.fullName}</Td>
                  <Td>{c.phone}</Td>
                  <Td>{c.email ?? "—"}</Td>
                  <Td>{c.hasAccount ? "Registered" : "Guest"}</Td>
                  <Td className="text-right tabular-nums">{c.bookingCount}</Td>
                  <Td>{fmtDate(c.createdAt)}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <div className="mt-4">
            <Pagination meta={list.data!.meta} onPage={list.setPage} />
          </div>
        </>
      )}
      <Dialog open={!!open} onClose={() => setOpen(null)} title="Customer" wide>
        {open && <Detail id={open} onBooking={setBooking} />}
      </Dialog>
      <BookingDetailDialog id={booking} onClose={() => setBooking(null)} />
    </>
  );
}

function Detail({
  id,
  onBooking,
}: {
  id: string;
  onBooking: (id: string) => void;
}) {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["customer", id],
    queryFn: () => adminApi.customerGet(id) as Promise<CustomerDetail>,
  });
  const [notes, setNotes] = useState<string | null>(null);
  const save = useMutation({
    mutationFn: () => adminApi.customerUpdate(id, { notes }),
    onSuccess: () => {
      toast.success("Saved");
      void qc.invalidateQueries({ queryKey: ["customer", id] });
    },
    onError: (e: ApiError) => toast.error(e.message),
  });
  if (q.isLoading) return <Spinner />;
  if (!q.data) return <ErrorState title="Couldn’t load customer" />;
  const c = q.data;
  return (
    <div className="space-y-5">
      <div>
        <p className="font-serif text-2xl text-navy">{c.fullName}</p>
        <p className="text-sm text-muted">
          {c.phone}
          {c.email && ` · ${c.email}`} ·{" "}
          {c.hasAccount ? "Registered account" : "Guest"}
        </p>
      </div>
      <Field label="Internal notes">
        {(p) => (
          <Textarea
            rows={3}
            value={notes ?? c.notes ?? ""}
            onChange={(e) => setNotes(e.target.value)}
            {...p}
          />
        )}
      </Field>
      <Button
        variant="outline"
        size="sm"
        disabled={notes === null}
        loading={save.isPending}
        onClick={() => save.mutate()}
      >
        Save notes
      </Button>
      <section>
        <h3 className="mb-2 text-lg">Bookings</h3>
        <ul className="divide-y divide-line border-y border-line text-sm">
          {c.bookings.map((b) => (
            <li key={b.id}>
              <button
                className="flex w-full flex-wrap items-center justify-between gap-2 py-2 text-left hover:bg-paper"
                onClick={() => onBooking(b.id)}
              >
                <span>
                  <span className="font-mono text-xs font-bold">
                    {b.reference}
                  </span>{" "}
                  · {b.service.name}
                </span>
                <span className="flex items-center gap-3 text-muted">
                  {formatKobo(b.quotedAmountKobo)}
                  <StatusBadge status={b.status} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
