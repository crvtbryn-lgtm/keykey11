export type KeyFormat =
  | 'hex'
  | 'base64'
  | 'base64url'
  | 'ascii'
  | 'uuid'
  | 'custom';

export type CaseMode = 'lower' | 'upper' | 'mixed';

export const KEY_FORMATS: readonly KeyFormat[] = [
  'hex',
  'base64',
  'base64url',
  'ascii',
  'uuid',
  'custom',
];

export const CASE_MODES: readonly CaseMode[] = ['lower', 'upper', 'mixed'];

export const MIN_CUSTOM_LENGTH = 1;
export const MAX_LENGTH = 1024;
export const API_MIN_LENGTH = 8;
export const MAX_COUNT = 100;
export const MAX_PREFIX_LENGTH = 64;
export const MAX_CHARSET_SIZE = 256;

const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.?';

export const ASCII_CHARSETS: Record<CaseMode, string> = {
  lower: `abcdefghijklmnopqrstuvwxyz0123456789${SYMBOLS}`,
  upper: `ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789${SYMBOLS}`,
  mixed: `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789${SYMBOLS}`,
};

export const FORMAT_META: Record<
  KeyFormat,
  { label: string; hint: string; lengthUnit: 'bytes' | 'chars' | 'fixed' }
> = {
  hex: { label: 'Hex', hint: '2 chars per byte', lengthUnit: 'bytes' },
  base64: { label: 'Base64', hint: 'standard, with padding', lengthUnit: 'bytes' },
  base64url: { label: 'Base64URL', hint: 'URL-safe, no padding', lengthUnit: 'bytes' },
  ascii: { label: 'ASCII', hint: 'printable charset', lengthUnit: 'chars' },
  uuid: { label: 'UUID v4', hint: '128-bit, 36 chars', lengthUnit: 'fixed' },
  custom: { label: 'Custom', hint: 'your own charset', lengthUnit: 'chars' },
};

export function isKeyFormat(value: string): value is KeyFormat {
  return (KEY_FORMATS as readonly string[]).includes(value);
}

export function isCaseMode(value: string): value is CaseMode {
  return (CASE_MODES as readonly string[]).includes(value);
}

export function getAsciiCharset(mode: CaseMode = 'mixed'): string {
  return ASCII_CHARSETS[mode];
}

/** Split a charset into user-perceived code points and remove duplicates (order preserved). */
export function normalizeCharset(charset: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const ch of Array.from(charset)) {
    if (!seen.has(ch)) {
      seen.add(ch);
      out.push(ch);
    }
  }
  return out;
}

export interface CharsetValidation {
  ok: boolean;
  chars: string[];
  error?: string;
}

export function validateCustomCharset(charset: string): CharsetValidation {
  const chars = normalizeCharset(charset);
  if (chars.length === 0) {
    return { ok: false, chars, error: 'Custom charset must not be empty.' };
  }
  if (chars.length > MAX_CHARSET_SIZE) {
    return {
      ok: false,
      chars,
      error: `Custom charset may contain at most ${MAX_CHARSET_SIZE} unique characters.`,
    };
  }
  for (const ch of chars) {
    const cp = ch.codePointAt(0) ?? 0;
    if (cp < 0x20 || cp === 0x7f) {
      return {
        ok: false,
        chars,
        error: 'Custom charset must not contain control characters.',
      };
    }
  }
  if (chars.length < 2) {
    return {
      ok: false,
      chars,
      error: 'Custom charset needs at least 2 unique characters.',
    };
  }
  return { ok: true, chars };
}

export function validatePrefix(prefix: string): string | null {
  if (prefix.length > MAX_PREFIX_LENGTH) {
    return `Prefix may be at most ${MAX_PREFIX_LENGTH} characters long.`;
  }
  if (/[\u0000-\u001f\u007f]/.test(prefix)) {
    return 'Prefix must not contain control characters.';
  }
  return null;
}

export function toHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

/**
 * Parse a hex string (optional 0x prefix, case-insensitive).
 * Returns null when the input is not valid even-length hex.
 */
export function parseHex(input: string): Uint8Array | null {
  let hex = input.trim();
  if (hex.startsWith('0x') || hex.startsWith('0X')) hex = hex.slice(2);
  if (hex.length % 2 !== 0) return null;
  if (!/^[0-9a-fA-F]*$/.test(hex)) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function toBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    const slice = bytes.subarray(i, i + chunk);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

export function toBase64Url(bytes: Uint8Array): string {
  return toBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function xorBytes(a: Uint8Array, b: Uint8Array): Uint8Array {
  const len = Math.max(a.length, b.length);
  const out = new Uint8Array(len);
  const aOff = len - a.length;
  const bOff = len - b.length;
  for (let i = 0; i < len; i++) {
    const av = i >= aOff ? a[i - aOff] : 0;
    const bv = i >= bOff ? b[i - bOff] : 0;
    out[i] = av ^ bv;
  }
  return out;
}

/**
 * XOR a list of hex-encoded shares. Shorter shares are left-padded with
 * zero bytes so that every share behaves like a big-endian integer.
 */
export function xorHexShares(shares: string[]): { ok: true; xorResult: string } | { ok: false; error: string } {
  if (shares.length === 0) return { ok: false, error: 'At least one share is required.' };
  const parsed: Uint8Array[] = [];
  for (let i = 0; i < shares.length; i++) {
    const bytes = parseHex(shares[i] ?? '');
    if (!bytes) return { ok: false, error: `Share #${i + 1} is not valid hex.` };
    if (bytes.length === 0) return { ok: false, error: `Share #${i + 1} is empty.` };
    parsed.push(bytes);
  }
  let acc = parsed[0];
  for (let i = 1; i < parsed.length; i++) acc = xorBytes(acc, parsed[i]);
  return { ok: true, xorResult: toHex(acc) };
}

export function bytesToHexDump(bytes: Uint8Array): string[] {
  return Array.from(bytes, (b) => `0x${b.toString(16).padStart(2, '0')}`);
}
