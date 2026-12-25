'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { AdminTitle } from '@/components/admin/shell';
import { HoursEditor } from '@/components/admin/hours-editor';
import { Button, ConfirmDialog, ErrorState, Field, Input, Select, Skeleton } from '@/components/ui';
import { ApiError } from '@/lib/api/client';
import { adminApi } from '@/lib/api/modules/admin.api';
import { useUser } from '@/hooks/use-user';
import { MANAGEMENT_ROLES } from '@/lib/api/types';
import { fmtDate } from '@/lib/format';
import { phoneSchema } from '@/lib/schemas';

interface Settings {
  businessName: string; brandName: string; tagline: string; phones: string[]; instagramHandle: string | null; tiktokHandle: string | null; contactEmail: string | null; address: string | null;
  whatsappNumber: string | null; bankName: string | null; bankAccountName: string | null; bankAccountNumber: string | null; timezone: string; defaultSlotMinutes: number; defaultBufferMinutes: number; minNoticeHours: number; maxAdvanceDays: number; reminderHoursBefore: number;
}
interface Blocked { id: string; scope: string; date: string; startTime: string | null; endTime: string | null; reason: string | null; isHoliday: boolean }

export default function SettingsPage() {
  const { user } = useUser();
  const canEdit = user?.role === 'SUPER_ADMIN';
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['settings'], queryFn: () => adminApi.settingsGet() as Promise<Settings>, enabled: canEdit });
  const [f, setF] = useState<Record<string, string>>({});
  const [seeded, setSeeded] = useState<Settings | null>(null);
  if (q.data && seeded !== q.data) {
    const s = q.data;
    setSeeded(s);
    setF({ businessName: s.businessName, brandName: s.brandName, tagline: s.tagline, phones: s.phones.join(', '), instagramHandle: s.instagramHandle ?? '', tiktokHandle: s.tiktokHandle ?? '', contactEmail: s.contactEmail ?? '', address: s.address ?? '', whatsappNumber: s.whatsappNumber ?? '', bankName: s.bankName ?? '', bankAccountName: s.bankAccountName ?? '', bankAccountNumber: s.bankAccountNumber ?? '', defaultSlotMinutes: String(s.defaultSlotMinutes), defaultBufferMinutes: String(s.defaultBufferMinutes), minNoticeHours: String(s.minNoticeHours), maxAdvanceDays: String(s.maxAdvanceDays), reminderHoursBefore: String(s.reminderHoursBefore) });
  }
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const [err, setErr] = useState<Record<string, string>>({});
  const save = useMutation({ mutationFn: (b: object) => adminApi.settingsUpdate(b), onSuccess: () => { toast.success('Settings saved'); void qc.invalidateQueries({ queryKey: ['settings'] }); }, onError: (e: ApiError) => toast.error(e.message) });

  const submit = () => {
    const e: Record<string, string> = {};
    const phones = f.phones.split(',').map((s) => s.trim()).filter(Boolean);
    if (phones.some((p) => !phoneSchema.safeParse(p).success)) e.phones = 'One of the phone numbers is invalid';
    if (f.contactEmail && !/^\S+@\S+\.\S+$/.test(f.contactEmail)) e.contactEmail = 'Invalid email';
    if (f.whatsappNumber && !phoneSchema.safeParse(f.whatsappNumber).success) e.whatsappNumber = 'Invalid phone number';
    setErr(e); if (Object.keys(e).length) return;
    const n = (k: string) => Number(f[k]);
    save.mutate({
      businessName: f.businessName, brandName: f.brandName, tagline: f.tagline, phones,
      instagramHandle: f.instagramHandle || null, tiktokHandle: f.tiktokHandle || null, contactEmail: f.contactEmail || null, address: f.address || null, whatsappNumber: f.whatsappNumber || null,
      bankName: f.bankName || null, bankAccountName: f.bankAccountName || null, bankAccountNumber: f.bankAccountNumber || null,
      defaultSlotMinutes: n('defaultSlotMinutes'), defaultBufferMinutes: n('defaultBufferMinutes'), minNoticeHours: n('minNoticeHours'), maxAdvanceDays: n('maxAdvanceDays'), reminderHoursBefore: n('reminderHoursBefore'),
    });
  };

  if (user && !canEdit) {
    return (
      <ErrorState
        title="Access denied"
        message="Only Super Admins can manage business settings."
      />
    );
  }
  if (q.isError) return <ErrorState title="Couldn’t load settings" onRetry={() => q.refetch()} />;
  if (!q.data) return <Skeleton className="h-96" />;
  const text = (k: string, label: string, extra: { help?: string; type?: string; className?: string } = {}) => (
    <Field label={label} error={err[k]} help={extra.help} className={extra.className}>{(p) => <Input type={extra.type} value={f[k] ?? ''} onChange={(e) => set(k, e.target.value)} {...p} />}</Field>
  );
  return (
    <>
      <AdminTitle title="Settings" />
      <fieldset disabled={!canEdit} className="space-y-8">
        <section className="space-y-4 border border-line bg-white p-6">
          <h2 className="text-xl">Business details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {text('businessName', 'Business name')}{text('brandName', 'Brand name')}{text('tagline', 'Tagline', { className: 'sm:col-span-2' })}
            {text('phones', 'Phone numbers', { help: 'Comma-separated.', className: 'sm:col-span-2' })}
            {text('instagramHandle', 'Instagram handle')}{text('tiktokHandle', 'TikTok handle')}
            {text('contactEmail', 'Contact email', { help: 'Leave empty until the business has a confirmed email — it is shown on the website once set.', type: 'email' })}
            {text('address', 'Business address', { help: 'Leave empty until confirmed.' })}
            {text('whatsappNumber', 'WhatsApp number', { help: 'Set ONLY once confirmed WhatsApp-enabled. Until then the website shows a “Call us” button instead.', className: 'sm:col-span-2' })}
          </div>
        </section>
        <section className="space-y-4 border border-line bg-white p-6">
          <h2 className="text-xl">Store bank transfer details</h2>
          <p className="text-sm text-muted">Shown to customers who choose Bank Transfer at store checkout.</p>
          <div className="grid gap-4 sm:grid-cols-3">
            {text('bankName', 'Bank name')}{text('bankAccountName', 'Account name')}{text('bankAccountNumber', 'Account number')}
          </div>
        </section>
        <section className="space-y-4 border border-line bg-white p-6">
          <h2 className="text-xl">Booking rules</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {text('defaultSlotMinutes', 'Default slot length (min)', { type: 'number' })}{text('defaultBufferMinutes', 'Default buffer between jobs (min)', { type: 'number' })}
            {text('minNoticeHours', 'Minimum notice (hours)', { type: 'number' })}{text('maxAdvanceDays', 'Book up to (days ahead)', { type: 'number' })}{text('reminderHoursBefore', 'Reminder sent (hours before)', { type: 'number' })}
            <Field label="Timezone">{(p) => <Select disabled value={q.data!.timezone} {...p}><option>{q.data!.timezone}</option></Select>}</Field>
          </div>
          {canEdit && <Button variant="gold" loading={save.isPending} onClick={submit}>Save settings</Button>}
        </section>
      </fieldset>
      <section className="mt-8 border border-line bg-white p-6"><h2 className="mb-1 text-xl">Business opening hours</h2><p className="mb-4 text-sm text-muted">Customers can only book inside these hours. Individual services can override them via the API.</p><HoursEditor getPath="/admin/availability/business" putPath="/admin/availability/business" canEdit={canEdit} /></section>
      <BlockedDates canEdit={!!user && MANAGEMENT_ROLES.includes(user.role)} />
    </>
  );
}

