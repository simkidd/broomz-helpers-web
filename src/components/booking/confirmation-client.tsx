'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useState, useSyncExternalStore } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button, ErrorState, Field, Input, Spinner } from '@/components/ui';
import { BookingView } from './booking-view';
import { ApiError } from '@/lib/api/client';
import { bookingsApi } from '@/lib/api/modules/bookings.api';
import { paymentsApi } from '@/lib/api/modules/payments.api';
import type { PaymentVerification, PublicBooking } from '@/lib/api/types';
import { formatKobo } from '@/lib/format';

const lookupSchema = z.object({ reference: z.string().trim().min(5, 'Enter your booking reference'), contact: z.string().trim().min(5, 'Enter the phone number or email used') });

/**
 * Handles three arrivals: (1) right after submitting a booking, (2) coming back from Paystack, (3) a customer
 * tracking a booking by reference. Payment status shown here is always the result of server-side verification.
 */
export function ConfirmationClient() {
  const sp = useSearchParams();
  const qc = useQueryClient();
  const bookingRef = (sp.get('booking') ?? sp.get('reference') ?? '').toUpperCase();
  const paystackRef = sp.get('trxref') ?? (sp.get('booking') ? sp.get('reference') : null); // Paystack appends reference/trxref
  const isBooking = bookingRef.startsWith('BH-') && !bookingRef.startsWith('BHP-');
  const stored = useSyncExternalStore(() => () => undefined, () => (isBooking ? sessionStorage.getItem(`bh:${bookingRef}`) : null), () => null);
  const [entered, setContact] = useState<string | null>(null);
  const contact = entered ?? stored;
  const [fresh, setFresh] = useState<PublicBooking | null>(null);

  const verify = useQuery({
    queryKey: ['verify', paystackRef], enabled: !!paystackRef, retry: 1, staleTime: Infinity,
    queryFn: () => paymentsApi.verify(paystackRef!) as Promise<PaymentVerification>
  });
  // If the redirect only carried the payment reference, learn the booking reference from the verified result.
  const effectiveRef = isBooking ? bookingRef : verify.data?.booking?.reference ?? '';

  const booking = useQuery({
    queryKey: ['booking', effectiveRef, contact, verify.data?.status], enabled: !!effectiveRef && !!contact && !fresh,
    queryFn: () => bookingsApi.lookup({ reference: effectiveRef, contact })
  });
  const view = fresh ?? booking.data;

  const lookup = useMutation({
    mutationFn: (v: z.infer<typeof lookupSchema>) => bookingsApi.lookup(v),
    onSuccess: (b, v) => { setContact(v.contact); setFresh(b); sessionStorage.setItem(`bh:${b.reference}`, v.contact); },
  });
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(lookupSchema), defaultValues: { reference: effectiveRef, contact: '' } });

  const justSubmitted = isBooking && !paystackRef && view?.status === 'PENDING';

  return (
    <div className="space-y-8">
      {paystackRef && (
        verify.isLoading ? <div className="border border-line bg-white p-6"><Spinner label="Confirming your payment with Paystack" /></div>
        : verify.isError ? <ErrorState title="We couldn’t confirm your payment yet" message={(verify.error as ApiError).message + ' If you were charged, don’t pay again — your booking will update once Paystack confirms, or contact us.'} onRetry={() => verify.refetch()} />
        : verify.data && <PaymentBanner v={verify.data} />
      )}

      {justSubmitted && (
        <div role="status" className="border border-emerald-200 bg-emerald-50 p-6">
          <CheckCircle2 className="size-8 text-emerald-700" aria-hidden />
          <h1 className="mt-2 text-3xl">Thank you — your request is in.</h1>
          <p className="mt-2 text-muted">Keep your booking reference below. We will review your request and contact you to confirm the details and price. No payment has been taken.</p>
        </div>
      )}
      {!paystackRef && !justSubmitted && !view && <h1 className="text-3xl">Track your booking</h1>}

      {view ? (
        <BookingView booking={view} contact={contact ?? undefined} onChanged={(b) => { setFresh(b); void qc.invalidateQueries({ queryKey: ['booking'] }); }} />
      ) : booking.isLoading ? <Spinner label="Loading your booking" />
      : (
        <section className="border border-line bg-white p-6">
          <h2 className="text-xl">Find your booking</h2>
          <p className="mt-1 text-sm text-muted">Enter your booking reference and the phone number or email you booked with.</p>
          <form noValidate onSubmit={handleSubmit((v) => lookup.mutate(v))} className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Booking reference" required error={errors.reference?.message}>{(p) => <Input placeholder="BH-261221-AB12C" autoCapitalize="characters" {...p} {...register('reference')} />}</Field>
            <Field label="Phone or email used" required error={errors.contact?.message}>{(p) => <Input {...p} {...register('contact')} />}</Field>
            {(lookup.isError || booking.isError) && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{((lookup.error ?? booking.error) as ApiError).message}</p>}
            <div className="sm:col-span-2"><Button type="submit" variant="gold" loading={lookup.isPending}>Find booking</Button></div>
          </form>
        </section>
      )}
    </div>
  );
}

