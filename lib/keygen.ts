import {
  type CaseMode,
  type KeyFormat,
  MAX_COUNT,
  MAX_LENGTH,
  getAsciiCharset,
  toBase64,
  toBase64Url,
  toHex,
  validateCustomCharset,
  validatePrefix,
  xorBytes,
} from './formats';

export interface GenerateOptions {
  case?: CaseMode;
  prefix?: string;
  charset?: string;
}

const UINT32_RANGE = 0x1_0000_0000;

function getCrypto(): Crypto {
  const c = globalThis.crypto;
  if (!c || typeof c.getRandomValues !== 'function') {
    throw new Error('Web Crypto API is not available in this environment.');
  }
  return c;
}

/** Cryptographically secure random bytes. Never uses Math.random(). */
export function generateBytes(length: number): Uint8Array {
  if (!Number.isInteger(length) || length < 0 || length > 1_048_576) {
    throw new Error('Invalid byte length.');
  }
  const buf = new Uint8Array(length);
  getCrypto().getRandomValues(buf);
  return buf;
}

/** Uniform random integer in [0, maxExclusive) via rejection sampling. */
export function randomInt(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive < 1 || maxExclusive > UINT32_RANGE) {
    throw new Error('Invalid range.');
  }
  if (maxExclusive === 1) return 0;
  const limit = Math.floor(UINT32_RANGE / maxExclusive) * maxExclusive;
  const pool = new Uint32Array(1);
  for (;;) {
    getCrypto().getRandomValues(pool);
    const v = pool[0];
    if (v < limit) return v % maxExclusive;
  }
}

/** Pick `length` characters uniformly from `chars` (no modulo bias). */
export function randomChars(chars: readonly string[], length: number): string {
  if (chars.length === 0) throw new Error('Charset is empty.');
  if (chars.length === 1) return chars[0].repeat(length);

  const max = chars.length;
  const limit = Math.floor(UINT32_RANGE / max) * max;
  const batchSize = 256;
  const pool = new Uint32Array(batchSize);
  let poolIndex = batchSize;
  let out = '';

  while (out.length < length) {
    if (poolIndex >= batchSize) {
      getCrypto().getRandomValues(pool);
      poolIndex = 0;
    }
    const v = pool[poolIndex++];
    if (v < limit) out += chars[v % max];
  }
  return out;
}

export function toUuidV4(): string {
  const c = getCrypto();
  if (typeof c.randomUUID === 'function') {
    try {
      return c.randomUUID();
    } catch {
      // Some non-secure contexts expose randomUUID but refuse to run it.
    }
  }
  const b = generateBytes(16);
  b[6] = (b[6] & 0x0f) | 0x40; // version 4
  b[8] = (b[8] & 0x3f) | 0x80; // RFC 4122 variant
  const h = toHex(b);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function randomCaseHex(bytes: Uint8Array): string {
  const lower = toHex(bytes);
  const bits = generateBytes(lower.length);
  let out = '';
  for (let i = 0; i < lower.length; i++) {
    out += bits[i] & 1 ? lower[i].toUpperCase() : lower[i];
  }
  return out;
}

/**
 * Generate a single key locally (browser) or on the Edge runtime.
 * All randomness comes from Web Crypto `getRandomValues` / `randomUUID`.
 */
export function generateKey(format: KeyFormat, length: number, options: GenerateOptions = {}): string {
  const prefix = options.prefix ?? '';
  const prefixError = validatePrefix(prefix);
  if (prefixError) throw new Error(prefixError);

  if (format !== 'uuid' && (!Number.isInteger(length) || length < 1 || length > MAX_LENGTH)) {
    throw new Error(`Length must be an integer between 1 and ${MAX_LENGTH}.`);
  }

  const mode: CaseMode = options.case ?? 'mixed';

  switch (format) {
    case 'hex': {
      const hex = toHex(generateBytes(length));
      let core: string;
      if (mode === 'upper') core = hex.toUpperCase();
      else if (mode === 'mixed') core = randomCaseHex(generateBytes(length));
      else core = hex;
      return prefix + core;
    }
    case 'base64':
      return prefix + toBase64(generateBytes(length));
    case 'base64url':
      return prefix + toBase64Url(generateBytes(length));
    case 'ascii': {
      const chars = Array.from(getAsciiCharset(mode));
      return prefix + randomChars(chars, length);
    }
    case 'uuid':
      return prefix + toUuidV4();
    case 'custom': {
      const check = validateCustomCharset(options.charset ?? '');
      if (!check.ok) throw new Error(check.error ?? 'Invalid custom charset.');
      return prefix + randomChars(check.chars, length);
    }
    default:
      throw new Error(`Unsupported format: ${String(format)}`);
  }
}

export function generateKeys(
  format: KeyFormat,
  length: number,
  count: number,
  options: GenerateOptions = {},
): string[] {
  if (!Number.isInteger(count) || count < 1 || count > MAX_COUNT) {
    throw new Error(`Count must be an integer between 1 and ${MAX_COUNT}.`);
  }
  const keys: string[] = [];
  for (let i = 0; i < count; i++) {
    keys.push(generateKey(format, length, options));
  }
  return keys;
}

export interface ChaChaPair {
  key: string;
  nonce: string;
}

/** 32-byte key + 12-byte nonce for ChaCha20 (IETF variant, 96-bit nonce). */
export function generateChaChaPair(): ChaChaPair {
  return {
    key: toHex(generateBytes(32)),
    nonce: toHex(generateBytes(12)),
  };
}

export interface SeedResult {
  seed: number;
  hex: string;
}

export function formatSeedHex(seed: number): string {
  return `0x${(seed >>> 0).toString(16).padStart(8, '0')}`;
}

/** Uniform uint32 seed (0..4294967295). */
export function generateSeed(): SeedResult {
  const arr = new Uint32Array(1);
  getCrypto().getRandomValues(arr);
  const seed = arr[0] >>> 0;
  return { seed, hex: formatSeedHex(seed) };
}

export interface SharesResult {
  target: string;
  shares: string[];
  seed: string;
}

/**
 * Generate `count` shares of `byteLength` bytes whose XOR equals `target`.
 * `count - 1` shares are random; the last one is derived so that
 * share[0] ^ ... ^ share[count-1] === target.
 */
export function generateShares(count: number, byteLength: number): SharesResult {
  if (!Number.isInteger(count) || count < 2 || count > 64) {
    throw new Error('Number of shares must be between 2 and 64.');
  }
  if (!Number.isInteger(byteLength) || byteLength < 1 || byteLength > MAX_LENGTH) {
    throw new Error(`Share length must be between 1 and ${MAX_LENGTH} bytes.`);
  }
  const target = generateBytes(byteLength);
  const shares: Uint8Array[] = [];
  for (let i = 0; i < count - 1; i++) shares.push(generateBytes(byteLength));

  let acc: Uint8Array = new Uint8Array(byteLength);
  for (const share of shares) acc = xorBytes(acc, share);
  const last = xorBytes(acc, target);
  shares.push(last);

  const seedArr = new Uint32Array(1);
  getCrypto().getRandomValues(seedArr);

  return {
    target: toHex(target),
    shares: shares.map(toHex),
    seed: formatSeedHex(seedArr[0]),
  };
}
