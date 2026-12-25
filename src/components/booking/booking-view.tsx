'use client';

import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button, Dialog, Field, StatusBadge, Textarea } from '@/components/ui';
import { SlotPicker } from './slot-picker';
import { PaymentPanel } from './payment-panel';
import { ApiError } from '@/lib/api/client';
import { bookingsApi } from '@/lib/api/modules/bookings.api';
import type { PublicBooking } from '@/lib/api/types';
import { fmtDate, fmtDateTime, fmtTime, formatKobo, titleCase } from '@/lib/format';

const STATUS_COPY: Record<string, string> = {
  PENDING: 'We have received your request and will review it shortly.',
  UNDER_REVIEW: 'Our team is reviewing your request.',
  AWAITING_QUOTE: 'We are preparing your quotation.',
  AWAITING_PAYMENT: 'Approved — payment is needed to confirm your booking.',
  CONFIRMED: 'Your booking is confirmed.',
  ASSIGNED: 'Your booking is confirmed and our team has been assigned.',
  IN_PROGRESS: 'Your service is in progress.',
  COMPLETED: 'Your service has been completed. Thank you!',
  CANCELLED: 'This booking was cancelled.',
  REJECTED: 'We were unable to proceed with this booking.',
};

const label = (k: string) => titleCase(k.replace(/([A-Z])/g, ' $1').trim().replace(/ /g, '_'));

