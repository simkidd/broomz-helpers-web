import { describe, expect, it } from 'vitest';
import { enquirySchema, passwordSchema, phoneSchema, registerSchema } from './schemas';

describe('phone validation', () => {
  it.each(['09073158159', '0903 275 1456', '+2349073158159', '2349073158159', '+447700900123'])('accepts %s', (v) => expect(phoneSchema.safeParse(v).success).toBe(true));
  it.each(['12345', '0907315815', 'abc', ''])('rejects %s', (v) => expect(phoneSchema.safeParse(v).success).toBe(false));
});

describe('forms', () => {
  it('enforces the same password rule as the API', () => {
    expect(passwordSchema.safeParse('short1').success).toBe(false);
    expect(passwordSchema.safeParse('longpasswordonly').success).toBe(false);
    expect(passwordSchema.safeParse('GoodPassword12').success).toBe(true);
  });
  it('validates enquiry and registration input', () => {
    expect(enquirySchema.safeParse({ name: 'A', phone: '09073158159', email: '', categoryId: '', message: 'Hello there' }).success).toBe(false);
    expect(enquirySchema.safeParse({ name: 'Ada', phone: '09073158159', email: '', categoryId: '', message: 'Hello there' }).success).toBe(true);
    expect(registerSchema.safeParse({ fullName: 'Ada Obi', email: 'ADA@Example.com', phone: '09073158159', password: 'GoodPassword12' }).success).toBe(true);
  });
});
