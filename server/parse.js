import { XMLParser } from 'fast-xml-parser';
import { shortHash } from './hash.js';

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  textNodeName: '#text',
  removeNSPrefix: true,
  trimValues: true,
  parseTagValue: false,
  parseAttributeValue: false,
  processEntities: false,
});

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘',
  rdquo: '”', ldquo: '“', copy: '©', reg: '®', trade: '™', pound: '£',
  euro: '€', yen: '¥', cent: '¢', deg: '°', middot: '·', bull: '•',
  eacute: 'é', egrave: 'è', agrave: 'à', uuml: 'ü', ouml: 'ö', auml: 'ä',
  ccedil: 'ç', ntilde: 'ñ', oacute: 'ó', iacute: 'í', aacute: 'á',
};

export function decodeEntities(input = '') {
  return String(input)
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => safeCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => safeCodePoint(parseInt(dec, 10)))
    .replace(/&([a-z][a-z0-9]+);/gi, (m, name) => NAMED_ENTITIES[name.toLowerCase()] ?? m);
}

function safeCodePoint(code) {
  try {
    return String.fromCodePoint(code);
  } catch {
    return '';
  }
}

function stripTags(text) {
  return text
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(p|div|li|h\d|blockquote)>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
}

/** Strip tags & scripts, decode entities (including double-encoded HTML), collapse whitespace. */
/** Remove WordPress/feed boilerplate from article summaries. */
export function cleanSummaryText(input = '') {
  return String(input)
    .replace(/\s*The post\b[\s\S]{0,400}?appeared first on[^.]*\.?/gi, ' ')
    .replace(/\s*appeared first on[^.]*\.?/gi, ' ')
    .replace(/\s*(Read more|Continue reading|Read the full story)(?: at| on|:)?[^.]*\.?$/gi, ' ')
    .replace(/\s*Source:\s*[^.]+$/i, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function cleanText(input = '', maxLength = 0) {
  if (input == null) return '';
  let text = decodeEntities(String(input));
  text = stripTags(text);
  // Feeds frequently double-encode descriptions ("&amp;lt;p&amp;gt;").
  text = stripTags(decodeEntities(text));
  text = text.replace(/\s+/g, ' ').trim();
  if (maxLength && text.length > maxLength) {
    const cut = text.slice(0, maxLength);
    const lastSpace = cut.lastIndexOf(' ');
    text = `${cut.slice(0, lastSpace > maxLength * 0.6 ? lastSpace : maxLength).trim()}…`;
  }
  return text;
}

/** Remove a trailing " - Outlet" / " | Outlet" that duplicates the source name. */
export function cleanHeadline(raw, sourceName) {
  let title = cleanText(raw);
  if (!title) return '';
  const escaped = sourceName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  title = title.replace(new RegExp(`\\s*[-–—|:]\\s*${escaped}\\s*$`, 'i'), '');
  title = title.replace(/\s*[-–—|]\s*[A-Z][A-Za-z .']{2,32}$/, (m) =>
    /(news|times|post|guardian|reuters|press|journal|herald|tribune|daily|wire|week|review|bbc|cnn|npr|dw|rfi)$/i.test(m) ? '' : m,
  );
  return title.replace(/\s+/g, ' ').trim();
}

function textOf(node) {
  if (node == null) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return textOf(node[0]);
  if (typeof node === 'object') return textOf(node['#text'] ?? node.__cdata ?? '');
  return '';
}

function firstUrl(value) {
  if (!value) return null;
  if (Array.isArray(value)) {
    for (const entry of value) {
      const url = firstUrl(entry);
      if (url) return url;
    }
    return null;
  }
  if (typeof value === 'string') return /^https?:\/\//i.test(value) ? value : null;
  const candidates = [
    value['@_url'], value['@_href'], value.url, value.href,
    value['#text'], value.thumbnail?.['@_url'],
  ];
  for (const c of candidates) {
    const url = firstUrl(c);
    if (url) return url;
  }
  return null;
}

function extractLink(item) {
  const link = item.link;
  if (typeof link === 'string') return link;
  if (Array.isArray(link)) {
    const preferred =
      link.find((entry) => entry && (entry['@_rel'] === 'alternate' || !entry['@_rel'])) || link[0];
    return firstUrl(preferred) || firstUrl(link);
  }
  if (link && typeof link === 'object') return firstUrl(link);
  return firstUrl(item.guid) || textOf(item.guid) || null;
}

function imageFromHtml(html) {
  if (!html || typeof html !== 'string') return null;
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (!match) return null;
  const url = decodeEntities(match[1]);
  return /^https?:\/\//i.test(url) ? url : null;
}

const SMALL_PX = 400;

/**
 * Swap feed thumbnails for larger renditions where the CDN's URL scheme makes
 * that safe (BBC, WordPress, unsigned width params).
 */
export function upgradeImage(raw) {
  if (!raw) return raw;
  let url = raw;
  // BBC ichef: /ace/standard/240/… → /ace/standard/1024/…
  url = url.replace(/(ichef\.bbci\.co\.uk\/(?:ace\/)?(?:standard|news|branded_news|ws)\/)(\d{2,3})\//, (m, pre, w) => (Number(w) < 800 ? `${pre}1024/` : m));
  // WordPress resized copies: photo-150x150.jpg → photo.jpg (the original upload)
  url = url.replace(/-(\d{2,4})x(\d{2,4})(\.(?:jpe?g|png|webp))(\?|$)/i, (m, w, h, ext, tail) => (Number(w) < 800 ? `${ext}${tail}` : m));
  // Unsigned width/height query params (signed URLs, e.g. ?s=…, would break)
  if (!/[?&](s|sig|signature|token)=/i.test(url)) {
    url = url.replace(/([?&](?:w|width))=(\d{2,3})(?=&|$)/i, (m, key, w) => (Number(w) < 800 ? `${key}=1200` : m));
    url = url.replace(/([?&](?:h|height))=(\d{2,3})(?=&|$)/i, () => '');
  }
  return url;
}

/** True when the URL itself says the image is a small thumbnail. */
export function isLowResImage(url) {
  if (!url) return false;
  const pair = url.match(/[\/_-](\d{2,4})x(\d{2,4})(?:[\/._-]|$)/);
  if (pair && Math.max(Number(pair[1]), Number(pair[2])) < SMALL_PX) return true;
  const width = url.match(/[?&](?:w|width)=(\d{2,4})(?:&|$)/i);
  if (width && Number(width[1]) < SMALL_PX) return true;
  return false;
}

function largestMedia(value) {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  let best = null;
  let bestWidth = -1;
  for (const entry of list) {
    const url = firstUrl(entry);
    if (!url) continue;
    const width = Number(entry?.['@_width'] || 0);
    if (width > bestWidth) {
      best = url;
      bestWidth = width;
    }
  }
  return best;
}

function extractImage(item) {
  // Prefer full-size media over thumbnails; pick the widest rendition offered.
  const full = largestMedia(item.content) || largestMedia(item.group?.content);
  if (full && /\.(jpe?g|png|webp|avif)(\?|$)|image/i.test(full) && !isLowResImage(upgradeImage(full))) return full;
  const mediaCandidates = [
    item.thumbnail,
    item.content,
    item.group?.content,
    item.group?.thumbnail,
    item.enclosure,
    item.image,
  ];
  for (const candidate of mediaCandidates) {
    const url = firstUrl(candidate);
    if (url && /\.(jpe?g|png|webp|gif|avif)(\?|$)/i.test(url)) return url;
    if (url) return url;
  }
  const html = textOf(item.encoded) || textOf(item.description) || textOf(item.summary);
  return imageFromHtml(html);
}

function extractDate(item, now) {
  const raw =
    textOf(item.pubDate) || textOf(item.published) || textOf(item.updated) ||
    textOf(item.date) || textOf(item.created) || '';
  if (!raw) return { date: new Date(now - 5 * 60_000), parsed: false };
  let date = new Date(raw);
  if (Number.isNaN(date.getTime())) return { date: new Date(now - 5 * 60_000), parsed: false };
  // Feeds frequently advertise future timestamps (bad timezone handling).
  // Never show a headline from the future.
  if (date.getTime() > now) date = new Date(now - 60_000);
  if (date.getTime() < now - 30 * 24 * 3600_000) date = new Date(now - 24 * 3600_000);
  return { date, parsed: true };
}

function extractCategories(item) {
  const raw = item.category;
  const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return list
    .map((entry) => {
      if (typeof entry === 'string') return { term: entry, label: entry };
      return { term: entry?.['@_term'] || entry?.['#text'] || '', label: entry?.['#text'] || entry?.['@_term'] || '' };
    })
    .map(({ term }) => cleanText(term))
    .filter(Boolean)
    .slice(0, 8);
}

export function normalizeUrl(raw) {
  if (!raw) return null;
  try {
    const value = decodeEntities(String(raw).trim()).replace(/^\/\//, 'https://');
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    for (const key of [...url.searchParams.keys()]) {
      if (/^(utm_|fbclid|gclid|mc_cid|mc_eid|igshid|ref|ref_src|cmp|CMP|cid|source)$/i.test(key)) {
        url.searchParams.delete(key);
      }
    }
    url.hash = '';
    return url.toString();
  } catch {
    return null;
  }
}

export function articleId(link) {
  return shortHash(link || Math.random().toString());
}

/** Parse an RSS 2.0, RSS 1.0/RDF or Atom document into raw items. */
export function parseFeedXml(xml, feed) {
  const doc = parser.parse(xml);
  const rss = doc.rss?.channel;
  const rdf = doc.RDF;
  const atom = doc.feed;
  const channel = rss || rdf || atom;
  if (!channel) throw new Error('Unrecognised feed format');

  const rawItems = channel.item || channel.entry || [];
  const items = Array.isArray(rawItems) ? rawItems : [rawItems];
  return items.slice(0, 30);
}

export function normalizeItem(item, feed, source, now = Date.now()) {
  const rawTitle = textOf(item.title);
  const title = cleanHeadline(rawTitle, source.name);
  const link = normalizeUrl(extractLink(item));
  if (!title || !link || title.length < 8) return null;

  const rawSummary =
    textOf(item.description) || textOf(item.summary) || textOf(item.encoded) || textOf(item.content) || '';
  const summary = cleanSummaryText(cleanText(rawSummary)).slice(0, 320);
  let image = extractImage(item);
  if (image) {
    image = upgradeImage(decodeEntities(image).replace(/^\/\//, 'https://'));
    if (!/^https?:\/\//i.test(image)) image = null;
  }
  const { date, parsed } = extractDate(item, now);
  let categories = extractCategories(item);
  // Atom category objects.
  if (!categories.length && item.category) categories = extractCategories(item);

  const author =
    cleanText(textOf(item.creator) || textOf(item.author?.name) || textOf(item.author) || '').slice(0, 80) || null;

  return {
    id: articleId(link),
    title,
    link,
    summary,
    image,
    author,
    sourceId: feed.source,
    sourceName: source.name,
    sourceSite: source.site,
    bias: source.bias,
    owner: source.owner || null,
    paywall: source.paywall,
    free: source.paywall === 'free',
    feedCategory: feed.category,
    feedRegion: feed.region,
    feedId: feed.id,
    priority: feed.priority ?? 5,
    feedCategories: categories,
    publishedAt: date.toISOString(),
    dateParsed: parsed,
  };
}
