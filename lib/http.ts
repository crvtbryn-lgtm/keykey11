export const API_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
  'Cache-Control': 'no-store, max-age=0',
  'X-Content-Type-Options': 'nosniff',
};

export function jsonResponse(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: API_HEADERS });
}

export function jsonError(message: string, status = 400): Response {
  return jsonResponse({ error: message }, status);
}

export function preflightResponse(): Response {
  return new Response(null, { status: 204, headers: API_HEADERS });
}
