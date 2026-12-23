import { parseHex, toHex } from '@/lib/formats';
import { jsonError, jsonResponse, preflightResponse } from '@/lib/http';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

const MAX_SHARES = 128;
const MAX_SHARE_BYTES = 4096;

export async function POST(req: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError('Request body must be valid JSON.');
  }

  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return jsonError('Request body must be a JSON object.');
  }

  const { shares, target } = body as { shares?: unknown; target?: unknown };

  if (!Array.isArray(shares) || shares.length === 0) {
    return jsonError('shares must be a non-empty array of hex strings.');
  }
  if (shares.length > MAX_SHARES) {
    return jsonError(`shares may contain at most ${MAX_SHARES} entries.`);
  }
  if (typeof target !== 'string' || target.trim() === '') {
    return jsonError('target must be a non-empty hex string.');
  }

  const targetBytes = parseHex(target);
  if (!targetBytes || targetBytes.length === 0) {
    return jsonError('target is not valid hex.');
  }
  if (targetBytes.length > MAX_SHARE_BYTES) {
    return jsonError(`target may be at most ${MAX_SHARE_BYTES} bytes long.`);
  }

  const parsed: Uint8Array[] = [];
  let maxLength = 0;
  for (let i = 0; i < shares.length; i++) {
    const raw = shares[i];
    if (typeof raw !== 'string') {
      return jsonError(`shares[${i}] must be a hex string.`);
    }
    const bytes = parseHex(raw);
    if (!bytes || bytes.length === 0) {
      return jsonError(`shares[${i}] is not valid non-empty hex.`);
    }
    if (bytes.length > MAX_SHARE_BYTES) {
      return jsonError(`shares[${i}] may be at most ${MAX_SHARE_BYTES} bytes long.`);
    }
    if (bytes.length > maxLength) maxLength = bytes.length;
    parsed.push(bytes);
  }

  // Left-pad shorter shares with zero bytes, then XOR.
  const result = new Uint8Array(maxLength);
  for (const share of parsed) {
    const offset = maxLength - share.length;
    for (let i = 0; i < share.length; i++) {
      result[offset + i] ^= share[i];
    }
  }

  const xorResult = toHex(result);
  const targetHex = toHex(targetBytes);
  return jsonResponse({
    valid: xorResult === targetHex,
    xor_result: xorResult,
  });
}

export async function OPTIONS(): Promise<Response> {
  return preflightResponse();
}
