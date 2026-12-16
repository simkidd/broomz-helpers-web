'use client';

import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ErrorState, Skeleton } from '@/components/ui';
import { availabilityApi } from '@/lib/api/modules/availability.api';
import type { DaySlots, OpenDays } from '@/lib/api/types';
import { cn, fmtDate, toLocalDate } from '@/lib/format';

const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * Date + time picker. Every day and every slot shown here comes from the server — availability is never guessed
 * or generated in the browser.
 */
export function SlotPicker({ serviceSlug, value, onChange }: { serviceSlug: string; value: { date: string; start: string } | null; onChange: (v: { date: string; start: string } | null) => void }) {
  const today = toLocalDate(new Date());
  const [month, setMonth] = useState((value?.date ?? today).slice(0, 7));
  const [date, setDate] = useState<string | null>(value?.date ?? null);

  const days = useQuery({ queryKey: ['open-days', serviceSlug, month], queryFn: () => availabilityApi.openDays({ serviceSlug, month }) as Promise<OpenDays> });
  const slots = useQuery({ queryKey: ['slots', serviceSlug, date], enabled: !!date, queryFn: () => availabilityApi.slots({ serviceSlug, date: date! }) as Promise<DaySlots> });

  const grid = useMemo(() => {
    const [y, m] = month.split('-').map(Number);
    const first = new Date(Date.UTC(y, m - 1, 1));
    const lead = (first.getUTCDay() + 6) % 7;
    const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return { lead, count };
  }, [month]);
  const avail = new Map(days.data?.days.map((d) => [d.date, d]));
  const shift = (n: number) => { const [y, m] = month.split('-').map(Number); const d = new Date(Date.UTC(y, m - 1 + n, 1)); setMonth(d.toISOString().slice(0, 7)); };
  const title = new Intl.DateTimeFormat('en-NG', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${month}-01T00:00:00Z`));

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <button type="button" onClick={() => shift(-1)} disabled={month <= today.slice(0, 7)} aria-label="Previous month" className="rounded p-2 hover:bg-navy/5 disabled:opacity-30"><ChevronLeft className="size-5" /></button>
          <h3 className="font-serif text-lg" aria-live="polite">{title}</h3>
          <button type="button" onClick={() => shift(1)} aria-label="Next month" className="rounded p-2 hover:bg-navy/5"><ChevronRight className="size-5" /></button>
        </div>
        {days.isError ? <ErrorState title="Couldn’t load availability" message="Please try again." onRetry={() => days.refetch()} /> : (
          <div role="grid" aria-label="Choose a date" className="grid grid-cols-7 gap-1 text-center text-sm">
            {DOW.map((d) => <div key={d} className="py-1 text-xs font-semibold uppercase tracking-wider text-muted">{d}</div>)}
            {Array.from({ length: grid.lead }).map((_, i) => <div key={`l${i}`} />)}
            {Array.from({ length: grid.count }, (_, i) => {
              const d = `${month}-${String(i + 1).padStart(2, '0')}`;
              const info = avail.get(d);
              const ok = !!info?.available;
              const selected = date === d;
              return days.isLoading ? <Skeleton key={d} className="h-10" /> : (
                <button key={d} type="button" role="gridcell" disabled={!ok} aria-selected={selected} aria-label={`${fmtDate(`${d}T12:00:00Z`)}${ok ? `, ${info!.availableSlots} slots available` : ', unavailable'}`}
                  onClick={() => { setDate(d); onChange(null); }}
                  className={cn('h-10 border text-sm transition-colors', selected ? 'border-navy bg-navy text-white' : ok ? 'border-line bg-white text-navy hover:border-gold hover:bg-gold/10' : 'border-transparent text-muted/40 line-through')}>
                  {i + 1}
                </button>
              );
            })}
          </div>
        )}
        <p className="mt-3 text-xs text-muted">Greyed-out days have no free slots. Times are Nigeria time (WAT).</p>
      </div>

      <div>
        <h3 className="mb-3 font-serif text-lg">{date ? fmtDate(`${date}T12:00:00Z`) : 'Choose a date'}</h3>
        {!date ? <p className="text-muted">Pick a date to see the available times.</p>
          : slots.isLoading ? <div className="grid grid-cols-2 gap-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div>
          : slots.isError ? <ErrorState title="Couldn’t load times" onRetry={() => slots.refetch()} />
          : slots.data && slots.data.slots.length === 0 ? <p className="border border-dashed border-line p-5 text-muted">{slots.data.closedReason ?? 'No time slots are free on this date.'} Please choose another day.</p>
          : (
            <div role="radiogroup" aria-label="Available times" className="grid grid-cols-2 gap-2">
              {slots.data?.slots.map((s) => (
                <button key={s.start} type="button" role="radio" aria-checked={value?.start === s.start} onClick={() => onChange({ date: date!, start: s.start })}
                  className={cn('border px-3 py-3 text-sm transition-colors', value?.start === s.start ? 'border-navy bg-navy text-white' : 'border-line bg-white text-navy hover:border-gold hover:bg-gold/10')}>
                  <span className="font-semibold">{s.localStart}</span><span className="opacity-70"> – {s.localEnd}</span>
                </button>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}
