import { isLowResImage } from './parse.js';
import { shortHash } from './hash.js';

const STOPWORDS = new Set(`
a an the and or but if then than that this these those it its it's they them their there here
of to in on at by for from with without over under above below into onto upon about against between
during before after while as is are was were be been being am do does did done has have had having
will would can could should may might must shall not no nor so very just also only even still yet
says say said saying told tells tell according report reports reported new news latest live update
updates breaking exclusive watch video photos photo analysis opinion editorial column interview
what who whom whose which when where why how all any both each few more most other some such
one two three first last next previous today yesterday tomorrow week weeks day days month months
year years time times amid via ahead behind near across around out up down off again once now
he she his her him we our us you your i me my theyre dont didnt isnt arent wasnt
`.trim().split(/\s+/).filter(Boolean));

const SYNONYMS = new Map(Object.entries({
  russian: 'russia', chinese: 'china', ukrainian: 'ukraine', israeli: 'israel',
  palestinian: 'palestine', american: 'america', british: 'britain', french: 'france',
  german: 'germany', indian: 'india', japanese: 'japan', korean: 'korea',
  mexican: 'mexico', canadian: 'canada', australian: 'australia', nigerian: 'nigeria',
  kenyan: 'kenya', egyptian: 'egypt', turkish: 'turkey', iranian: 'iran',
  iraqi: 'iraq', syrian: 'syria', lebanese: 'lebanon', saudi: 'saudi', qatari: 'qatar',
  pakistani: 'pakistan', afghan: 'afghanistan', bangladeshi: 'bangladesh',
  thai: 'thailand', vietnamese: 'vietnam', indonesian: 'indonesia', filipino: 'philippines',
  colombian: 'colombia', brazilian: 'brazil', argentinian: 'argentina', venezuelan: 'venezuela',
  cuban: 'cuba', european: 'europe', african: 'africa', asian: 'asia',
  lawmakers: 'lawmaker', politicians: 'politician', killed: 'kill', killing: 'kill',
  killings: 'kill', dead: 'death', deaths: 'death', strikes: 'strike', struck: 'strike',
  talks: 'talk', warned: 'warn', warns: 'warn', warning: 'warn', fighting: 'fight',
  election: 'elect', elections: 'elect', voting: 'vote', votes: 'vote',
}));

export function normalizeToken(token) {
  let t = token
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]s$/g, '')
    .replace(/[^a-z0-9]/g, '');
  if (!t) return '';
  if (SYNONYMS.has(t)) t = SYNONYMS.get(t);
  if (t.length > 4) {
    if (t.endsWith('ies') && t.length > 5) t = `${t.slice(0, -3)}y`;
    else if (t.endsWith('ing') && t.length > 6) t = t.slice(0, -3);
    else if (t.endsWith('ed') && t.length > 5) t = t.slice(0, -2);
    else if (t.endsWith('es') && /(ches|shes|sses|xes|zes)$/.test(t)) t = t.slice(0, -2);
    else if (t.endsWith('s') && !t.endsWith('ss') && !t.endsWith('us') && !t.endsWith('is')) t = t.slice(0, -1);
  }
  return t;
}

export function titleTokens(title = '') {
  const tokens = String(title)
    .toLowerCase()
    .replace(/&[a-z]+;/g, ' ')
    .replace(/[^a-z0-9\s'-]/g, ' ')
    .split(/\s+/)
    .map(normalizeToken)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t) && !/^\d{1,2}$/.test(t));
  return new Set(tokens);
}

function similarity(a, b) {
  if (!a.size || !b.size) return { containment: 0, jaccard: 0, shared: 0 };
  let shared = 0;
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  for (const token of small) if (large.has(token)) shared += 1;
  const containment = shared / small.size;
  const jaccard = shared / (a.size + b.size - shared);
  return { containment, jaccard, shared };
}

function shouldMerge(a, b, aCategory, bCategory) {
  if (aCategory && bCategory && aCategory !== bCategory && aCategory !== 'world' && bCategory !== 'world') {
    return false;
  }
  const { containment, jaccard, shared } = similarity(a, b);
  if (shared < 2) return false;
  if (shared >= 3 && containment >= 0.58 && jaccard >= 0.3) return true;
  if (shared >= 4 && containment >= 0.5 && jaccard >= 0.26) return true;
  if (shared >= 2 && containment >= 0.8 && jaccard >= 0.5) return true;
  return false;
}

