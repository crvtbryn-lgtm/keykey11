import { jsonError, jsonResponse, preflightResponse } from '@/lib/http';
import { generateChaChaPair } from '@/lib/keygen';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

export async function GET(): Promise<Response> {
  try {
    const { key, nonce } = generateChaChaPair();
    return jsonResponse({ key, nonce });
  } catch {
    return jsonError('Key generation failed.', 500);
  }
}

export async function OPTIONS(): Promise<Response> {
  return preflightResponse();
}
