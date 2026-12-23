import { jsonError, jsonResponse, preflightResponse } from '@/lib/http';
import { generateSeed } from '@/lib/keygen';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

export async function GET(): Promise<Response> {
  try {
    const { seed, hex } = generateSeed();
    return jsonResponse({ seed, hex });
  } catch {
    return jsonError('Seed generation failed.', 500);
  }
}

export async function OPTIONS(): Promise<Response> {
  return preflightResponse();
}
