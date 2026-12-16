'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button, Input, Spinner } from '@/components/ui';
import { ApiError } from '@/lib/api/client';
import { availabilityApi } from '@/lib/api/modules/availability.api';

interface Rule { dayOfWeek: number; startTime: string; endTime: string }
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DOW = [1, 2, 3, 4, 5, 6, 0]; // Monday-first display → API day numbers (0 = Sunday)

/** Weekly working hours. One window per day keeps it simple; days left off are closed. */
export function HoursEditor({ getPath, putPath, canEdit, emptyHint }: { getPath: string; putPath: string; canEdit: boolean; emptyHint?: string }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['hours', getPath], queryFn: async () => { const d = await availabilityApi.businessHoursGet(getPath) as Rule[] | { rules: Rule[] }; return Array.isArray(d) ? d : d.rules; } });
  const [rows, setRows] = useState<Record<number, { on: boolean; start: string; end: string }>>({});
  const [seeded, setSeeded] = useState<Rule[] | null>(null);
  if (q.data && seeded !== q.data) {
    setSeeded(q.data);
    setRows(Object.fromEntries(DOW.map((d) => { const r = q.data!.find((x) => x.dayOfWeek === d); return [d, { on: !!r, start: r?.startTime ?? '08:00', end: r?.endTime ?? '17:00' }]; })));
  }
  const save = useMutation({
    mutationFn: () => availabilityApi.businessHoursUpdate(putPath, { rules: DOW.filter((d) => rows[d]?.on).map((d) => ({ dayOfWeek: d, startTime: rows[d].start, endTime: rows[d].end })) }),
    onSuccess: () => { toast.success('Working hours saved'); void qc.invalidateQueries({ queryKey: ['hours', getPath] }); }, onError: (e: ApiError) => toast.error(e.message),
  });
  if (q.isLoading) return <Spinner />;
  const bad = DOW.some((d) => rows[d]?.on && rows[d].end <= rows[d].start);
  return (
    <div className="space-y-2">
      {emptyHint && q.data?.length === 0 && <p className="text-sm text-muted">{emptyHint}</p>}
      {DOW.map((d, i) => (
        <div key={d} className="flex flex-wrap items-center gap-3">
          <label className="flex w-32 items-center gap-2 text-sm"><input type="checkbox" disabled={!canEdit} checked={!!rows[d]?.on} onChange={(e) => setRows((r) => ({ ...r, [d]: { ...r[d], on: e.target.checked } }))} className="accent-[#071B3B]" />{DAYS[i]}</label>
          <Input type="time" aria-label={`${DAYS[i]} opens`} disabled={!canEdit || !rows[d]?.on} value={rows[d]?.start ?? ''} onChange={(e) => setRows((r) => ({ ...r, [d]: { ...r[d], start: e.target.value } }))} className="w-32" />
          <span className="text-muted">to</span>
          <Input type="time" aria-label={`${DAYS[i]} closes`} disabled={!canEdit || !rows[d]?.on} value={rows[d]?.end ?? ''} onChange={(e) => setRows((r) => ({ ...r, [d]: { ...r[d], end: e.target.value } }))} className="w-32" />
        </div>
      ))}
      {bad && <p role="alert" className="text-sm text-red-700">Closing time must be after opening time.</p>}
      {canEdit && <Button variant="gold" size="sm" disabled={bad} loading={save.isPending} onClick={() => save.mutate()}>Save hours</Button>}
    </div>
  );
}