function PaymentBanner({ v }: { v: PaymentVerification }) {
  if (v.productOrder) {
    if (v.status === 'SUCCESS' || v.status === 'PARTIALLY_REFUNDED' || v.status === 'REFUNDED') {
      return (
        <div role="status" className="border border-emerald-200 bg-emerald-50 p-6">
          <CheckCircle2 className="size-8 text-emerald-700" aria-hidden />
          <h1 className="mt-2 text-3xl">Product order paid</h1>
          <p className="mt-2 text-muted">
            Payment of <strong>{formatKobo(v.amountKobo)}</strong> is confirmed
            for order <strong>{v.productOrder.reference}</strong>.
          </p>
        </div>
      );
    }
    if (v.status === 'PENDING' || v.status === 'ABANDONED') {
      return (
        <div role="status" className="border border-amber-200 bg-amber-50 p-6">
          <Clock className="size-8 text-amber-700" aria-hidden />
          <h1 className="mt-2 text-3xl">Payment not confirmed yet</h1>
          <p className="mt-2 text-muted">
            If you were charged, don’t pay again. Refresh shortly or contact us
            with order {v.productOrder.reference}.
          </p>
        </div>
      );
    }
    return (
      <div role="alert" className="border border-red-200 bg-red-50 p-6">
        <XCircle className="size-8 text-red-700" aria-hidden />
        <h1 className="mt-2 text-3xl">Payment unsuccessful</h1>
        <p className="mt-2 text-muted">
          {v.gatewayResponse ?? 'The payment could not be verified.'} Order{' '}
          {v.productOrder.reference} was not paid.
        </p>
      </div>
    );
  }
  if (!v.booking) {
    return (
      <ErrorState
        title="Payment is not linked to an order"
        message="Contact us with your payment reference."
      />
    );
  }
  if (v.status === 'SUCCESS' || v.status === 'PARTIALLY_REFUNDED' || v.status === 'REFUNDED') {
    return (
      <div role="status" className="border border-emerald-200 bg-emerald-50 p-6">
        <CheckCircle2 className="size-8 text-emerald-700" aria-hidden />
        <h1 className="mt-2 text-3xl">Payment confirmed</h1>
        <p className="mt-2 text-muted">We have verified your payment of <strong>{formatKobo(v.amountKobo)}</strong> with Paystack.{v.booking.balanceKobo ? ` Outstanding balance: ${formatKobo(v.booking.balanceKobo)}.` : ' Your booking is paid in full.'}</p>
      </div>
    );
  }
  if (v.status === 'PENDING' || v.status === 'ABANDONED') {
    return (
      <div role="status" className="border border-amber-200 bg-amber-50 p-6">
        <Clock className="size-8 text-amber-700" aria-hidden />
        <h1 className="mt-2 text-3xl">Payment not completed</h1>
        <p className="mt-2 text-muted">Paystack has not confirmed a payment for this transaction. If you closed the payment window, you can try again below. If you were charged, please wait a minute and refresh, or contact us.</p>
      </div>
    );
  }
  return (
    <div role="alert" className="border border-red-200 bg-red-50 p-6">
      <XCircle className="size-8 text-red-700" aria-hidden />
      <h1 className="mt-2 text-3xl">Payment unsuccessful</h1>
      <p className="mt-2 text-muted">{v.gatewayResponse ?? 'The payment could not be verified.'} Your booking has not been charged — you can try again below.</p>
    </div>
  );
}
