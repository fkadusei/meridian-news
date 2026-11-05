/**
 * Lightweight Open Graph image enrichment.
 *
 * Specialist desks (property, markets) often publish feeds without image
 * metadata. For stories still missing artwork we fetch the original page once,
 * cache the result in memory, and pull og:image / twitter:image from the head.
 */
import { decodeEntities } from './parse.js';

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36 MeridianNewsBot/1.0';
const cache = new Map();
const MAX_HTML_BYTES = 1_500_000;
const BLOCKED_HOST = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.0\.0\.0|\[?::1\]?)$/i;

const META_PATTERNS = [
  /<meta[^>]+(?:property|name)=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/i,
  /<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']og:image(?::secure_url)?["']/i,
  /<meta[^>]+(?:property|name)=["']twitter:image(?::src)?["'][^>]+content=["']([^"']+)["']/i,
  /<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']twitter:image(?::src)?["']/i,
  /<link[^>]+rel=["']image_src["'][^>]+href=["']([^"']+)["']/i,
];

function cleanImageUrl(raw, baseUrl) {
  if (!raw) return null;
  const decoded = decodeEntities(raw).trim().replace(/^\/\//, 'https://');
  try {
    const url = new URL(decoded, baseUrl);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    if (/(1x1|pixel|spacer|blank|placeholder|transparent)\.(gif|png|jpe?g)/i.test(url.toString())) return null;
    if (/(^|[\/._-])logo([\/._-]|$)/i.test(url.pathname) && !/og/i.test(url.pathname)) {
      // A logo is better than nothing, but only as a last resort.
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

function isSafeArticleUrl(raw) {
  try {
    const url = new URL(raw);
    if (!['http:', 'https:'].includes(url.protocol)) return false;
    return !BLOCKED_HOST.test(url.hostname);
  } catch {
    return false;
  }
}

async function fetchOgImage(articleUrl) {
  if (!isSafeArticleUrl(articleUrl)) return null;
  try {
    const response = await fetch(articleUrl, {
      headers: {
        'user-agent': UA,
        accept: 'text/html,application/xhtml+xml',
        'accept-language': 'en-US,en;q=0.9',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(6500),
    });
    if (!response.ok || response.url === articleUrl && response.status >= 400) return null;
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('html')) return null;
    const html = (await response.text()).slice(0, MAX_HTML_BYTES);
    for (const pattern of META_PATTERNS) {
      const match = html.match(pattern);
      if (match?.[1]) {
        const image = cleanImageUrl(match[1], response.url || articleUrl);
        if (image) return image;
      }
    }
  } catch {
    /* blocked, timed out, or non-HTML */
  }
  return null;
}

async function mapLimit(items, limit, fn) {
  let cursor = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (cursor < items.length) {
        const index = cursor;
        cursor += 1;
        await fn(items[index]);
      }
    }),
  );
}

export async function enrichStoryImages(stories, limit = 50) {
  const candidates = stories
    .filter((story) => !story.image && story.primary?.link && !cache.has(story.primary.link))
    .sort((a, b) => b.sourceCount - a.sourceCount || b.score - a.score)
    .slice(0, limit);

  if (!candidates.length) return 0;

  let found = 0;
  await mapLimit(candidates, 8, async (story) => {
    const image = await fetchOgImage(story.primary.link);
    cache.set(story.primary.link, image);
    if (image) {
      story.image = image;
      const article = story.articles.find((entry) => entry.link === story.primary.link);
      if (article) article.image = image;
      found += 1;
    }
  });
  return found;
}
