import { handleSyncRequest } from '../../../worker/syncHandler.js';

/**
 * Cloudflare Pages Function handler for /api/sync/:code.
 */
export async function onRequest(context) {
  return handleSyncRequest(context.request, context.env, context.params.code);
}
