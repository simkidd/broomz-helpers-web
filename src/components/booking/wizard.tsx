'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button, ErrorState, Field, Input, Skeleton, Textarea } from '@/components/ui';
import { ServiceIcon } from '@/components/site/service-icon';
import { DynamicFields } from './dynamic-fields';
import { SlotPicker } from './slot-picker';
import { ApiError } from '@/lib/api/client';
import { bookingsApi } from '@/lib/api/modules/bookings.api';
import { servicesApi } from '@/lib/api/modules/services.api';
import { buildDetailsSchema, cleanDetails, defaultDetails, LOCATION_OPTIONAL_KINDS } from '@/lib/booking-fields';
import { useUser } from '@/hooks/use-user';
import type { Service } from '@/lib/api/types';
import { cn, fmtDate, formatKobo, fmtTime } from '@/lib/format';
import { contactStepSchema, type ContactStepInput } from '@/lib/schemas';
import { isLegacyProductOrderService } from '@/lib/service-catalog';

interface State {
  service: Service | null;
  details: Record<string, unknown> | null;
  slot: { date: string; start: string } | null;
  contact: ContactStepInput | null;
}

const STEP_NAMES = ['Service', 'Details', 'Date & time', 'Contact', 'Review'];

export function BookingWizard() {
  const params = useSearchParams();
  const router = useRouter();
  const qc = useQueryClient();
  const { user } = useUser();
  const [step, setStep] = useState(1);
  const [state, setState] = useState<State>({ service: null, details: null, slot: null, contact: null });
  const patch = (p: Partial<State>) => setState((s) => ({ ...s, ...p }));

  const services = useQuery({ queryKey: ['services'], queryFn: () => servicesApi.list({ limit: 50 }) });
  const bookableServices = services.data?.data.filter(
    (service) => !isLegacyProductOrderService(service),
  );

  // Preselect from ?service=slug
  const preselect = params.get('service');
  const [preselected, setPreselected] = useState(false);
  if (preselect && services.data && !state.service && !preselected) {
    setPreselected(true);
    const s = bookableServices?.find((x) => x.slug === preselect);
    if (s) { patch({ service: s }); setStep(2); }
  }

  const svc = state.service;
  const needsSlot = !!svc?.requiresScheduling;
  const visibleSteps = needsSlot ? [1, 2, 3, 4, 5] : [1, 2, 4, 5];
  const next = () => setStep((s) => visibleSteps[visibleSteps.indexOf(s) + 1] ?? s);
  const back = () => setStep((s) => visibleSteps[visibleSteps.indexOf(s) - 1] ?? s);

  const submit = useMutation({
    mutationFn: () => {
      const c = state.contact!;
      return bookingsApi.create({
        serviceId: svc!.id,
        ...(needsSlot ? { scheduledStart: state.slot!.start } : {}),
        contactName: c.contactName, contactPhone: c.contactPhone, ...(c.contactEmail ? { contactEmail: c.contactEmail } : {}),
        ...(c.addressLine ? { addressLine: c.addressLine } : {}), ...(c.city ? { city: c.city } : {}), ...(c.state ? { state: c.state } : {}),
        ...(c.locationNotes ? { locationNotes: c.locationNotes } : {}), ...(c.customerNotes ? { customerNotes: c.customerNotes } : {}),
        details: cleanDetails(state.details ?? {}),
      });
    },
    onSuccess: (b) => {
      sessionStorage.setItem(`bh:${b.reference}`, state.contact!.contactPhone);
      router.push(`/booking/confirmation?reference=${encodeURIComponent(b.reference)}`);
    },
    onError: (e: ApiError) => {
      toast.error(e.message);
      const keys = Object.keys(e.fieldErrors);
      if (e.status === 409) { void qc.invalidateQueries({ queryKey: ['slots'] }); void qc.invalidateQueries({ queryKey: ['open-days'] }); patch({ slot: null }); setStep(3); }
      else if (keys.includes('scheduledStart')) setStep(3);
      else if (keys.some((k) => svc?.bookingFields.some((f) => f.key === k))) setStep(2);
      else if (keys.length) setStep(4);
    },
  });

  return (
    <div>
      <ol aria-label="Booking progress" className="mb-10 flex flex-wrap gap-x-6 gap-y-2">
        {STEP_NAMES.map((n, i) => {
          const num = i + 1;
          if (!visibleSteps.includes(num)) return null;
          const done = visibleSteps.indexOf(num) < visibleSteps.indexOf(step);
          return (
            <li key={n} aria-current={step === num ? 'step' : undefined} className={cn('flex items-center gap-2 text-sm', step === num ? 'font-semibold text-navy' : done ? 'text-navy' : 'text-muted')}>
              <span className={cn('flex size-7 items-center justify-center rounded-none border-2 border-navy text-xs font-black', step === num ? 'border-navy bg-navy text-white' : done ? 'border-gold bg-gold text-navy' : 'border-line')}>{done ? <Check className="size-3.5" aria-hidden /> : visibleSteps.indexOf(num) + 1}</span>{n}
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <section aria-labelledby="s1">
          <h2 id="s1" className="text-2xl">What do you need?</h2>
          {services.isLoading ? <div className="mt-6 grid gap-3 sm:grid-cols-2">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
            : services.isError ? <div className="mt-6"><ErrorState title="Couldn’t load services" message="We can’t take bookings until this loads. Please try again or call us." onRetry={() => services.refetch()} /></div>
            : (
              <div role="radiogroup" aria-labelledby="s1" className="mt-6 grid gap-3 sm:grid-cols-2">
                {bookableServices!.map((s) => (
                  <button key={s.id} type="button" role="radio" aria-checked={svc?.id === s.id}
                    onClick={() => { patch({ service: s, details: null, slot: null }); setStep(2); }}
                    className={cn('flex items-start gap-4 border p-5 text-left transition-colors hover:border-gold', svc?.id === s.id ? 'border-navy bg-white ring-1 ring-navy' : 'border-line bg-white')}>
                    <ServiceIcon slug={s.slug} kind={s.kind} className="mt-0.5 size-6 shrink-0 text-gold-dark" />
                    <span><span className="block font-serif text-lg font-semibold text-navy">{s.name}</span><span className="mt-1 block text-sm text-muted">{s.summary ?? s.description.slice(0, 90)}</span></span>
                  </button>
                ))}
              </div>
            )}
        </section>
      )}

      {step === 2 && svc && <DetailsStep key={svc.id} service={svc} state={state} patch={patch} onBack={back} onNext={next} />}
      {step === 3 && svc && (
        <section aria-labelledby="s3">
          <h2 id="s3" className="text-2xl">Choose a date and time</h2>
          <p className="mb-6 mt-1 text-muted">Only times that are currently free are shown.</p>
          <SlotPicker serviceSlug={svc.slug} value={state.slot} onChange={(slot) => patch({ slot })} />
          <Nav onBack={back} onNext={next} disabled={!state.slot} hint={!state.slot ? 'Select a time to continue' : undefined} />
        </section>
      )}
      {step === 4 && svc && <ContactStep key="contact" service={svc} state={state} patch={patch} defaults={user ? { name: `${user.firstName} ${user.lastName}`.trim(), email: user.email, phone: user.phone ?? '' } : undefined} onBack={back} onNext={next} />}
      {step === 5 && svc && state.contact && (
        <section aria-labelledby="s5">
          <h2 id="s5" className="text-2xl">Review your booking</h2>
          <dl className="mt-6 divide-y divide-line border-y border-line bg-white px-5 text-sm">
            <R k="Service" v={svc.name} />
            {needsSlot && state.slot && <R k="When" v={`${fmtDate(state.slot.start)}, ${fmtTime(state.slot.start)}`} />}
            {Object.entries(cleanDetails(state.details ?? {})).map(([k, v]) => { const f = svc.bookingFields.find((x) => x.key === k); return <R key={k} k={f?.label ?? k} v={Array.isArray(v) ? v.join(', ') : String(v)} />; })}
            <R k="Name" v={state.contact.contactName} /><R k="Phone" v={state.contact.contactPhone} />
            {state.contact.contactEmail && <R k="Email" v={state.contact.contactEmail} />}
            {state.contact.addressLine && <R k="Location" v={[state.contact.addressLine, state.contact.city, state.contact.state].filter(Boolean).join(', ')} />}
            {state.contact.customerNotes && <R k="Instructions" v={state.contact.customerNotes} />}
          </dl>
          <p className="mt-5 text-sm text-muted">{svc.pricingModel === 'FIXED' && svc.basePriceKobo ? `Price: ${formatKobo(svc.basePriceKobo)}.` : 'Submitting a request does not charge you. We will review it and confirm the price with you before any payment is taken.'}</p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <Button variant="ghost" onClick={back}><ArrowLeft className="size-4" aria-hidden />Back</Button>
            <Button variant="gold" size="lg" loading={submit.isPending} onClick={() => submit.mutate()}>Submit booking request</Button>
          </div>
        </section>
      )}
    </div>
  );
}

function R({ k, v }: { k: string; v: string }) { return <div className="flex justify-between gap-6 py-3"><dt className="text-muted">{k}</dt><dd className="text-right text-ink">{v}</dd></div>; }

function Nav({ onBack, onNext, disabled, hint, submit }: { onBack: () => void; onNext?: () => void; disabled?: boolean; hint?: string; submit?: boolean }) {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
      <Button type="button" variant="ghost" onClick={onBack}><ArrowLeft className="size-4" aria-hidden />Back</Button>
      <div className="flex items-center gap-3">{hint && <span className="text-sm text-muted">{hint}</span>}<Button type={submit ? 'submit' : 'button'} onClick={onNext} disabled={disabled}>Continue<ArrowRight className="size-4" aria-hidden /></Button></div>
    </div>
  );
}

// ───────────── Step 2 ─────────────
function DetailsStep({ service, state, patch, onBack, onNext }: { service: Service; state: State; patch: (p: Partial<State>) => void; onBack: () => void; onNext: () => void }) {
  const schema = useMemo(() => buildDetailsSchema(service.bookingFields), [service]);
  const { register, handleSubmit, formState: { errors } } = useForm<Record<string, unknown>>({ resolver: zodResolver(schema), defaultValues: state.details ?? defaultDetails(service.bookingFields) });

  return (
    <form noValidate onSubmit={handleSubmit((v) => { patch({ details: v }); onNext(); })} aria-labelledby="s2">
      <h2 id="s2" className="text-2xl">{`Tell us about your ${service.name.toLowerCase()} request`}</h2>
      <p className="mb-6 mt-1 text-muted">These details help us prepare and quote accurately.</p>
      {service.bookingFields.length > 0 && <DynamicFields fields={service.bookingFields} register={register} errors={errors} />}
      {service.bookingFields.length === 0 && <p className="text-muted">No extra details are needed for this service.</p>}
      <Nav onBack={onBack} submit />
    </form>
  );
}

// ───────────── Step 4 ─────────────
function ContactStep({ service, state, patch, defaults, onBack, onNext }: { service: Service; state: State; patch: (p: Partial<State>) => void; defaults?: { name: string; email: string; phone: string }; onBack: () => void; onNext: () => void }) {
  const locationRequired = !LOCATION_OPTIONAL_KINDS.includes(service.kind);
  const schema = useMemo(() => contactStepSchema.superRefine((v, ctx) => {
    if (locationRequired && !v.addressLine) ctx.addIssue({ code: 'custom', path: ['addressLine'], message: 'Enter the service location' });
  }), [locationRequired]);
  const { register, handleSubmit, formState: { errors } } = useForm<ContactStepInput>({
    resolver: zodResolver(schema),
    defaultValues: state.contact ?? { contactName: defaults?.name ?? '', contactPhone: defaults?.phone ?? '', contactEmail: defaults?.email ?? '', addressLine: '', city: '', state: '', locationNotes: '', customerNotes: '' },
  });
  return (
    <form noValidate onSubmit={handleSubmit((v) => { patch({ contact: v }); onNext(); })} aria-labelledby="s4">
      <h2 id="s4" className="text-2xl">Your contact details{locationRequired ? ' and location' : ''}</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field label="Full name" required error={errors.contactName?.message}>{(p) => <Input autoComplete="name" {...p} {...register('contactName')} />}</Field>
        <Field label="Phone number" required error={errors.contactPhone?.message}>{(p) => <Input type="tel" inputMode="tel" autoComplete="tel" {...p} {...register('contactPhone')} />}</Field>
        <Field label="Email" error={errors.contactEmail?.message} help="Needed to pay online and to receive booking updates by email." className="sm:col-span-2">{(p) => <Input type="email" autoComplete="email" {...p} {...register('contactEmail')} />}</Field>
        {locationRequired && (
          <>
            <Field label="Service address" required error={errors.addressLine?.message} className="sm:col-span-2">{(p) => <Input autoComplete="street-address" {...p} {...register('addressLine')} />}</Field>
            <Field label="City / area" error={errors.city?.message}>{(p) => <Input {...p} {...register('city')} />}</Field>
            <Field label="State" error={errors.state?.message}>{(p) => <Input {...p} {...register('state')} />}</Field>
            <Field label="Directions or landmarks" className="sm:col-span-2">{(p) => <Input {...p} {...register('locationNotes')} />}</Field>
          </>
        )}
        <Field label="Additional instructions" className="sm:col-span-2">{(p) => <Textarea rows={3} {...p} {...register('customerNotes')} />}</Field>
      </div>
      <Nav onBack={onBack} submit />
    </form>
  );
}