/**
 * Group articles that cover the same story. Articles are ordered newest first
 * and compared against a small set of titles already in each cluster.
 */
export function clusterArticles(articles, maxAgeHours = 72) {
  const now = Date.now();
  const maxAge = maxAgeHours * 3600_000;
  const sorted = [...articles].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  const clusters = [];

  for (const article of sorted) {
    const tokens = titleTokens(article.title);
    if (tokens.size < 2) continue;
    const articleTime = new Date(article.publishedAt).getTime();
    if (now - articleTime > maxAge) continue;

    let best = null;
    let bestScore = 0;
    for (const cluster of clusters) {
      if (Math.abs(cluster.latest - articleTime) > maxAge) continue;
      if (cluster.sourceIds.has(article.sourceId) && cluster.titles.has(article.title)) continue;
      let clusterScore = 0;
      for (const candidate of cluster.compareTokens) {
        const { containment, jaccard, shared } = similarity(tokens, candidate);
        if (shared < 2) continue;
        const merges = shouldMerge(tokens, candidate, article.category, cluster.category);
        if (merges) {
          const score = containment + jaccard + shared * 0.02;
          if (score > clusterScore) clusterScore = score;
        }
      }
      if (clusterScore > bestScore) {
        bestScore = clusterScore;
        best = cluster;
      }
    }

    if (best) {
      best.articles.push(article);
      best.sourceIds.add(article.sourceId);
      best.titles.add(article.title);
      if (articleTime > best.latest) best.latest = articleTime;
      if (articleTime < best.earliest) best.earliest = articleTime;
      if (best.compareTokens.length < 4) best.compareTokens.push(tokens);
      if (article.category !== 'world' && best.category === 'world') {
        best.category = article.category;
        best.categoryCounts = { [article.category]: 1 };
      } else if (article.category) {
        best.categoryCounts[article.category] = (best.categoryCounts[article.category] || 0) + 1;
      }
    } else {
      clusters.push({
        articles: [article],
        sourceIds: new Set([article.sourceId]),
        titles: new Set([article.title]),
        compareTokens: [tokens],
        latest: articleTime,
        earliest: articleTime,
        category: article.category,
        categoryCounts: { [article.category || 'world']: 1 },
      });
    }
  }
  return clusters;
}

const FREE_BUCKET = new Set(['free']);

export function biasBucket(bias) {
  if (bias === 'left' || bias === 'lean-left') return 'left';
  if (bias === 'right' || bias === 'lean-right') return 'right';
  return 'center';
}

function pickPrimary(articles) {
  const free = articles.filter((a) => FREE_BUCKET.has(a.paywall));
  if (!free.length) return null;
  return [...free].sort((a, b) => {
    if (!!b.image !== !!a.image) return b.image ? 1 : -1;
    if (b.priority !== a.priority) return b.priority - a.priority;
    return new Date(b.publishedAt) - new Date(a.publishedAt);
  })[0];
}

function categoryFor(cluster) {
  let best = cluster.category || 'world';
  let bestScore = -1;
  for (const [category, count] of Object.entries(cluster.categoryCounts)) {
    if (count > bestScore) {
      best = category;
      bestScore = count;
    }
  }
  return best;
}

