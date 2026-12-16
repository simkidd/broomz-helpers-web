'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AdminTitle } from '@/components/admin/shell';
import { BookingDetailDialog } from '@/components/admin/booking-detail';
import { Td, TableWrap, Th } from '@/components/admin/search-box';
import { ErrorState, Skeleton, StatusBadge } from '@/components/ui';
import { adminApi } from '@/lib/api/modules/admin.api';
import { useUser } from '@/hooks/use-user';
import type { DashboardStats } from '@/lib/api/types';
import { fmtDateTime, formatKobo } from '@/lib/format';

function Stat({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return <div className="min-h-36 border-2 border-line bg-white p-5"><p className="text-sm font-black text-muted">{label}</p><p className="mt-5 text-4xl font-black text-navy">{value}</p>{sub && <p className="mt-2 text-xs text-muted">{sub}</p>}</div>;
}

export default function Dashboard() {
  const { user } = useUser();
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { if (user?.role === 'STAFF') router.replace('/admin/bookings'); }, [user, router]);
  const q = useQuery({ queryKey: ['dashboard'], queryFn: () => adminApi.dashboard({ days: 30 }) as Promise<DashboardStats>, enabled: user?.role !== 'STAFF' });

  if (q.isError) return <ErrorState title="Couldn’t load the dashboard" onRetry={() => q.refetch()} />;
  const d = q.data;
  const max = Math.max(1, ...(d?.revenueByDay.map((r) => r.amountKobo) ?? [1]));
  return (
    <>
      <AdminTitle title="Dashboard" />
      {!d ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Total bookings" value={d.bookings.total} />
            <Stat label="Pending" value={d.bookings.pending} sub={`${d.bookings.underReview} under review · ${d.bookings.awaitingQuote} awaiting quote`} />
            <Stat label="Confirmed" value={d.bookings.confirmed + d.bookings.assigned} sub={`${d.bookings.awaitingPayment} awaiting payment`} />
            <Stat label="Completed" value={d.bookings.completed} sub={`${d.bookings.inProgress} in progress`} />
            <Stat label="Revenue (verified)" value={formatKobo(d.revenue.netKobo)} sub={`Gross ${formatKobo(d.revenue.grossKobo)} · refunded ${formatKobo(d.revenue.refundedKobo)}`} />
            <Stat label="Today" value={d.workload.todayBookings} sub="bookings scheduled" />
            <Stat label="Next 7 days" value={d.workload.next7DaysConfirmed} sub="confirmed bookings" />
            <Stat label="New enquiries" value={d.newEnquiries} />
          </div>
          <section className="mt-8 border border-line bg-white p-5">
            <h2 className="text-lg">Verified revenue — last 30 days</h2>
            {d.revenueByDay.length === 0 ? <p className="mt-4 text-sm text-muted">No verified payments in this period.</p> : (
              <div className="mt-4 flex h-36 items-end gap-1" role="img" aria-label="Daily verified revenue bar chart">
                {d.revenueByDay.map((r) => <div key={r.date} title={`${r.date}: ${formatKobo(r.amountKobo)}`} className="flex-1 bg-gold" style={{ height: `${Math.max(4, (r.amountKobo / max) * 100)}%` }} />)}
              </div>
            )}
          </section>
          <section className="mt-8">
            <h2 className="mb-3 text-lg">Recent bookings</h2>
            <TableWrap>
              <thead><tr><Th>Reference</Th><Th>Customer</Th><Th>Service</Th><Th>Scheduled</Th><Th>Status</Th></tr></thead>
              <tbody>
                {d.recentBookings.map((b) => (
                  <tr key={b.id} className="cursor-pointer hover:bg-paper" onClick={() => setOpen(b.id)}>
                    <Td className="font-mono text-xs font-bold">{b.reference}</Td><Td>{b.contactName}</Td><Td>{b.service.name}</Td><Td>{b.scheduledStart ? fmtDateTime(b.scheduledStart) : '—'}</Td><Td><StatusBadge status={b.status} /></Td>
                  </tr>
                ))}
                {d.recentBookings.length === 0 && <tr><Td className="text-muted">No bookings yet.</Td></tr>}
              </tbody>
            </TableWrap>
          </section>
        </>
      )}
      <BookingDetailDialog id={open} onClose={() => setOpen(null)} />
    </>
  );
}
