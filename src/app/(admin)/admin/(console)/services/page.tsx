'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { AdminTitle } from '@/components/admin/shell';
import { FieldBuilder } from '@/components/admin/field-builder';
import { ImageField } from '@/components/admin/image-field';
import { SearchBox, TableWrap, Td, Th } from '@/components/admin/search-box';
import { useAdminList } from '@/components/admin/use-list';
import { Button, ConfirmDialog, Dialog, EmptyState, ErrorState, Field, Input, Pagination, Select, Skeleton, Textarea } from '@/components/ui';
import { ApiError } from '@/lib/api/client';
import { adminApi } from '@/lib/api/modules/admin.api';
import { servicesApi } from '@/lib/api/modules/services.api';
import { useUser } from '@/hooks/use-user';
import { ADMIN_ROLES, type BookingField, type Category, type DepositType, type PricingModel, type Service } from '@/lib/api/types';
import { formatKobo, formatNairaInput, koboToNairaInput, nairaToKobo, titleCase } from '@/lib/format';

const KINDS = ['GENERAL', 'JANITORIAL', 'WASTE_MANAGEMENT', 'FUMIGATION', 'DESIGN', 'MOVING', 'ERRAND', 'LOGISTICS'];
const PRICING: PricingModel[] = ['QUOTATION_REQUIRED', 'CONSULTATION_REQUIRED', 'STARTING_FROM', 'FIXED'];

interface Form {
  name: string; categoryId: string; summary: string; description: string; imageUrl: string; benefits: string; kind: string; pricingModel: PricingModel; basePrice: string;
  depositType: DepositType; depositValue: string; duration: string; buffer: string; capacity: string; isActive: boolean; requiresScheduling: boolean; bookingFields: BookingField[];
}
const blank = (categoryId = ''): Form => ({ name: '', categoryId, summary: '', description: '', imageUrl: '', benefits: '', kind: 'GENERAL', pricingModel: 'QUOTATION_REQUIRED', basePrice: '', depositType: 'NONE', depositValue: '', duration: '', buffer: '', capacity: '1', isActive: true, requiresScheduling: true, bookingFields: [] });

export default function ServicesPage() {
  const { user } = useUser();
  const canEdit = !!user && ADMIN_ROLES.includes(user.role);
  const list = useAdminList<Service>('admin-services', '/admin/services', {});
  const cats = useQuery({ queryKey: ['categories-admin'], queryFn: () => adminApi.categories() as Promise<Category[]> });
  const [editing, setEditing] = useState<{ svc: Service | null } | null>(null);
  const [deleting, setDeleting] = useState<Service | null>(null);
  const [deactivatePrompt, setDeactivatePrompt] = useState<Service | null>(null);
  const remove = useMutation({
    mutationFn: (id: string) => servicesApi.adminRemove(id),
    onSuccess: () => {
      toast.success('Service deleted');
      setDeleting(null);
      void list.refetch();
    },
    onError: (e: ApiError, id: string) => {
      if (e.status === 409 && deleting?.id === id) {
        setDeactivatePrompt(deleting);
        setDeleting(null);
        return;
      }
      toast.error(e.message);
    },
  });
  const deactivate = useMutation({
    mutationFn: (id: string) => servicesApi.adminUpdate(id, { isActive: false }),
    onSuccess: () => {
      toast.success('Service deactivated');
      setDeactivatePrompt(null);
      void list.refetch();
    },
    onError: (e: ApiError) => toast.error(e.message),
  });

  return (
    <>
      <AdminTitle title="Services"><SearchBox value={list.search} onChange={list.setSearch} />{canEdit && <Button variant="gold" onClick={() => setEditing({ svc: null })}>New service</Button>}</AdminTitle>
      {list.isError ? <ErrorState title="Couldn’t load services" onRetry={() => list.refetch()} /> : list.isLoading ? <Skeleton className="h-64" /> : list.data!.data.length === 0 ? <EmptyState title="No services" /> : (
        <>
          <TableWrap>
            <thead><tr><Th>Service</Th><Th>Category</Th><Th>Pricing</Th><Th>Status</Th><Th /></tr></thead>
            <tbody>{list.data!.data.map((s) => (
              <tr key={s.id}>
                <Td><span className="font-medium text-navy">{s.name}</span><span className="block text-xs text-muted">/{s.slug}</span></Td><Td>{s.category.name}</Td>
                <Td>{titleCase(s.pricingModel)}{s.basePriceKobo !== null && <span className="block text-xs text-muted">{formatKobo(s.basePriceKobo)}</span>}</Td>
                <Td><span className={s.isActive ? 'text-emerald-700' : 'text-zinc-500'}>{s.isActive ? 'Active' : 'Inactive'}</span></Td>
                <Td className="text-right"><div className="flex justify-end gap-2"><Button size="sm" variant="outline" onClick={() => setEditing({ svc: s })}>{canEdit ? 'Edit' : 'View'}</Button>{canEdit && <Button size="sm" variant="danger" aria-label={`Delete ${s.name}`} onClick={() => setDeleting(s)}><Trash2 className="size-4" aria-hidden /></Button>}</div></Td>
              </tr>))}</tbody>
          </TableWrap>
          <div className="mt-4"><Pagination meta={list.data!.meta} onPage={list.setPage} /></div>
        </>
      )}
      <Dialog open={!!editing} onClose={() => setEditing(null)} title={editing?.svc ? `Edit ${editing.svc.name}` : 'New service'} wide>
        {editing && <ServiceForm key={editing.svc?.id ?? 'new'} svc={editing.svc} categories={cats.data ?? []} readOnly={!canEdit} onDone={() => { setEditing(null); void list.refetch(); }} />}
      </Dialog>
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        title="Delete service?"
        message={`${deleting?.name ?? 'This service'} will be permanently removed if it has no booking history.`}
        loading={remove.isPending}
      />
      <ConfirmDialog
        open={!!deactivatePrompt}
        onClose={() => setDeactivatePrompt(null)}
        onConfirm={() => deactivatePrompt && deactivate.mutate(deactivatePrompt.id)}
        title="Deactivate service instead?"
        message={`${deactivatePrompt?.name ?? 'This service'} has existing bookings and cannot be permanently deleted. Deactivate it to hide it from the website?`}
        confirmLabel="Deactivate service"
        loading={deactivate.isPending}
      />
    </>
  );
}