export function buildStory(cluster) {
  const bestFirst = pickPrimary(cluster.articles);
  if (!bestFirst) return null;

  // One coverage entry per outlet: prefer free, illustrated, recent articles.
  const seenSources = new Set();
  const sortedArticles = [...cluster.articles]
    .sort((a, b) => {
      if (a.free !== b.free) return a.free ? -1 : 1;
      if (!!b.image !== !!a.image) return b.image ? 1 : -1;
      return new Date(b.publishedAt) - new Date(a.publishedAt);
    })
    .filter((article) => {
      if (seenSources.has(article.sourceId)) return false;
      seenSources.add(article.sourceId);
      return true;
    });

  const primary = sortedArticles[0];
  if (!primary) return null;

  const uniqueSources = new Map();
  for (const article of sortedArticles) {
    const entry = uniqueSources.get(article.sourceId) || {
      id: article.sourceId,
      name: article.sourceName,
      site: article.sourceSite,
      bias: article.bias,
      owner: article.owner || null,
      paywall: article.paywall,
      count: 0,
    };
    entry.count += 1;
    uniqueSources.set(article.sourceId, entry);
  }
  const sources = [...uniqueSources.values()].sort((a, b) => {
    if (a.paywall !== b.paywall) return a.paywall === 'free' ? -1 : 1;
    return b.count - a.count;
  });

  const biasCounts = { left: 0, center: 0, right: 0 };
  for (const source of sources) biasCounts[biasBucket(source.bias)] += 1;
  const totalSources = sources.length;
  let gap = null;
  if (totalSources >= 5) {
    if (biasCounts.right === 0 && biasCounts.left >= 2) {
      gap = { side: 'right', label: 'No right-leaning coverage', severity: biasCounts.left >= 4 ? 'strong' : 'thin' };
    } else if (biasCounts.left === 0 && biasCounts.right >= 2) {
      gap = { side: 'left', label: 'No left-leaning coverage', severity: biasCounts.right >= 4 ? 'strong' : 'thin' };
    } else if (biasCounts.right <= 1 && biasCounts.left >= 4) {
      gap = { side: 'right', label: 'Right-leaning coverage is thin', severity: 'thin' };
    } else if (biasCounts.left <= 1 && biasCounts.right >= 4) {
      gap = { side: 'left', label: 'Left-leaning coverage is thin', severity: 'thin' };
    }
  }

  // A tiny feed thumbnail looks blurry when stretched, so prefer a sharp one; a
  // story with only thumbnails gets its outlet's Open Graph image instead.
  const image = sortedArticles.map((a) => a.image).find((url) => url && !isLowResImage(url)) || null;
  const summary = [primary.summary, ...sortedArticles.map((a) => a.summary)]
    .find((text) => text && text.length >= 60) || primary.summary || '';

  const firstSeen = new Date(primary.publishedAt).getTime();
  const lastSeen = Math.max(...cluster.articles.map((a) => new Date(a.publishedAt).getTime()));
  const freeCount = sources.filter((s) => s.paywall === 'free').length;
  const id = shortHash([...cluster.articles.map((a) => a.id)].sort()[0] || primary.id);

  const story = {
    id,
    title: primary.title,
    summary,
    image,
    category: categoryFor(cluster),
    region: primary.feedRegion || 'global',
    publishedAt: new Date(firstSeen).toISOString(),
    updatedAt: new Date(lastSeen).toISOString(),
    sourceCount: sources.length,
    freeCount,
    biasCounts,
    gap,
    sources,
    primary: {
      title: primary.title,
      link: primary.link,
      sourceId: primary.sourceId,
      sourceName: primary.sourceName,
      paywall: primary.paywall,
      publishedAt: primary.publishedAt,
    },
    articles: sortedArticles.slice(0, 16).map((a) => ({
      id: a.id,
      title: a.title,
      link: a.link,
      summary: a.summary,
      image: a.image,
      sourceId: a.sourceId,
      sourceName: a.sourceName,
      sourceSite: a.sourceSite,
      bias: a.bias,
      owner: a.owner || null,
      paywall: a.paywall,
      free: a.free,
      publishedAt: a.publishedAt,
    })),
  };

  const priority = Math.max(...cluster.articles.map((a) => a.priority || 5));
  const ageHours = Math.max(0, (Date.now() - firstSeen) / 3600_000);
  const recency = Math.max(0, 48 - ageHours) / 48;
  story.score =
    sources.length * 10 +
    freeCount * 2 +
    recency * 14 +
    (image ? 3 : 0) +
    priority / 2;

  return story;
}

/** Keep the front page from being dominated by a single outlet. */
export function diversify(stories, limit, maxPerSource = 3) {
  const picked = [];
  const sourceUse = new Map();
  for (const story of stories) {
    const source = story.primary.sourceId;
    const used = sourceUse.get(source) || 0;
    if (used >= maxPerSource) continue;
    picked.push(story);
    sourceUse.set(source, used + 1);
    if (picked.length >= limit) break;
  }
  if (picked.length < Math.min(limit, stories.length)) {
    for (const story of stories) {
      if (picked.includes(story)) continue;
      picked.push(story);
      if (picked.length >= limit) break;
    }
  }
  return picked;
}