function BlockedDates({ canEdit }: { canEdit: boolean }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['blocked'], queryFn: () => adminApi.blockedDates({ scope: 'BUSINESS', from: new Date().toISOString().slice(0, 10) }) as Promise<Blocked[]> });
  const [date, setDate] = useState(''); const [reason, setReason] = useState(''); const [holiday, setHoliday] = useState(true);
  const [unblocking, setUnblocking] = useState<Blocked | null>(null);
  const add = useMutation({ mutationFn: () => adminApi.blockDate({ scope: 'BUSINESS', date, reason: reason || undefined, isHoliday: holiday }), onSuccess: () => { setDate(''); setReason(''); void qc.invalidateQueries({ queryKey: ['blocked'] }); toast.success('Date blocked'); }, onError: (e: ApiError) => toast.error(e.message) });
  const del = useMutation({ mutationFn: (id: string) => adminApi.unblockDate(id), onSuccess: () => { setUnblocking(null); void qc.invalidateQueries({ queryKey: ['blocked'] }); toast.success('Blocked date removed'); }, onError: (e: ApiError) => toast.error(e.message) });
  return (
    <>
    <section className="mt-8 border border-line bg-white p-6">
      <h2 className="mb-1 text-xl">Holidays & blocked dates</h2><p className="mb-4 text-sm text-muted">Blocked days show no time slots to customers.</p>
      {canEdit && <div className="flex flex-wrap items-end gap-3">
        <Field label="Date">{(p) => <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} {...p} />}</Field>
        <Field label="Reason">{(p) => <Input value={reason} onChange={(e) => setReason(e.target.value)} {...p} />}</Field>
        <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={holiday} onChange={(e) => setHoliday(e.target.checked)} className="accent-[#071B3B]" />Public holiday</label>
        <Button variant="outline" disabled={!date} loading={add.isPending} onClick={() => add.mutate()}>Block date</Button>
      </div>}
      <ul className="mt-4 divide-y divide-line border-y border-line text-sm">
        {q.data?.map((b) => <li key={b.id} className="flex items-center justify-between py-2"><span>{fmtDate(b.date)} — {b.reason ?? (b.isHoliday ? 'Public holiday' : 'Closed')}</span>{canEdit && <button aria-label={`Remove ${fmtDate(b.date)} block`} onClick={() => setUnblocking(b)} className="p-1 text-red-700"><Trash2 className="size-4" /></button>}</li>)}
        {q.data?.length === 0 && <li className="py-2 text-muted">No upcoming blocked dates.</li>}
      </ul>
    </section>
    <ConfirmDialog
      open={!!unblocking}
      onClose={() => setUnblocking(null)}
      onConfirm={() => unblocking && del.mutate(unblocking.id)}
      title="Remove blocked date?"
      message={`${unblocking ? fmtDate(unblocking.date) : "This date"} will become available for booking if service hours and capacity allow it.`}
      confirmLabel="Remove block"
      loading={del.isPending}
    />
    </>
  );
}
