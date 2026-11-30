import { describe, it, expect } from 'vitest';
import {
  computeSHA256,
  formatHash,
  formatCurrency,
  formatDate,
  formatDateTime
} from '../utils/crypto';

describe('computeSHA256', () => {
  it('produces a 64-char hex string for text input', async () => {
    const hash = await computeSHA256('hello world');
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });

  it('produces identical hashes for identical content (collision detection base case)', async () => {
    const a = await computeSHA256('TATA CONSULTANCY SERVICES - PROVISIONAL APPOINTMENT');
    const b = await computeSHA256('TATA CONSULTANCY SERVICES - PROVISIONAL APPOINTMENT');
    expect(a).toBe(b);
  });

  it('produces different hashes for different content (avalanche effect)', async () => {
    const a = await computeSHA256('Offer for Alex Mercer - $195,000');
    const b = await computeSHA256('Offer for Alex Mercer - $285,000');
    expect(a).not.toBe(b);
  });

  it('produces different hashes for empty vs single-space input', async () => {
    const a = await computeSHA256('');
    const b = await computeSHA256(' ');
    expect(a).not.toBe(b);
  });

  it('returns a deterministic hash for a known input', async () => {
    // "abc" has the well-known SHA-256 hash below.
    const hash = await computeSHA256('abc');
    expect(hash).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
    );
  });

  it('accepts ArrayBuffer input as well as strings', async () => {
    const encoder = new TextEncoder();
    const buf = encoder.encode('abc').buffer as ArrayBuffer;
    const hash = await computeSHA256(buf);
    expect(hash).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
    );
  });
});

describe('formatHash', () => {
  it('truncates long hex strings with an ellipsis', () => {
    const long = 'a'.repeat(64);
    const out = formatHash(long, 4, 4);
    expect(out).toBe('aaaa...aaaa');
  });

  it('returns the original string when shorter than the requested prefix', () => {
    expect(formatHash('abc', 10, 8)).toBe('abc');
    expect(formatHash('', 10, 8)).toBe('');
  });

  it('uses the default start/end lengths when none are provided', () => {
    const long = '0123456789abcdef'.repeat(4);
    const out = formatHash(long);
    expect(out).toContain('...');
    expect(out.length).toBeLessThan(long.length);
  });
});

describe('formatCurrency', () => {
  it('formats USD amounts without decimals', () => {
    expect(formatCurrency(195000, 'USD')).toBe('$195,000');
  });

  it('formats INR amounts', () => {
    expect(formatCurrency(1150000, 'INR')).toBe('₹1,150,000');
  });

  it('falls back gracefully for an unknown currency', () => {
    const out = formatCurrency(1000, 'XYZ');
    expect(out).toContain('XYZ');
    expect(out).toContain('1,000');
  });
});

describe('formatDate', () => {
  it('formats an ISO date in en-US short format', () => {
    const out = formatDate('2024-11-22T09:30:00Z');
    expect(out).toMatch(/Nov/);
    expect(out).toMatch(/2024/);
  });

  it('does not throw and returns a string when parsing fails', () => {
    // The existing implementation does not throw on invalid input — it
    // returns the locale-formatted "Invalid Date" string. We verify the
    // function remains non-throwing and returns a string.
    const out = formatDate('not-a-date');
    expect(typeof out).toBe('string');
    expect(out.length).toBeGreaterThan(0);
  });
});

describe('formatDateTime', () => {
  it('includes both date and time portions', () => {
    const out = formatDateTime('2024-11-22T09:30:00Z');
    expect(out).toMatch(/2024/);
    // Time portion should contain a colon (HH:MM)
    expect(out).toMatch(/\d{1,2}:\d{2}/);
  });
});
