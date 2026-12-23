import {
  type CaseMode,
  type KeyFormat,
  getAsciiCharset,
  normalizeCharset,
} from './formats';

/** UUID v4 has 128 bits with 6 fixed version/variant bits. */
export const UUID_ENTROPY_BITS = 122;

/**
 * Shannon entropy of the *generator* in bits, not of the resulting string.
 * Prefix and output encoding do not add entropy; they only change how the
 * same random material is represented.
 */
export function entropyBits(
  format: KeyFormat,
  length: number,
  options: { charset?: string; caseMode?: CaseMode } = {},
): number {
  switch (format) {
    case 'hex':
    case 'base64':
    case 'base64url':
      return length * 8;
    case 'uuid':
      return UUID_ENTROPY_BITS;
    case 'ascii': {
      const size = Array.from(getAsciiCharset(options.caseMode ?? 'mixed')).length;
      return length * Math.log2(size);
    }
    case 'custom': {
      const size = normalizeCharset(options.charset ?? '').length;
      return size > 1 ? length * Math.log2(size) : 0;
    }
    default:
      return 0;
  }
}

export interface EntropyRating {
  label: string;
  /** Tailwind classes for the meter fill. */
  barClass: string;
  /** Tailwind classes for the label text. */
  textClass: string;
  description: string;
}

export function rateEntropy(bits: number): EntropyRating {
  if (bits >= 192) {
    return {
      label: 'Excellent',
      barClass: 'bg-gradient-to-r from-cyan-500 to-emerald-400',
      textClass: 'text-emerald-300',
      description: 'Suitable for long-term keys and high-value secrets.',
    };
  }
  if (bits >= 128) {
    return {
      label: 'Strong',
      barClass: 'bg-gradient-to-r from-cyan-500 to-sky-400',
      textClass: 'text-cyan-300',
      description: 'Meets the usual 128-bit security target.',
    };
  }
  if (bits >= 96) {
    return {
      label: 'Good',
      barClass: 'bg-gradient-to-r from-sky-500 to-indigo-400',
      textClass: 'text-sky-300',
      description: 'Reasonable for short-lived tokens.',
    };
  }
  if (bits >= 64) {
    return {
      label: 'Fair',
      barClass: 'bg-gradient-to-r from-amber-500 to-yellow-400',
      textClass: 'text-amber-300',
      description: 'Prefer at least 128 bits for cryptographic keys.',
    };
  }
  return {
    label: 'Weak',
    barClass: 'bg-gradient-to-r from-rose-500 to-orange-400',
    textClass: 'text-rose-300',
    description: 'Too little entropy for cryptographic use.',
  };
}

export function entropyPercent(bits: number): number {
  // 256 bits fills the meter; more than that stays full.
  return Math.max(0, Math.min(100, (bits / 256) * 100));
}
