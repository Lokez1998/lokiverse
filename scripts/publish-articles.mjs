import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * Parses YAML-like frontmatter from a Markdown article file.
 */
export function parseFrontmatter(raw = '') {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { meta: {}, body: normalized.trim() };
  }
  const endIdx = normalized.indexOf('\n---\n', 4);
  if (endIdx === -1) {
    return { meta: {}, body: normalized.trim() };
  }
  const header = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5).trim();
  const meta = {};

  for (const line of header.split('\n')) {
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim();
    let val = line.slice(colon + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key === 'published') {
      meta[key] = val === 'true';
    } else if (key === 'tags') {
      meta[key] = val.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 4);
    } else {
      meta[key] = val;
    }
  }
  return { meta, body };
}

async function publishToDevTo(meta, body, apiKey) {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/vnd.forem.api-v1+json',
    'api-key': apiKey,
    'User-Agent': 'LokiVersePublisher/1.0'
  };

  const listResp = await fetch('https://dev.to/api/articles/me/all?per_page=50', { headers });
  if (listResp.status === 401) {
    throw new Error(
      'Dev.to returned 401 Unauthorized. Regenerate your key at https://dev.to/settings/extensions and save it cleanly (no quotes/spaces) in GitHub Secret DEVTO_API_KEY.'
    );
  }
  if (!listResp.ok) {
    throw new Error(`Dev.to lookup failed (${listResp.status}): ${await listResp.text()}`);
  }
  const existingList = await listResp.json();
  const existing = existingList.find(
    (a) => a.title === meta.title || (meta.canonical_url && a.canonical_url === meta.canonical_url)
  );

  const payload = {
    article: {
      title: meta.title,
      body_markdown: body,
      published: meta.published !== false,
      tags: meta.tags || ['servicenow', 'opensource'],
      ...(meta.canonical_url ? { canonical_url: meta.canonical_url } : {}),
      ...(meta.description ? { description: meta.description } : {}),
      ...(meta.cover_image ? { main_image: meta.cover_image } : {})
    }
  };

  const targetUrl = existing
    ? `https://dev.to/api/articles/${existing.id}`
    : 'https://dev.to/api/articles';
  const method = existing ? 'PUT' : 'POST';

  const res = await fetch(targetUrl, {
    method,
    headers,
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Dev.to ${method} failed (${res.status}): ${JSON.stringify(data)}`);
  }
  console.log(`Dev.to ${existing ? 'updated' : 'published'}: ${data.url || data.id}`);
}

async function publishToHashnode(meta, body, token, publicationId) {
  const query = `
    mutation PublishPost($input: PublishPostInput!) {
      publishPost(input: $input) {
        post {
          id
          url
        }
      }
    }
  `;
  const variables = {
    input: {
      publicationId,
      title: meta.title,
      contentMarkdown: body,
      ...(meta.slug ? { slug: meta.slug } : {}),
      ...(meta.canonical_url ? { originalArticleURL: meta.canonical_url } : {}),
      ...(meta.cover_image ? { coverImageOptions: { coverImageURL: meta.cover_image } } : {}),
      tags: (meta.tags || ['servicenow']).map((slug) => ({ slug }))
    }
  };

  const res = await fetch('https://gql.hashnode.com', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: token
    },
    body: JSON.stringify({ query, variables })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.errors?.length) {
    throw new Error(`Hashnode API failed: ${JSON.stringify(data.errors || res.status)}`);
  }
  console.log(`Hashnode published: ${data.data?.publishPost?.post?.url}`);
}

export async function runPublish() {
  const cleanSecret = (v) => (v || '').trim().replace(/^['"]|['"]$/g, '').trim();
  const devtoKey = cleanSecret(process.env.DEVTO_API_KEY);
  const hashnodeToken = cleanSecret(process.env.HASHNODE_TOKEN);
  const hashnodePubId = cleanSecret(process.env.HASHNODE_PUBLICATION_ID);

  if (!devtoKey && !(hashnodeToken && hashnodePubId)) {
    console.log('No DEVTO_API_KEY or HASHNODE_TOKEN configured; skipping article publish cleanly.');
    return;
  }

  const articlesDir = path.resolve(process.cwd(), 'articles');
  if (!fs.existsSync(articlesDir)) {
    console.log('No articles/ folder found.');
    return;
  }

  const files = fs.readdirSync(articlesDir).filter((f) => f.endsWith('.md'));
  for (const file of files) {
    const raw = fs.readFileSync(path.join(articlesDir, file), 'utf8');
    const { meta, body } = parseFrontmatter(raw);
    if (!meta.title || !body) continue;

    if (devtoKey) {
      await publishToDevTo(meta, body, devtoKey);
    }
    if (hashnodeToken && hashnodePubId) {
      await publishToHashnode(meta, body, hashnodeToken, hashnodePubId);
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  runPublish().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
