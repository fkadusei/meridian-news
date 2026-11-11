import { FEEDS, SOURCES, CATEGORIES } from './config.js';
import { parseFeedXml, normalizeItem } from './parse.js';
import { classifyArticle } from './categorize.js';
import { clusterArticles, buildStory, diversify } from './cluster.js';
import { enrichStoryImages } from './images.js';

const MAX_AGE_HOURS = 72;
const MAX_ITEMS_PER_FEED = 18;
const CONCURRENCY = 13;
const FEED_TIMEOUT_MS = 12_000;

const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36 MeridianNewsBot/1.0';

let feedStatus = [];

async function fetchFeed(feed) {
  const started = Date.now();
  const source = SOURCES[feed.source];
  if (!source) return { feed, error: 'Unknown source', ms: 0, articles: [] };

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(feed.url, {
        headers: {
          'user-agent': USER_AGENT,
          accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*',
          'accept-language': 'en-US,en;q=0.9',
        },
        redirect: 'follow',
        signal: AbortSignal.timeout(FEED_TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const xml = await response.text();
      if (xml.length < 120) throw new Error('Empty feed');
      if (xml.length > 8_000_000) throw new Error('Feed too large');
      if (!/<(rss|feed|rdf:RDF)/i.test(xml)) throw new Error('Not an RSS/Atom document');

      const items = parseFeedXml(xml, feed).slice(0, MAX_ITEMS_PER_FEED);
      const now = Date.now();
      const articles = [];
      for (const item of items) {
        const article = normalizeItem(item, feed, source, now);
        if (!article) continue;
        const age = now - new Date(article.publishedAt).getTime();
        if (age > MAX_AGE_HOURS * 3600_000) continue;
        const { category, region } = classifyArticle(article);
        article.category = category;
        article.region = region;
        // Remove low-quality tracking-pixel images.
        if (article.image && /(1x1|pixel|spacer|blank|transparent)\.(gif|png)/i.test(article.image)) {
          article.image = null;
        }
        articles.push(article);
      }
      return {
        feed,
        articles,
        ms: Date.now() - started,
        status: 'ok',
        error: null,
        collected: items.length,
      };
    } catch (error) {
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 900));
      else {
        return {
          feed,
          articles: [],
          ms: Date.now() - started,
          status: 'error',
          error: error?.name === 'TimeoutError' ? 'Timed out' : String(error?.message || error).slice(0, 160),
        };
      }
    }
  }
  return { feed, articles: [], ms: Date.now() - started, status: 'error', error: 'Unknown error' };
}

async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let index = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const current = index;
      index += 1;
      results[current] = await fn(items[current], current);
    }
  });
  await Promise.all(workers);
  return results;
}

function dedupe(articles) {
  const seenLinks = new Set();
  const seenTitles = new Set();
  const output = [];
  for (const article of articles) {
    if (seenLinks.has(article.link)) continue;
    const titleKey = `${article.sourceId}|${article.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()}`;
    if (seenTitles.has(titleKey)) continue;
    seenLinks.add(article.link);
    seenTitles.add(titleKey);
    output.push(article);
  }
  return output;
}

function categoryCounts(stories) {
  const counts = Object.fromEntries(CATEGORIES.map((category) => [category.id, 0]));
  for (const story of stories) {
    if (counts[story.category] != null) counts[story.category] += 1;
  }
  return counts;
}