export function BookingView({ booking, contact, onChanged }: { booking: PublicBooking; contact?: string; onChanged: (b: PublicBooking) => void }) {
  const [dialog, setDialog] = useState<'cancel' | 'reschedule' | null>(null);
  const [reason, setReason] = useState('');
  const [slot, setSlot] = useState<{ date: string; start: string } | null>(null);
  const proof = contact ?? booking.contact.phone;

  const cancel = useMutation({
    mutationFn: () => bookingsApi.cancel({ reference: booking.reference, contact: proof, reason: reason || undefined }),
    onSuccess: (b) => { toast.success('Booking cancelled'); setDialog(null); onChanged(b); },
    onError: (e: ApiError) => toast.error(e.message),
  });
  const resched = useMutation({
    mutationFn: () => bookingsApi.reschedule({ reference: booking.reference, contact: proof, scheduledStart: slot!.start }),
    onSuccess: (b) => { toast.success('Booking rescheduled'); setDialog(null); setSlot(null); onChanged(b); },
    onError: (e: ApiError) => toast.error(e.message),
  });

  const addr = [booking.location.addressLine, booking.location.city, booking.location.state].filter(Boolean).join(', ');
  const detailRows = Object.entries(booking.details).map(([k, v]) => [label(k), Array.isArray(v) ? v.join(', ') : typeof v === 'boolean' ? (v ? 'Yes' : 'No') : String(v)]);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="eyebrow">Booking reference</p>
          <p className="mt-1 font-mono text-3xl font-bold tracking-wider text-navy" aria-label={`Reference ${booking.reference}`}>{booking.reference}</p>
          <p className="mt-2 text-muted">{booking.service.name}</p>
        </div>
        <div className="text-right"><StatusBadge status={booking.status} /><p className="mt-2 max-w-xs text-sm text-muted">{STATUS_COPY[booking.status]}</p></div>
      </header>

      {booking.rejectionReason && <p className="border-l-4 border-red-600 bg-red-50 p-4 text-sm text-red-900"><strong>Reason:</strong> {booking.rejectionReason}</p>}
      {booking.cancellationReason && <p className="border-l-4 border-zinc-400 bg-zinc-100 p-4 text-sm"><strong>Reason:</strong> {booking.cancellationReason}</p>}

      <PaymentPanel reference={booking.reference} contact={proof} hasEmail={!!booking.contact.email} options={booking.paymentOptions} />

      <div className="grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="text-xl">Schedule & location</h2>
          <dl className="mt-3 divide-y divide-line border-y border-line text-sm">
            <Row k="Date" v={booking.scheduledStart ? fmtDate(booking.scheduledStart) : 'No time slot required'} />
            {booking.scheduledStart && <Row k="Time" v={`${fmtTime(booking.scheduledStart)} – ${fmtTime(booking.scheduledEnd)}`} />}
            {addr && <Row k="Location" v={addr} />}
            <Row k="Contact" v={`${booking.contact.name} · ${booking.contact.phone}`} />
            {booking.contact.email && <Row k="Email" v={booking.contact.email} />}
          </dl>
        </section>
        <section>
          <h2 className="text-xl">Amounts</h2>
          <dl className="mt-3 divide-y divide-line border-y border-line text-sm">
            <Row k="Quotation" v={booking.quotedAmountKobo === null ? 'Pending review' : formatKobo(booking.quotedAmountKobo)} />
            {booking.depositRequiredKobo !== null && booking.quotedAmountKobo !== null && booking.depositRequiredKobo < booking.quotedAmountKobo && <Row k="Deposit required" v={formatKobo(booking.depositRequiredKobo)} />}
            <Row k="Paid" v={formatKobo(booking.amountPaidKobo)} />
            {booking.amountRefundedKobo > 0 && <Row k="Refunded" v={formatKobo(booking.amountRefundedKobo)} />}
            {booking.balanceKobo !== null && <Row k="Balance" v={formatKobo(booking.balanceKobo)} strong />}
          </dl>
        </section>
      </div>

      {(detailRows.length > 0 || booking.items.length > 0) && (
        <section>
          <h2 className="text-xl">Your request</h2>
          <dl className="mt-3 divide-y divide-line border-y border-line text-sm">
            {detailRows.map(([k, v]) => <Row key={k} k={k} v={v} />)}
            {booking.items.map((i, n) => <Row key={n} k={`${i.description} × ${i.quantity}`} v={formatKobo(i.totalKobo)} />)}
            {booking.customerNotes && <Row k="Notes" v={booking.customerNotes} />}
          </dl>
        </section>
      )}

      {booking.payments.length > 0 && (
        <section>
          <h2 className="text-xl">Payments</h2>
          <ul className="mt-3 divide-y divide-line border-y border-line text-sm">
            {booking.payments.filter((p) => p.status !== 'PENDING').map((p) => (
              <li key={p.reference} className="flex flex-wrap items-center justify-between gap-2 py-3"><span>{titleCase(p.type)} · {formatKobo(p.amountKobo)}{p.amountRefundedKobo > 0 ? ` · refunded ${formatKobo(p.amountRefundedKobo)}` : ''}</span><span className="flex items-center gap-3 text-muted">{p.paidAt && fmtDateTime(p.paidAt)}<StatusBadge status={p.status} /></span></li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="text-xl">Progress</h2>
        <ol className="mt-4 space-y-4 border-l-2 border-gold/40 pl-5">
          {booking.history.map((h, i) => (
            <li key={i} className="relative"><span className="absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full bg-gold" aria-hidden />
              <p className="font-medium text-navy">{titleCase(h.status)}</p><p className="text-xs text-muted">{fmtDateTime(h.at)}</p>{h.note && <p className="text-sm text-muted">{h.note}</p>}</li>
          ))}
        </ol>
      </section>

      {(booking.canReschedule || booking.canCancel) && (
        <div className="flex flex-wrap gap-3 border-t border-line pt-6">
          {booking.canReschedule && <Button variant="outline" onClick={() => setDialog('reschedule')}>Reschedule</Button>}
          {booking.canCancel && <Button variant="ghost" surfaceClassName="text-red-700 hover:bg-red-50" onClick={() => setDialog('cancel')}>Cancel booking</Button>}
        </div>
      )}

      <Dialog open={dialog === 'cancel'} onClose={() => setDialog(null)} title="Cancel this booking?">
        <p className="text-muted">This cannot be undone. If you have already paid, any refund is handled by our team.</p>
        <Field label="Reason (optional)" className="mt-4">{(p) => <Textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} {...p} />}</Field>
        <div className="mt-5 flex justify-end gap-3"><Button variant="ghost" onClick={() => setDialog(null)}>Keep booking</Button><Button variant="danger" loading={cancel.isPending} onClick={() => cancel.mutate()}>Cancel booking</Button></div>
      </Dialog>
      <Dialog open={dialog === 'reschedule'} onClose={() => setDialog(null)} title="Choose a new time" wide>
        <SlotPicker serviceSlug={booking.service.slug} value={slot} onChange={setSlot} />
        <div className="mt-6 flex justify-end gap-3"><Button variant="ghost" onClick={() => setDialog(null)}>Close</Button><Button disabled={!slot} loading={resched.isPending} onClick={() => resched.mutate()}>Confirm new time</Button></div>
      </Dialog>
    </div>
  );
}

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return <div className="flex justify-between gap-4 py-2.5"><dt className="text-muted">{k}</dt><dd className={`text-right ${strong ? 'font-semibold text-navy' : 'text-ink'}`}>{v}</dd></div>;
}
