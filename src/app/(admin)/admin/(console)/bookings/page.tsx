"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AdminTitle } from "@/components/admin/shell";
import { BookingDetailDialog } from "@/components/admin/booking-detail";
import { SearchBox, TableWrap, Td, Th } from "@/components/admin/search-box";
import { useAdminList } from "@/components/admin/use-list";
import {
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  Select,
  Skeleton,
  StatusBadge,
} from "@/components/ui";
import { servicesApi } from "@/lib/api/modules/services.api";
import type { AdminBooking, BookingStatus } from "@/lib/api/types";
import { fmtDateTime, formatKobo, titleCase } from "@/lib/format";

const STATUSES: BookingStatus[] = [
  "PENDING",
  "UNDER_REVIEW",
  "AWAITING_QUOTE",
  "AWAITING_PAYMENT",
  "CONFIRMED",
  "ASSIGNED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
];

export default function BookingsPage() {
  const [status, setStatus] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState("createdAt:desc");
  const [open, setOpen] = useState<string | null>(null);
  const [sortBy, sortOrder] = sort.split(":");
  const list = useAdminList<AdminBooking>("admin-bookings", "/admin/bookings", {
    status: status || undefined,
    serviceId: serviceId || undefined,
    from: from || undefined,
    to: to || undefined,
    sortBy,
    sortOrder,
  });
  const services = useQuery({
    queryKey: ["services-admin-min"],
    queryFn: () => servicesApi.adminList({ limit: 100 }),
  });

  return (
    <>
      <AdminTitle title="Bookings">
        <SearchBox
          value={list.search}
          onChange={list.setSearch}
          placeholder="Reference, name, phone…"
        />
      </AdminTitle>
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            list.resetPage();
          }}
          className="w-full min-w-0"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {titleCase(s)}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Filter by service"
          value={serviceId}
          onChange={(e) => {
            setServiceId(e.target.value);
            list.resetPage();
          }}
          className="w-full min-w-0"
        >
          <option value="">All services</option>
          {services.data?.data.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
        <Input
          type="date"
          aria-label="Scheduled from"
          value={from}
          onChange={(e) => {
            setFrom(e.target.value);
            list.resetPage();
          }}
          className="w-full min-w-0"
        />
        <Input
          type="date"
          aria-label="Scheduled to"
          value={to}
          onChange={(e) => {
            setTo(e.target.value);
            list.resetPage();
          }}
          className="w-full min-w-0"
        />
        <Select
          aria-label="Sort"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="w-full min-w-0"
        >
          <option value="createdAt:desc">Newest first</option>
          <option value="createdAt:asc">Oldest first</option>
          <option value="scheduledStart:asc">Scheduled: soonest</option>
          <option value="scheduledStart:desc">Scheduled: latest</option>
        </Select>
      </div>
      {list.isError ? (
        <ErrorState
          title="Couldn’t load bookings"
          message={(list.error as Error).message}
          onRetry={() => list.refetch()}
        />
      ) : list.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
      ) : list.data!.data.length === 0 ? (
        <EmptyState
          title="No bookings found"
          message="Try changing the filters or search."
        />
      ) : (
        <>
          <TableWrap>
            <thead>
              <tr>
                <Th>Reference</Th>
                <Th>Customer</Th>
                <Th>Service</Th>
                <Th>Scheduled</Th>
                <Th>Status</Th>
                <Th className="text-right">Quote / paid</Th>
              </tr>
            </thead>
            <tbody>
              {list.data!.data.map((b) => (
                <tr
                  key={b.id}
                  tabIndex={0}
                  className="cursor-pointer hover:bg-paper focus:bg-paper"
                  onClick={() => setOpen(b.id)}
                  onKeyDown={(e) => e.key === "Enter" && setOpen(b.id)}
                >
                  <Td className="font-mono text-xs font-bold">{b.reference}</Td>
                  <Td>
                    {b.contactName}
                    <span className="block text-xs text-muted">
                      {b.contactPhone}
                    </span>
                  </Td>
                  <Td>{b.service.name}</Td>
                  <Td>
                    {b.scheduledStart ? fmtDateTime(b.scheduledStart) : "—"}
                  </Td>
                  <Td>
                    <StatusBadge status={b.status} />
                    {b.assignments.length > 0 && (
                      <span className="mt-1 block text-xs text-muted">
                        {b.assignments
                          .map((a) => a.staffProfile.user.firstName)
                          .join(", ")}
                      </span>
                    )}
                  </Td>
                  <Td className="text-right tabular-nums">
                    {formatKobo(b.quotedAmountKobo)}
                    <span className="block text-xs text-muted">
                      paid {formatKobo(b.amountPaidKobo)}
                    </span>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <div className="mt-4">
            <Pagination meta={list.data!.meta} onPage={list.setPage} />
          </div>
        </>
      )}
      <BookingDetailDialog id={open} onClose={() => setOpen(null)} />
    </>
  );
}
