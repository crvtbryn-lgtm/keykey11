import {
  API_MIN_LENGTH,
  MAX_COUNT,
  MAX_LENGTH,
  type CaseMode,
  type KeyFormat,
  isCaseMode,
  isKeyFormat,
  validateCustomCharset,
  validatePrefix,
} from '@/lib/formats';
import { entropyBits } from '@/lib/entropy';
import { jsonError, jsonResponse, preflightResponse } from '@/lib/http';
import { generateKey } from '@/lib/keygen';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

function parseInteger(raw: string | null, fallback: number): number | null {
  if (raw === null || raw === '') return fallback;
  if (!/^\d{1,6}$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) ? n : null;
}

export async function GET(req: Request): Promise<Response> {
  const { searchParams } = new URL(req.url);

  const formatRaw = (searchParams.get('format') ?? 'hex').toLowerCase();
  if (!isKeyFormat(formatRaw)) {
    return jsonError('format must be one of: hex, base64, base64url, ascii, uuid, custom.');
  }
  const format: KeyFormat = formatRaw;

  const count = parseInteger(searchParams.get('count'), 1);
  if (count === null || count < 1 || count > MAX_COUNT) {
    return jsonError(`count must be an integer between 1 and ${MAX_COUNT}.`);
  }

  let length = 32;
  if (format !== 'uuid') {
    const parsed = parseInteger(searchParams.get('length'), 32);
    if (parsed === null || parsed < API_MIN_LENGTH || parsed > MAX_LENGTH) {
      return jsonError(`length must be an integer between ${API_MIN_LENGTH} and ${MAX_LENGTH}.`);
    }
    length = parsed;
  }

  const caseRaw = searchParams.get('case');
  let caseMode: CaseMode;
  if (caseRaw === null || caseRaw === '') {
    caseMode = format === 'hex' ? 'lower' : 'mixed';
  } else if (isCaseMode(caseRaw.toLowerCase())) {
    caseMode = caseRaw.toLowerCase() as CaseMode;
  } else {
    return jsonError('case must be one of: lower, upper, mixed.');
  }

  const prefix = searchParams.get('prefix') ?? '';
  const prefixError = validatePrefix(prefix);
  if (prefixError) return jsonError(prefixError);

  let charset: string | undefined;
  if (format === 'custom') {
    const rawCharset = searchParams.get('charset');
    if (rawCharset === null || rawCharset === '') {
      return jsonError('charset is required when format=custom.');
    }
    const check = validateCustomCharset(rawCharset);
    if (!check.ok) return jsonError(check.error ?? 'Invalid charset.');
    charset = rawCharset;
  }

  try {
    const effectiveLength = format === 'uuid' ? 16 : length;
    const options = { case: caseMode, prefix, charset };
    const keys: string[] = [];
    for (let i = 0; i < count; i++) {
      keys.push(generateKey(format, effectiveLength, options));
    }

    return jsonResponse({
      keys,
      format,
      bytes: effectiveLength,
      entropy_bits: Math.round(
        entropyBits(format, effectiveLength, { charset, caseMode }),
      ),
      generated_at: new Date().toISOString(),
    });
  } catch {
    return jsonError('Key generation failed.', 500);
  }
}

export async function OPTIONS(): Promise<Response> {
  return preflightResponse();
}
