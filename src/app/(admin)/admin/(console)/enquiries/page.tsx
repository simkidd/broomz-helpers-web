'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { AdminTitle } from '@/components/admin/shell';
import { SearchBox, TableWrap, Td, Th } from '@/components/admin/search-box';
import { useAdminList } from '@/components/admin/use-list';
import { Button, Dialog, EmptyState, ErrorState, Field, Pagination, Select, Skeleton, StatusBadge, Textarea } from '@/components/ui';
import { ApiError } from '@/lib/api/client';
import { enquiriesApi } from '@/lib/api/modules/enquiries.api';
import type { Enquiry } from '@/lib/api/types';
import { fmtDateTime, titleCase } from '@/lib/format';
import { telHref } from '@/lib/format';

const STATUSES = ['NEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as const;

export default function EnquiriesPage() {
  const [status, setStatus] = useState('');
  const list = useAdminList<Enquiry>('admin-enquiries', '/admin/enquiries', { status: status || undefined });
  const [open, setOpen] = useState<Enquiry | null>(null);
  return (
    <>
      <AdminTitle title="Enquiries">
        <SearchBox value={list.search} onChange={list.setSearch} />
        <Select aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); list.resetPage(); }} className="w-full sm:w-44"><option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}</Select>
      </AdminTitle>
      {list.isError ? <ErrorState title="Couldn’t load enquiries" onRetry={() => list.refetch()} /> : list.isLoading ? <Skeleton className="h-48" /> : list.data!.data.length === 0 ? <EmptyState title="No enquiries" /> : (
        <>
          <TableWrap>
            <thead><tr><Th>From</Th><Th>About</Th><Th>Message</Th><Th>Status</Th><Th>Received</Th></tr></thead>
            <tbody>{list.data!.data.map((e) => (
              <tr key={e.id} tabIndex={0} className="cursor-pointer hover:bg-paper" onClick={() => setOpen(e)} onKeyDown={(k) => k.key === 'Enter' && setOpen(e)}>
                <Td className="font-medium text-navy">{e.name}<span className="block text-xs font-normal text-muted">{e.phone}</span></Td><Td>{e.category?.name ?? 'General'}</Td>
                <Td className="max-w-xs truncate">{e.message}</Td><Td><StatusBadge status={e.status === 'IN_PROGRESS' ? 'IN_PROGRESS_ENQ' : e.status} /></Td><Td>{fmtDateTime(e.createdAt)}</Td>
              </tr>))}</tbody>
          </TableWrap>
          <div className="mt-4"><Pagination meta={list.data!.meta} onPage={list.setPage} /></div>
        </>
      )}
      <Dialog open={!!open} onClose={() => setOpen(null)} title="Enquiry">{open && <Detail e={open} onDone={() => { setOpen(null); void list.refetch(); }} />}</Dialog>
    </>
  );
}

function Detail({ e, onDone }: { e: Enquiry; onDone: () => void }) {
  const qc = useQueryClient();
  const [status, setStatus] = useState<Enquiry['status']>(e.status);
  const [notes, setNotes] = useState(e.adminNotes ?? '');
  const save = useMutation({ mutationFn: () => enquiriesApi.adminUpdate(e.id, { status, adminNotes: notes || undefined }), onSuccess: () => { toast.success('Enquiry updated'); void qc.invalidateQueries({ queryKey: ['dashboard'] }); onDone(); }, onError: (x: ApiError) => toast.error(x.message) });
  return (
    <div className="space-y-4">
      <div><p className="font-serif text-xl text-navy">{e.name}</p><p className="text-sm"><a className="underline" href={telHref(e.phone)}>{e.phone}</a>{e.email && <> · <a className="underline" href={`mailto:${e.email}`}>{e.email}</a></>}</p><p className="text-xs text-muted">{fmtDateTime(e.createdAt)} · {e.category?.name ?? 'General enquiry'}</p></div>
      <p className="whitespace-pre-line border-l-4 border-gold bg-white p-4">{e.message}</p>
      <Field label="Status">{(p) => <Select value={status} onChange={(x) => setStatus(x.target.value as Enquiry['status'])} {...p}>{STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}</Select>}</Field>
      <Field label="Internal notes">{(p) => <Textarea rows={3} value={notes} onChange={(x) => setNotes(x.target.value)} {...p} />}</Field>
      <div className="flex justify-end gap-3"><Button variant="ghost" onClick={onDone}>Close</Button><Button variant="gold" loading={save.isPending} onClick={() => save.mutate()}>Save</Button></div>
    </div>
  );
}
