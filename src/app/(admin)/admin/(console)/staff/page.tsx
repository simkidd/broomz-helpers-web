'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { AdminTitle } from '@/components/admin/shell';
import { HoursEditor } from '@/components/admin/hours-editor';
import { SearchBox, TableWrap, Td, Th } from '@/components/admin/search-box';
import { useAdminList } from '@/components/admin/use-list';
import { Button, ConfirmDialog, Dialog, EmptyState, ErrorState, Field, Input, Pagination, PasswordInput, Select, Skeleton } from '@/components/ui';
import { ApiError } from '@/lib/api/client';
import { adminApi } from '@/lib/api/modules/admin.api';
import { useUser } from '@/hooks/use-user';
import { ADMIN_ROLES, type StaffMember } from '@/lib/api/types';
import { fmtDateTime, titleCase } from '@/lib/format';
import { passwordSchema, phoneSchema } from '@/lib/schemas';

export default function StaffPage() {
  const { user } = useUser();
  const canEdit = !!user && ADMIN_ROLES.includes(user.role);
  const list = useAdminList<StaffMember>('admin-staff', '/admin/staff');
  const [dlg, setDlg] = useState<{ kind: 'new' } | { kind: 'edit'; s: StaffMember } | null>(null);
  return (
    <>
      <AdminTitle title="Staff"><SearchBox value={list.search} onChange={list.setSearch} />{canEdit && <Button variant="gold" onClick={() => setDlg({ kind: 'new' })}>Add staff</Button>}</AdminTitle>
      {list.isError ? <ErrorState title="Couldn’t load staff" onRetry={() => list.refetch()} /> : list.isLoading ? <Skeleton className="h-48" /> : list.data!.data.length === 0 ? <EmptyState title="No staff yet" message="Add the people who carry out your bookings so you can assign them." /> : (
        <>
          <TableWrap>
            <thead><tr><Th>Name</Th><Th>Role</Th><Th>Contact</Th><Th>Bookable</Th><Th>Status</Th><Th /></tr></thead>
            <tbody>{list.data!.data.map((s) => (
              <tr key={s.id}>
                <Td><span className="font-medium text-navy">{s.user.firstName} {s.user.lastName}</span><span className="block text-xs text-muted">{s.jobTitle}</span></Td>
                <Td>{titleCase(s.user.role.name)}</Td><Td>{s.user.email}<span className="block text-xs text-muted">{s.user.phone}</span></Td>
                <Td>{s.isBookable ? 'Yes' : 'No'}</Td><Td>{s.user.isActive ? 'Active' : <span className="text-zinc-500">Deactivated</span>}</Td>
                <Td className="text-right"><Button size="sm" variant="outline" onClick={() => setDlg({ kind: 'edit', s })}>Manage</Button></Td>
              </tr>))}</tbody>
          </TableWrap>
          <div className="mt-4"><Pagination meta={list.data!.meta} onPage={list.setPage} /></div>
        </>
      )}
      <Dialog open={!!dlg} onClose={() => setDlg(null)} title={dlg?.kind === 'edit' ? `${dlg.s.user.firstName} ${dlg.s.user.lastName}` : 'Add staff member'} wide>
        {dlg?.kind === 'new' && <NewStaff onDone={() => { setDlg(null); void list.refetch(); }} />}
        {dlg?.kind === 'edit' && <EditStaff s={dlg.s} canEdit={canEdit} onDone={() => { setDlg(null); void list.refetch(); }} />}
      </Dialog>
    </>
  );
}