function sourceDirectory() {
  return Object.entries(SOURCES)
    .map(([id, source]) => ({
      id,
      name: source.name,
      site: source.site,
      bias: source.bias,
      owner: source.owner || null,
      country: source.country,
      note: source.note,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function summarizeFeeds(statuses) {
  return statuses.map((entry) => ({
    id: entry.feed.id,
    source: entry.feed.source,
    name: SOURCES[entry.feed.source]?.name || entry.feed.id,
    category: entry.feed.category,
    region: entry.feed.region,
    status: entry.status,
    error: entry.error,
    articleCount: entry.articles.length,
    ms: entry.ms,
  }));
}

export async function aggregateNews() {
  const started = Date.now();
  const results = await mapWithConcurrency(FEEDS, CONCURRENCY, (feed) => fetchFeed(feed));

  const allArticles = dedupe(results.flatMap((result) => result.articles || []));
  const clusters = clusterArticles(allArticles, MAX_AGE_HOURS);
  const stories = clusters.map(buildStory).filter(Boolean);

  // Specialist desks often omit feed artwork; fetch Open Graph images for the
  // stories that will actually be shown, capped and cached per refresh.
  const enriched = await enrichStoryImages(stories, 80);
  if (enriched) console.log(`[meridian] enriched ${enriched} story images`);

  for (const story of stories) {
    // Small boost for stories with a broad spread of leanings — that's the point of Meridian.
    const buckets = Object.values(story.biasCounts).filter((count) => count > 0).length;
    story.score += buckets * 2;
  }
  stories.sort((a, b) => b.score - a.score);

  const latestPool = [...stories].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  const latest = [];
  const latestPerCategory = new Map();
  for (const story of latestPool) {
    const used = latestPerCategory.get(story.category) || 0;
    if (used >= 2) continue;
    latest.push(story);
    latestPerCategory.set(story.category, used + 1);
    if (latest.length >= 14) break;
  }
  if (latest.length < 14) {
    for (const story of latestPool) {
      if (latest.includes(story)) continue;
      latest.push(story);
      if (latest.length >= 14) break;
    }
  }

  const mostCovered = [...stories]
    .filter((story) => story.sourceCount > 1)
    .sort((a, b) => b.sourceCount - a.sourceCount || b.score - a.score)
    .slice(0, 16); // the front page skips any already shown above and keeps 8

  const topStories = diversify(
    stories.filter((story) => story.sourceCount >= 2 || story.image).slice(0, 60),
    12,
    3,
  );

  const sections = CATEGORIES.map((category) => {
    const categoryStories = stories
      .filter((story) => story.category === category.id)
      .sort((a, b) => b.score - a.score);
    return {
      ...category,
      count: categoryStories.length,
      stories: diversify(categoryStories, 40, 3),
    };
  }).filter((section) => section.stories.length > 0);

  feedStatus = summarizeFeeds(results);
  const feedsOk = feedStatus.filter((status) => status.status === 'ok').length;
  const articleCount = allArticles.length;
  const freeArticles = allArticles.filter((article) => article.free).length;

  const gapStories = stories
    .filter((story) => story.gap)
    .sort((a, b) => b.sourceCount - a.sourceCount || b.score - a.score)
    .slice(0, 12);
  const mix = stories.reduce((accumulator, story) => {
    accumulator.left += story.biasCounts.left;
    accumulator.center += story.biasCounts.center;
    accumulator.right += story.biasCounts.right;
    return accumulator;
  }, { left: 0, center: 0, right: 0 });
  const regionCounts = stories.reduce((accumulator, story) => {
    accumulator[story.region] = (accumulator[story.region] || 0) + 1;
    return accumulator;
  }, {});
  const payload = {
    generatedAt: new Date().toISOString(),
    sources: new Set(stories.flatMap((story) => story.sources.map((source) => source.id))).size,
    regionCounts,
    insights: {
      mix,
      gapStories,
      gapCount: gapStories.length,
    },
    stats: {
      feedsTotal: FEEDS.length,
      feedsOk,
      feedsFailed: FEEDS.length - feedsOk,
      articles: articleCount,
      stories: stories.length,
      freeArticles,
      freeShare: articleCount ? Math.round((freeArticles / articleCount) * 100) : 0,
      fetchMs: Date.now() - started,
      refreshMs: 180_000,
      sources: new Set(stories.flatMap((story) => story.sources.map((source) => source.id))).size,
    },
    directory: sourceDirectory(),
    categoryCounts: categoryCounts(stories),
    topStories,
    latest,
    mostCovered,
    sections,
  };

  return { payload, status: feedStatus, stories };
}

export function getFeedStatus() {
  return feedStatus;
}
