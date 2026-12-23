const CODE_REGEX = /^[a-zA-Z0-9_-]{4,32}$/;
const MAX_PAYLOAD_BYTES = 262144;

/**
 * Returns a JSON HTTP response with no-store caching for sync endpoints.
 */
export function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

/**
 * Handles GET and PUT requests for /api/sync/:code backed by Cloudflare KV.
 */
export async function handleSyncRequest(request, env, rawCode) {
  if (!env?.LOKI_SYNC_KV) {
    return jsonResponse({ error: 'KV namespace not configured' }, 503);
  }

  let decodedCode = '';
  try {
    decodedCode = decodeURIComponent(String(rawCode || '')).trim();
  } catch {
    return jsonResponse({ error: 'Invalid sync code encoding' }, 400);
  }

  if (!CODE_REGEX.test(decodedCode)) {
    return jsonResponse({ error: 'Sync code must be 4-32 letters, numbers, - or _' }, 400);
  }
  const key = `sync:${decodedCode.toLowerCase()}`;

  if (request.method === 'GET') {
    const stored = await env.LOKI_SYNC_KV.get(key, 'json');
    if (!stored) return jsonResponse({ found: false }, 404);
    return jsonResponse({ found: true, state: stored }, 200);
  }

  if (request.method === 'PUT') {
    const bodyText = await request.text();
    if (bodyText.length > MAX_PAYLOAD_BYTES) {
      return jsonResponse({ error: 'Backup payload exceeds 256 KB safety limit' }, 413);
    }
    let parsed;
    try {
      parsed = JSON.parse(bodyText);
    } catch {
      return jsonResponse({ error: 'Invalid JSON body' }, 400);
    }
    const syncedAt = new Date().toISOString();
    const record = { ...parsed, cloudSyncedAt: syncedAt };
    await env.LOKI_SYNC_KV.put(key, JSON.stringify(record));
    return jsonResponse({ ok: true, syncedAt }, 200);
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}
