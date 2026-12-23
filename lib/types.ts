import type { CaseMode, KeyFormat } from './formats';

export interface GeneratedSet {
  keys: string[];
  format: KeyFormat;
  /** Requested length (bytes for encodings, characters for ascii/custom). */
  length: number;
  /** Effective byte length used for the response metadata. */
  bytes: number;
  count: number;
  caseMode: CaseMode;
  prefix: string;
  charset?: string;
  entropyBits: number;
  /** Random 32-bit session identifier. Not a PRNG seed for the keys. */
  seed: string;
  generatedAt: string;
}
