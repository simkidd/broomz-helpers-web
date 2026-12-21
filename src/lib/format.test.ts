import { describe, expect, it } from 'vitest';
import { formatKobo, formatNairaInput, koboToNairaInput, nairaToKobo, telHref, waHref } from './format';

describe('money formatting (kobo ↔ naira)', () => {
  it('formats integer kobo', () => {
    expect(formatKobo(150000)).toBe('₦1,500');
    expect(formatKobo(1999)).toBe('₦19.99');
    expect(formatKobo(1050)).toBe('₦10.50');
    expect(formatKobo(-1999)).toBe('-₦19.99');
    expect(formatKobo(null)).toBe('—');
  });
  it('parses naira input to kobo without float error', () => {
    expect(nairaToKobo('1,500')).toBe(150000);
    expect(nairaToKobo('19.99')).toBe(1999);
    expect(nairaToKobo('0.1')).toBe(10);
    expect(nairaToKobo('abc')).toBeNull();
    expect(nairaToKobo('1.234')).toBeNull();
    expect(koboToNairaInput(150000)).toBe('1,500');
    expect(koboToNairaInput(1999)).toBe('19.99');
    expect(formatNairaInput('10100')).toBe('10,100');
    expect(formatNairaInput('10100.5')).toBe('10,100.5');
  });
});

describe('contact links', () => {
  it('builds tel and wa.me links from Nigerian numbers', () => {
    expect(telHref('09073158159')).toBe('tel:+2349073158159');
    expect(waHref('09073158159', 'Hi there')).toBe('https://wa.me/2349073158159?text=Hi%20there');
    expect(waHref('+234 907 315 8159', 'x')).toContain('wa.me/2349073158159');
  });
});
