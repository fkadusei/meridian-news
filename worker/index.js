/**
 * Cloudflare Worker entry point.
 *
 * Cron trigger: refresh the edition and persist it to KV.
 * Fetch: serve the cached API + static assets (Workers Assets).
 */
import { aggregateNews } from '../server/aggregate.js';
import { CATEGORIES } from '../server/config.js';
import { applySummaries } from './summaries.js';

const EDITION_KEY = 'edition:v1';
const SEARCH_KEY = 'search:v1';
const STATUS_KEY = 'status:v1';
const META_KEY = 'story-meta:v1';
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
    articles: (story.articles || []).slice(0, 14),
  }));
}

function storyMeta(story) {
  return {
    id: story.id,
    title: story.title,
    summary: story.summary,
    image: story.image,
    category: story.category,
    region: story.region,
    publishedAt: story.publishedAt,
    updatedAt: story.updatedAt,
    sourceCount: story.sourceCount,
    freeCount: story.freeCount,
  };
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function storyHtml(indexHtml, story) {
  const title = `${story.title} — Meridian`;
  const description = (story.summary || 'Coverage from independent newsrooms, with a paywall-free route.').slice(0, 300);
  const image = story.image || 'https://meridian210.com/og.png';
  const url = `https://meridian210.com/story/${story.id}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: story.title,
    description,
    image: [image],
    datePublished: story.publishedAt,
    dateModified: story.updatedAt,
    articleSection: story.category,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    publisher: { '@type': 'Organization', name: 'Meridian', url: 'https://meridian210.com' },
    isAccessibleForFree: true,
  };
  const seo = `<!-- seo:start -->
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${escapeHtml(url)}" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${escapeHtml(url)}" />
    <meta property="og:title" content="${escapeHtml(story.title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(story.title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(image)}" />
    <script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\u003c')}</script>
    <!-- seo:end -->`;
  const fallback = `<noscript><article style="max-width:70ch;margin:32px auto;padding:0 20px;font-family:Georgia,serif"><h1>${escapeHtml(story.title)}</h1><p>${escapeHtml(description)}</p><p><a href="${escapeHtml(url)}">Open on Meridian</a></p></article></noscript>`;
  return indexHtml
    .replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, seo)
    .replace('</body>', `${fallback}</body>`);
}

async function serveStoryPage(request, env, ctx, storyId) {
  const cacheKeyRequest = cacheKey(request, `story-html-${storyId}`);
  const hit = await caches.default.match(cacheKeyRequest);
  if (hit) return hit;
  let meta = null;
  try {
    const metaIndex = await readJson(env, META_KEY);
    meta = metaIndex?.[storyId] || null;
  } catch {
    meta = null;
  }
  if (!meta) return env.ASSETS.fetch(request);
  const indexResponse = await env.ASSETS.fetch(new Request(new URL('/index.html', request.url), { headers: request.headers }));
  const html = storyHtml(await indexResponse.text(), meta);
  const response = new Response(html, {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  });
  ctx.waitUntil(caches.default.put(cacheKeyRequest, response.clone()));
  return response;
}

async function serveSitemap(request, env, ctx) {
  return respondCached(request, ctx, 'sitemap', 3600, async () => {
    const metaIndex = await readJson(env, META_KEY) || {};
    const stories = Object.values(metaIndex).slice(0, 2000);
    const sections = CATEGORIES.map((category) => category.id);
    const regions = ['global', 'africa', 'americas', 'asia', 'europe', 'middle-east', 'oceania'];
    const staticUrls = [
      '', 'brief', 'coverage', 'about', 'following',
      ...sections.map((id) => `section/${id}`),
      ...regions.map((id) => `region/${id}`),
    ].map((path) => `  <url><loc>https://meridian210.com/${path}</loc><changefreq>${path ? 'daily' : 'always'}</changefreq></url>`);
    const storyUrls = stories.map((story) => `  <url><loc>https://meridian210.com/story/${story.id}</loc><lastmod>${story.updatedAt}</lastmod><changefreq>weekly</changefreq></url>`);
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...staticUrls, ...storyUrls].join('\n')}\n</urlset>`;
    return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
  });
}

async function refreshEdition(env) {
  const { payload, status, stories } = await aggregateNews();
  payload.stats.refreshMs = REFRESH_MS;
  let summaryStats = null;
  try {
    summaryStats = await applySummaries(env, stories);
  } catch (error) {
    summaryStats = { error: String(error?.message || error) };
    console.error('Summaries failed', error);
  }
  const searchStories = compactStories(stories);
  const metaIndex = Object.fromEntries(stories.map((story) => [story.id, storyMeta(story)]));
  await Promise.all([
    env.NEWS_KV.put(EDITION_KEY, JSON.stringify(payload)),
    env.NEWS_KV.put(SEARCH_KEY, JSON.stringify(searchStories)),
    env.NEWS_KV.put(META_KEY, JSON.stringify(metaIndex)),
    env.NEWS_KV.put(STATUS_KEY, JSON.stringify({
      generatedAt: payload.generatedAt,
      stats: payload.stats,
      refreshMs: REFRESH_MS,
      summaries: summaryStats,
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

  if (path.startsWith('/api/story/')) {
    const storyId = decodeURIComponent(path.slice('/api/story/'.length)).replace(/[^a-f0-9]/gi, '').slice(0, 24);
    if (!storyId) return json({ error: 'Story not found' }, 404);
    return respondCached(request, ctx, `story-api-${storyId}`, 120, async () => {
      const corpus = await readJson(env, SEARCH_KEY);
      const story = Array.isArray(corpus) ? corpus.find((entry) => entry.id === storyId) : null;
      if (!story) return json({ error: 'Story not found' }, 404);
      return json(story);
    });
  }

  if (path === '/api/report' && request.method === 'POST') {
    let payload;
    try {
      payload = await request.json();
    } catch {
      return json({ error: 'Invalid report' }, 400);
    }
    const message = String(payload?.message || '').trim().slice(0, 2000);
    const type = ['broken-link', 'wrong-source', 'bias-label', 'other'].includes(payload?.type) ? payload.type : 'other';
    if (message.length < 5) return json({ error: 'Please add a short description.' }, 400);
    const reportId = crypto.randomUUID();
    await env.NEWS_KV.put(`report:${Date.now()}:${reportId}`, JSON.stringify({
      storyId: String(payload?.storyId || '').slice(0, 64),
      url: String(payload?.url || '').slice(0, 500),
      type,
      message,
      createdAt: new Date().toISOString(),
      userAgent: (request.headers.get('user-agent') || '').slice(0, 300),
    }), { expirationTtl: 90 * 24 * 60 * 60 });
    return json({ ok: true, reportId });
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
    if (url.pathname === '/sitemap.xml') {
      try {
        return await serveSitemap(request, env, ctx);
      } catch (error) {
        console.error('Sitemap error', error);
      }
    }
    if (url.pathname.startsWith('/story/')) {
      const storyId = url.pathname.split('/')[2]?.replace(/[^a-f0-9]/gi, '').slice(0, 24);
      if (storyId) {
        try {
          return await serveStoryPage(request, env, ctx, storyId);
        } catch (error) {
          console.error('Story page error', error);
        }
      }
    }
    const asset = await env.ASSETS.fetch(request);
    const headers = new Headers(asset.headers);
    headers.set('x-content-type-options', 'nosniff');
    headers.set('referrer-policy', 'strict-origin-when-cross-origin');
    headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');
    headers.set('strict-transport-security', 'max-age=31536000; includeSubDomains');
    if (['/sw.js', '/manifest.webmanifest', '/index.html'].includes(url.pathname)) {
      headers.set('cache-control', 'no-cache, no-store, must-revalidate');
    }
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
