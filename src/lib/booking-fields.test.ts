import { describe, expect, it } from 'vitest';
import type { BookingField } from '@/lib/api/types';
import { buildDetailsSchema, cleanDetails, defaultDetails } from './booking-fields';

const fields: BookingField[] = [
  { key: 'propertyType', label: 'Property type', type: 'select', required: true, options: ['Office', 'Home / Apartment'] },
  { key: 'pestProblem', label: 'Pest problem', type: 'multiselect', required: true, options: ['Rodents', 'Ants'] },
  { key: 'parcelCount', label: 'Parcels', type: 'number', required: false, min: 1, max: 10 },
  { key: 'notes', label: 'Notes', type: 'textarea', required: false },
];

describe('dynamic booking requirements', () => {
  const schema = buildDetailsSchema(fields);
  it('requires required fields and accepts valid answers', () => {
    expect(schema.safeParse(defaultDetails(fields)).success).toBe(false);
    expect(schema.safeParse({ ...defaultDetails(fields), propertyType: 'Office', pestProblem: ['Rodents'] }).success).toBe(true);
  });
  it('enforces numeric bounds only when a value is given', () => {
    const base = { ...defaultDetails(fields), propertyType: 'Office', pestProblem: ['Ants'] };
    expect(schema.safeParse({ ...base, parcelCount: 50 }).success).toBe(false);
    expect(schema.safeParse({ ...base, parcelCount: '3' }).success).toBe(true);
  });
  it('removes empty optional answers before submission', () => {
    expect(cleanDetails({ a: '', b: [], c: 'x', d: 0, e: false })).toEqual({ c: 'x', d: 0, e: false });
  });
});
