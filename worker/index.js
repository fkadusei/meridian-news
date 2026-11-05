/**
 * Cloudflare Worker entry point.
 *
 * Cron trigger: refresh the edition and persist it to KV.
 * Fetch: serve the cached API + static assets (Workers Assets).
 */
import { aggregateNews } from '../server/aggregate.js';

const EDITION_KEY = 'edition:v1';
const SEARCH_KEY = 'search:v1';
const STATUS_KEY = 'status:v1';
const REFRESH_MS = 5 * 60_000;

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...headers,
    },
  });
}

function cacheKey(request, suffix) {
  const url = new URL(request.url);
  url.pathname = `/__edge_cache/${suffix}`;
  url.search = '';
  return new Request(url.toString(), { method: 'GET' });
}

async function respondCached(request, ctx, suffix, ttl, loader) {
  const cache = caches.default;
  const key = cacheKey(request, suffix);
  const hit = await cache.match(key);
  if (hit) return hit;
  const response = await loader();
  if (response.status === 200) {
    const cacheable = new Response(response.clone().body, response);
    cacheable.headers.set('cache-control', `public, max-age=${ttl}`);
    ctx.waitUntil(cache.put(key, cacheable));
  }
  return response;
}

function compactStories(stories) {
  return stories.map((story) => ({
    ...story,
    articles: (story.articles || []).slice(0, 8),
  }));
}

async function refreshEdition(env) {
  const { payload, status, stories } = await aggregateNews();
  payload.stats.refreshMs = REFRESH_MS;
  const searchStories = compactStories(stories);
  await Promise.all([
    env.NEWS_KV.put(EDITION_KEY, JSON.stringify(payload)),
    env.NEWS_KV.put(SEARCH_KEY, JSON.stringify(searchStories)),
    env.NEWS_KV.put(STATUS_KEY, JSON.stringify({
      generatedAt: payload.generatedAt,
      stats: payload.stats,
      refreshMs: REFRESH_MS,
      feeds: status,
    })),
  ]);
  return { payload, searchStories };
}

async function readJson(env, key) {
  try {
    return await env.NEWS_KV.get(key, 'json');
  } catch {
    return null;
  }
}

function searchCorpus(corpus, query) {
  const terms = String(query || '').toLowerCase().split(/\s+/).filter(Boolean).slice(0, 8);
  if (!terms.length || !Array.isArray(corpus)) return { total: 0, stories: [] };
  const scored = [];
  for (const story of corpus) {
    const title = String(story.title || '').toLowerCase();
    const summary = String(story.summary || '').toLowerCase();
    const sources = (story.sources || []).map((source) => source.name.toLowerCase()).join(' ');
    const haystack = `${title} ${summary} ${sources} ${story.category || ''} ${story.region || ''}`;
    if (!terms.every((term) => haystack.includes(term))) continue;
    let score = 0;
    for (const term of terms) {
      if (title.includes(term)) score += 6;
      if (sources.includes(term)) score += 3;
      if (summary.includes(term)) score += 1;
    }
    score += Math.min(story.sourceCount || 1, 12) * 0.3;
    scored.push({ story, score });
  }
  scored.sort((a, b) => b.score - a.score || new Date(b.story.publishedAt) - new Date(a.story.publishedAt));
  return { total: scored.length, stories: scored.slice(0, 40).map((entry) => entry.story) };
}

async function handleApi(request, url, env, ctx) {
  const path = url.pathname;

  if (path === '/api/capabilities') {
    return json({ transport: 'poll', refreshMs: REFRESH_MS });
  }

  if (path === '/api/news') {
    return respondCached(request, ctx, 'news', 60, async () => {
      const edition = await readJson(env, EDITION_KEY);
      if (!edition) {
        return json({
          error: 'The first edition is still being assembled.',
          retryInMs: 4000,
        }, 503);
      }
      return json(edition);
    });
  }

  if (path === '/api/search') {
    const query = url.searchParams.get('q') || '';
    const cacheLabel = `search-${encodeURIComponent(query).slice(0, 80)}`;
    return respondCached(request, ctx, cacheLabel, 120, async () => {
      const corpus = await readJson(env, SEARCH_KEY);
      const edition = await readJson(env, EDITION_KEY);
      if (!edition) return json({ error: 'The first edition is still being assembled.', query, total: 0, stories: [] }, 503);
      return json({ query, ...searchCorpus(corpus, query) });
    });
  }

  if (path === '/api/status') {
    return respondCached(request, ctx, 'status', 30, async () => {
      const status = await readJson(env, STATUS_KEY);
      if (!status) return json({ error: 'No edition yet.', feeds: [] }, 503);
      return json(status);
    });
  }

  if (path === '/api/health') {
    const edition = await readJson(env, EDITION_KEY);
    return json({
      ok: Boolean(edition),
      generatedAt: edition?.generatedAt || null,
      ageMs: edition?.generatedAt ? Date.now() - new Date(edition.generatedAt).getTime() : null,
      transport: 'poll',
    });
  }

  if (path === '/api/refresh' && request.method === 'POST') {
    const token = request.headers.get('x-refresh-token');
    if (!env.REFRESH_TOKEN || token !== env.REFRESH_TOKEN) {
      return json({ error: 'Unauthorized' }, 401);
    }
    try {
      const { payload } = await refreshEdition(env);
      return json({ ok: true, generatedAt: payload.generatedAt, stats: payload.stats });
    } catch (error) {
      return json({ error: String(error?.message || error) }, 502);
    }
  }

  // The production transport is polling; no SSE endpoint on Workers.
  if (path === '/api/stream') {
    return new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
  }

  return json({ error: 'Not found' }, 404);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname === 'www.meridian210.com') {
      return Response.redirect(`https://meridian210.com${url.pathname}${url.search}`, 301);
    }
    if (url.pathname.startsWith('/api/')) {
      try {
        return await handleApi(request, url, env, ctx);
      } catch (error) {
        console.error('API error', error);
        return json({ error: 'The newsroom hit an unexpected error.' }, 500);
      }
    }
    const asset = await env.ASSETS.fetch(request);
    const headers = new Headers(asset.headers);
    headers.set('x-content-type-options', 'nosniff');
    headers.set('referrer-policy', 'strict-origin-when-cross-origin');
    headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');
    headers.set('strict-transport-security', 'max-age=31536000; includeSubDomains');
    return new Response(asset.body, {
      status: asset.status,
      statusText: asset.statusText,
      headers,
    });
  },

  async scheduled(controller, env, ctx) {
    const startedAt = new Date().toISOString();
    ctx.waitUntil(
      (async () => {
        await env.NEWS_KV.put('cron:started', startedAt);
        try {
          const { payload } = await refreshEdition(env);
          await env.NEWS_KV.put('cron:last', JSON.stringify({
            startedAt,
            finishedAt: new Date().toISOString(),
            generatedAt: payload.generatedAt,
          }));
          console.log(`Scheduled refresh complete: ${payload.stats.stories} stories`);
        } catch (error) {
          await env.NEWS_KV.put('cron:error', JSON.stringify({
            startedAt,
            error: String(error?.message || error),
          }));
          console.error('Scheduled refresh failed', error);
        }
      })(),
    );
  },
};
