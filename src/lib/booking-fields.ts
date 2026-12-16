import { z } from 'zod';
import type { BookingField } from '@/lib/api/types';
import { phoneSchema } from './schemas';

/** Moving & logistics carry their addresses in the requirement fields; every other service needs a location. */
export const LOCATION_OPTIONAL_KINDS = ['MOVING', 'LOGISTICS'];

/** Client-side mirror of the API's validation, so people see mistakes before submitting. The server remains the authority. */
export function buildDetailsSchema(fields: BookingField[]) {
  const shape: Record<string, z.ZodType> = {};
  for (const f of fields) {
    const req = f.required;
    let t: z.ZodType;
    switch (f.type) {
      case 'number': {
        let n = z.coerce.number({ error: `${f.label} must be a number` });
        if (f.min !== undefined) n = n.min(f.min, `${f.label} must be at least ${f.min}`);
        if (f.max !== undefined) n = n.max(f.max, `${f.label} must be at most ${f.max}`);
        t = req ? n : z.union([z.literal(''), n]);
        break;
      }
      case 'select': t = req ? z.string().min(1, `Choose ${f.label.toLowerCase()}`) : z.string(); break;
      case 'multiselect': t = req ? z.array(z.string()).min(1, `Choose at least one`) : z.array(z.string()); break;
      case 'boolean': t = z.boolean(); break;
      case 'phone': t = req ? phoneSchema : z.union([z.literal(''), phoneSchema]); break;
      default: t = req ? z.string().trim().min(1, `${f.label} is required`) : z.string();
    }
    shape[f.key] = t;
  }
  return z.object(shape);
}

export function defaultDetails(fields: BookingField[]): Record<string, unknown> {
  return Object.fromEntries(fields.map((f) => [f.key, f.type === 'multiselect' ? [] : f.type === 'boolean' ? false : '']));
}

/** Drop empty optional answers before sending. */
export function cleanDetails(values: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(values).filter(([, v]) => !(v === '' || v === undefined || v === null || (Array.isArray(v) && v.length === 0))));
}