function ServiceForm({ svc, categories, readOnly, onDone }: { svc: Service | null; categories: Category[]; readOnly: boolean; onDone: () => void }) {
  const qc = useQueryClient();
  const [f, setF] = useState<Form>(() => svc ? {
    name: svc.name, categoryId: svc.categoryId, summary: svc.summary ?? '', description: svc.description, imageUrl: svc.imageUrl ?? '', benefits: svc.benefits.join('\n'), kind: svc.kind, pricingModel: svc.pricingModel,
    basePrice: koboToNairaInput(svc.basePriceKobo), depositType: svc.depositType,
    depositValue: svc.depositType === 'PERCENTAGE' ? String((svc.depositValue ?? 0) / 100) : koboToNairaInput(svc.depositValue),
    duration: svc.estimatedDurationMinutes?.toString() ?? '', buffer: svc.bufferMinutes?.toString() ?? '', capacity: String(svc.capacity), isActive: svc.isActive, requiresScheduling: svc.requiresScheduling, bookingFields: svc.bookingFields,
  } : blank(categories[0]?.id));
  const [err, setErr] = useState<Record<string, string>>({});
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));

  const save = useMutation({
    mutationFn: (body: object) => (svc ? servicesApi.adminUpdate(svc.id, body) : servicesApi.adminCreate(body)),
    onSuccess: () => { toast.success(svc ? 'Service updated' : 'Service created'); void qc.invalidateQueries({ queryKey: ['admin-services'] }); onDone(); },
    onError: (e: ApiError) => toast.error(e.message),
  });

  const submit = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = 'Enter a name';
    if (!f.categoryId) e.categoryId = 'Choose a category';
    if (f.description.trim().length < 10) e.description = 'Describe the service (at least 10 characters)';
    const base = f.basePrice ? nairaToKobo(f.basePrice) : null;
    if (f.basePrice && base === null) e.basePrice = 'Enter an amount in naira';
    if (f.pricingModel === 'FIXED' && !base) e.basePrice = 'Fixed pricing needs a price';
    let depositValue: number | null = null;
    if (f.depositType !== 'NONE') {
      if (f.depositType === 'PERCENTAGE') { const p = Number(f.depositValue); depositValue = Number.isFinite(p) && p > 0 && p <= 100 ? Math.round(p * 100) : null; }
      else depositValue = nairaToKobo(f.depositValue);
      if (!depositValue) e.depositValue = f.depositType === 'PERCENTAGE' ? 'Enter a percentage between 1 and 100' : 'Enter an amount in naira';
    }
    setErr(e);
    if (Object.keys(e).length) return;
    const int = (s: string) => (s.trim() ? Number(s) : null);
    save.mutate({
      ...(svc ? {} : { kind: f.kind }), categoryId: f.categoryId, name: f.name.trim(), summary: f.summary.trim() || undefined, description: f.description.trim(), imageUrl: f.imageUrl.trim() || undefined,
      benefits: f.benefits.split('\n').map((s) => s.trim()).filter(Boolean), isActive: f.isActive, requiresScheduling: f.requiresScheduling,
      pricingModel: f.pricingModel, basePriceKobo: base, depositType: f.depositType, depositValue,
      estimatedDurationMinutes: int(f.duration), bufferMinutes: int(f.buffer), capacity: Number(f.capacity) || 1,
      bookingFields: f.bookingFields.filter((x) => x.label.trim()),
    });
  };

  return (
    <fieldset disabled={readOnly} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" required error={err.name}>{(p) => <Input value={f.name} onChange={(e) => set('name', e.target.value)} {...p} />}</Field>
        <Field label="Category" required error={err.categoryId}>{(p) => <Select value={f.categoryId} onChange={(e) => set('categoryId', e.target.value)} {...p}><option value="">Select…</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>}</Field>
        <Field label="Short summary" className="sm:col-span-2">{(p) => <Input value={f.summary} onChange={(e) => set('summary', e.target.value)} maxLength={300} {...p} />}</Field>
        <Field label="Description" required error={err.description} className="sm:col-span-2">{(p) => <Textarea rows={5} value={f.description} onChange={(e) => set('description', e.target.value)} {...p} />}</Field>
        <Field label="Benefits (one per line)" help="Only add benefits you can stand behind." className="sm:col-span-2">{(p) => <Textarea rows={3} value={f.benefits} onChange={(e) => set('benefits', e.target.value)} {...p} />}</Field>
      </div>
      <ImageField value={f.imageUrl} onChange={(u) => set('imageUrl', u)} folder="services" label="Service image" />

      <div className="grid gap-4 border-t border-line pt-5 sm:grid-cols-3">
        {!svc && <Field label="Type of service" help="Chooses the starting booking requirements">{(p) => <Select value={f.kind} onChange={(e) => set('kind', e.target.value)} {...p}>{KINDS.map((k) => <option key={k}>{k}</option>)}</Select>}</Field>}
        <Field label="Pricing model">{(p) => <Select value={f.pricingModel} onChange={(e) => set('pricingModel', e.target.value as PricingModel)} {...p}>{PRICING.map((k) => <option key={k} value={k}>{titleCase(k)}</option>)}</Select>}</Field>
        <Field label="Base price (₦, optional)" error={err.basePrice} help="Never shown unless you set it.">{(p) => <Input inputMode="decimal" value={f.basePrice} onChange={(e) => set('basePrice', formatNairaInput(e.target.value))} {...p} />}</Field>
        <Field label="Deposit">{(p) => <Select value={f.depositType} onChange={(e) => set('depositType', e.target.value as DepositType)} {...p}><option value="NONE">No deposit rule</option><option value="PERCENTAGE">Percentage of quote</option><option value="FIXED_AMOUNT">Fixed amount</option></Select>}</Field>
        {f.depositType !== 'NONE' && <Field label={f.depositType === 'PERCENTAGE' ? 'Deposit (%)' : 'Deposit (₦)'} error={err.depositValue}>{(p) => <Input inputMode="decimal" value={f.depositValue} onChange={(e) => set('depositValue', f.depositType === 'FIXED_AMOUNT' ? formatNairaInput(e.target.value) : e.target.value)} {...p} />}</Field>}
      </div>

      <div className="grid gap-4 border-t border-line pt-5 sm:grid-cols-4">
        <label className="flex items-center gap-2 text-sm sm:col-span-4"><input type="checkbox" checked={f.requiresScheduling} onChange={(e) => set('requiresScheduling', e.target.checked)} className="accent-[#071B3B]" />Customers choose a date and time slot</label>
        <Field label="Duration (minutes)">{(p) => <Input type="number" min={15} value={f.duration} onChange={(e) => set('duration', e.target.value)} {...p} />}</Field>
        <Field label="Buffer after (minutes)">{(p) => <Input type="number" min={0} value={f.buffer} onChange={(e) => set('buffer', e.target.value)} {...p} />}</Field>
        <Field label="Bookings per slot" help="Number of crews">{(p) => <Input type="number" min={1} value={f.capacity} onChange={(e) => set('capacity', e.target.value)} {...p} />}</Field>
        <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={f.isActive} onChange={(e) => set('isActive', e.target.checked)} className="accent-[#071B3B]" />Active (visible & bookable)</label>
      </div>

      <div className="border-t border-line pt-5"><h3 className="mb-3 text-lg">Booking requirements</h3><FieldBuilder fields={f.bookingFields} onChange={(x) => set('bookingFields', x)} /></div>
      {!readOnly && <div className="flex justify-end gap-3 border-t border-line pt-4"><Button variant="ghost" type="button" onClick={onDone}>Cancel</Button><Button variant="gold" type="button" loading={save.isPending} onClick={submit}>{svc ? 'Save changes' : 'Create service'}</Button></div>}
    </fieldset>
  );
}
