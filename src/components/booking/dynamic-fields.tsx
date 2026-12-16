'use client';

import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { Field, Input, Select, Textarea } from '@/components/ui';
import type { BookingField } from '@/lib/api/types';

/** Renders the service's own requirement fields (defined by admins in the API). */
export function DynamicFields({ fields, register, errors }: { fields: BookingField[]; register: UseFormRegister<Record<string, unknown>>; errors: FieldErrors<Record<string, unknown>> }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {fields.map((f) => {
        const err = errors[f.key]?.message as string | undefined;
        const wide = f.type === 'textarea' || f.type === 'multiselect';
        const cls = wide ? 'sm:col-span-2' : undefined;
        if (f.type === 'multiselect') {
          return (
            <fieldset key={f.key} className={`${cls} space-y-2`} aria-invalid={!!err}>
              <legend className="text-sm font-medium text-navy">{f.label}{f.required && <span className="text-red-700" aria-hidden> *</span>}</legend>
              <div className="flex flex-wrap gap-2">
                {f.options?.map((o) => (
                  <label key={o} className="flex cursor-pointer items-center gap-2 border border-line bg-white px-3 py-2 text-sm has-[:checked]:border-navy has-[:checked]:bg-navy/5">
                    <input type="checkbox" value={o} className="accent-[#071B3B]" {...register(f.key)} />{o}
                  </label>
                ))}
              </div>
              {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
            </fieldset>
          );
        }
        if (f.type === 'boolean') {
          return <label key={f.key} className={`${cls} flex items-center gap-2 text-sm text-navy`}><input type="checkbox" className="accent-[#071B3B]" {...register(f.key)} />{f.label}</label>;
        }
        return (
          <Field key={f.key} label={f.label} required={f.required} error={err} help={f.helpText} className={cls}>
            {(p) => f.type === 'textarea' ? <Textarea rows={4} placeholder={f.placeholder} {...p} {...register(f.key)} />
              : f.type === 'select' ? <Select {...p} {...register(f.key)}><option value="">Select…</option>{f.options?.map((o) => <option key={o} value={o}>{o}</option>)}</Select>
              : <Input type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.type === 'time' ? 'time' : f.type === 'phone' ? 'tel' : 'text'} min={f.min} max={f.max} placeholder={f.placeholder} {...p} {...register(f.key)} />}
          </Field>
        );
      })}
    </div>
  );
}
