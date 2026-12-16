'use client';

import { useMutation } from '@tanstack/react-query';
import { Lock } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button, Field, Input } from '@/components/ui';
import { ApiError } from '@/lib/api/client';
import { paymentsApi } from '@/lib/api/modules/payments.api';
import type { PaymentOption, PaymentType } from '@/lib/api/types';
import { formatKobo } from '@/lib/format';

const LABEL: Record<PaymentType, string> = { DEPOSIT: 'Pay deposit', FULL: 'Pay in full', BALANCE: 'Pay outstanding balance' };

/**
 * Starts a Paystack checkout. The amount shown is what the SERVER offered; the server recomputes it again
 * on initialize, so nothing here can change what is charged.
 */
export function PaymentPanel({ reference, contact, hasEmail, options }: { reference: string; contact: string; hasEmail: boolean; options: PaymentOption[] }) {
  const [email, setEmail] = useState('');
  const pay = useMutation({
    mutationFn: (type: PaymentType) => paymentsApi.initialize({ bookingReference: reference, contact, type, ...(!hasEmail ? { email } : {}) }),
    onSuccess: (r) => { window.location.assign(r.authorizationUrl); },
    onError: (e: ApiError) => toast.error(e.message),
  });
  if (options.length === 0) return null;
  const needEmail = !hasEmail && !/^\S+@\S+\.\S+$/.test(email);
  return (
    <section aria-labelledby="pay-h" className="border-2 border-gold bg-white p-6">
      <h2 id="pay-h" className="text-xl">Payment</h2>
      <p className="mt-1 text-sm text-muted">Your quotation has been approved. Payments are processed securely by Paystack.</p>
      {!hasEmail && <Field label="Email for your payment receipt" required className="mt-4 max-w-sm">{(p) => <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} {...p} />}</Field>}
      <div className="mt-5 flex flex-wrap gap-3">
        {options.map((o, i) => (
          <Button key={o.type} size="lg" variant={i === 0 ? 'gold' : 'outline'} loading={pay.isPending && pay.variables === o.type} disabled={pay.isPending || needEmail} onClick={() => pay.mutate(o.type)}>
            {LABEL[o.type]} · {formatKobo(o.amountKobo)}
          </Button>
        ))}
      </div>
      <p className="mt-4 flex items-center gap-2 text-xs text-muted"><Lock className="size-3.5" aria-hidden />You will be redirected to Paystack to complete payment. We confirm it with Paystack before your booking is updated.</p>
    </section>
  );
}