function NewStaff({ onDone }: { onDone: () => void }) {
  const [f, setF] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '', jobTitle: '', role: 'STAFF' });
  const [err, setErr] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }));
  const create = useMutation({ mutationFn: () => adminApi.staffCreate( { ...f, phone: f.phone || undefined, jobTitle: f.jobTitle || undefined }), onSuccess: () => { toast.success('Staff member created'); onDone(); }, onError: (e: ApiError) => toast.error(e.message) });
  const submit = () => {
    const e: Record<string, string> = {};
    if (!f.firstName.trim()) e.firstName = 'Required'; if (!f.lastName.trim()) e.lastName = 'Required';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Enter a valid email';
    if (f.phone && !phoneSchema.safeParse(f.phone).success) e.phone = 'Invalid phone number';
    const pw = passwordSchema.safeParse(f.password); if (!pw.success) e.password = pw.error.issues[0].message;
    setErr(e); if (!Object.keys(e).length) create.mutate();
  };
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="First name" required error={err.firstName}>{(p) => <Input value={f.firstName} onChange={(e) => set('firstName', e.target.value)} {...p} />}</Field>
      <Field label="Last name" required error={err.lastName}>{(p) => <Input value={f.lastName} onChange={(e) => set('lastName', e.target.value)} {...p} />}</Field>
      <Field label="Email (sign-in)" required error={err.email}>{(p) => <Input type="email" value={f.email} onChange={(e) => set('email', e.target.value)} {...p} />}</Field>
      <Field label="Phone" error={err.phone}>{(p) => <Input type="tel" value={f.phone} onChange={(e) => set('phone', e.target.value)} {...p} />}</Field>
      <Field label="Job title">{(p) => <Input value={f.jobTitle} onChange={(e) => set('jobTitle', e.target.value)} {...p} />}</Field>
      <Field label="Access level">{(p) => <Select value={f.role} onChange={(e) => set('role', e.target.value)} {...p}><option value="STAFF">Staff — sees assigned jobs only</option><option value="OPERATIONS_MANAGER">Operations Manager</option></Select>}</Field>
      <Field label="Initial password" required error={err.password} help="Share it securely; they can change it after signing in." className="sm:col-span-2">{(p) => <PasswordInput autoComplete="new-password" value={f.password} onChange={(e) => set('password', e.target.value)} {...p} />}</Field>
      <div className="flex justify-end gap-3 sm:col-span-2"><Button variant="ghost" onClick={onDone}>Cancel</Button><Button variant="gold" loading={create.isPending} onClick={submit}>Create</Button></div>
    </div>
  );
}

function EditStaff({ s, canEdit, onDone }: { s: StaffMember; canEdit: boolean; onDone: () => void }) {
  const qc = useQueryClient();
  const [jobTitle, setJobTitle] = useState(s.jobTitle ?? '');
  const [bookable, setBookable] = useState(s.isBookable);
  const [active, setActive] = useState(s.user.isActive);
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);
  const save = useMutation({ mutationFn: () => adminApi.staffUpdate(s.id, { jobTitle, isBookable: bookable, isActive: active }), onSuccess: () => { toast.success('Saved'); setConfirmDeactivate(false); void qc.invalidateQueries({ queryKey: ['admin-staff'] }); onDone(); }, onError: (e: ApiError) => toast.error(e.message) });
  const sched = useQuery({ queryKey: ['staff-schedule', s.id], queryFn: () => adminApi.staffSchedule(s.id, { from: new Date().toISOString().slice(0, 10) }) as Promise<{ id: string; startsAt: string; booking: { reference: string; contactName: string; service: { name: string } } }[]> });
  return (
    <div className="space-y-6">
      <fieldset disabled={!canEdit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Job title">{(p) => <Input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} {...p} />}</Field>
        <div className="space-y-2 pt-6"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={bookable} onChange={(e) => setBookable(e.target.checked)} className="accent-[#071B3B]" />Can be assigned to bookings</label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="accent-[#071B3B]" />Account active</label></div>
        {canEdit && <div className="sm:col-span-2"><Button variant="gold" loading={save.isPending} onClick={() => s.user.isActive && !active ? setConfirmDeactivate(true) : save.mutate()}>Save</Button></div>}
      </fieldset>
      <section><h3 className="mb-2 text-lg">Working days & hours</h3><HoursEditor getPath={`/admin/staff/${s.id}/availability`} putPath={`/admin/staff/${s.id}/availability`} canEdit={canEdit} emptyHint="No custom hours — this person follows the business hours." /></section>
      <section><h3 className="mb-2 text-lg">Upcoming assignments</h3>
        {sched.isLoading ? <Skeleton className="h-16" /> : sched.data?.length ? <ul className="divide-y divide-line border-y border-line text-sm">{sched.data.map((a) => <li key={a.id} className="flex justify-between gap-3 py-2"><span>{fmtDateTime(a.startsAt)}</span><span className="text-muted">{a.booking.service.name} · {a.booking.contactName} · {a.booking.reference}</span></li>)}</ul> : <p className="text-sm text-muted">Nothing assigned.</p>}
      </section>
      <ConfirmDialog
        open={confirmDeactivate}
        onClose={() => setConfirmDeactivate(false)}
        onConfirm={() => save.mutate()}
        title="Deactivate staff account?"
        message={`${s.user.firstName} will no longer be able to sign in. Existing booking history will be retained.`}
        confirmLabel="Deactivate account"
        loading={save.isPending}
      />
    </div>
  );
}
