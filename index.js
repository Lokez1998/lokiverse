import { handleSyncRequest } from './syncHandler.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/sync/')) {
      const rawCode = url.pathname.slice('/api/sync/'.length);
      return handleSyncRequest(request, env, rawCode);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response('Not Found', { status: 404 });
  }
};
