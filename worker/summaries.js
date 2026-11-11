// Neutral story summaries written by Claude Haiku.
//
// Runs inside the cron refresh. For each story covered by two or more outlets,
// Claude reads every outlet's headline and blurb and writes a short, neutral
// summary of what happened, replacing the first outlet's own blurb.
//
// Cost safety: a hard daily spending cap (SUMMARY_DAILY_CAP_USD, default $1)
// and a per-run limit. Summaries are cached in one KV record keyed by article
// id, so a story keeps its summary as new outlets join it. With no
// ANTHROPIC_API_KEY secret the site simply keeps the outlet blurbs. Keys that
// aren't scoped to a workspace also need ANTHROPIC_WORKSPACE_ID.

const MODEL = 'claude-haiku-5-5';
const PRICE_IN = 0.10 / 1e6;
const PRICE_OUT = 0.50 / 1e6; // $ per token (Haiku 5.5)
const STORE_KEY = 'summaries:v1';
const MAX_PER_RUN = 40;
const CONCURRENCY = 6;
const KEEP_DAYS = 4;

const SYSTEM = `You write the summary line for a news aggregator that shows how outlets across the political spectrum cover the same event.

You get the headlines and blurbs that several outlets published about one story. Write 2 or 3 short sentences (at most 60 words) saying what happened: who, what, where, when, and the key number or decision if there is one.

Rules:
- Use only facts the outlets agree on. If they disagree on a claim, attribute it ("officials said", "critics say") or leave it out.
- Neutral, plain words. No adjectives that judge, no loaded terms from any side, no speculation, no opinion.
- Never mention the outlets, the coverage, or that this is a summary.
- Plain text only: no headings, bullets, quotation of headlines or markdown.`;

function today() {
  return new Date().toISOString().slice(0, 10);
}

function emptyStore() {
  return { byArticle: {}, items: {}, spend: { date: today(), usd: 0 } };
}

function storyPrompt(story) {
  const lines = (story.articles || []).slice(0, 10).map((article) => {
    const blurb = String(article.summary || '').replace(/\s+/g, ' ').slice(0, 400);
    return `- ${article.title}${blurb ? `\n  ${blurb}` : ''}`;
  });
  return `Reports about one news story:\n\n${lines.join('\n')}\n\nWrite the summary.`;
}

async function summarize(apiKey, story, workspaceId) {
  const headers = {
    'x-api-key': apiKey,
    'anthropic-version': '2023-06-01',
    'content-type': 'application/json',
  };
  // Keys that aren't scoped to a workspace must name one on every request.
  if (workspaceId) headers['anthropic-workspace-id'] = workspaceId;
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 200,
      system: SYSTEM,
      messages: [{ role: 'user', content: storyPrompt(story) }],
    }),
    signal: AbortSignal.timeout(25_000),
  });
  if (!response.ok) throw new Error(`Anthropic HTTP ${response.status}: ${(await response.text()).slice(0, 200)}`);
  const data = await response.json();
  const text = (data.content || [])
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  const usage = data.usage || {};
  const cost = (usage.input_tokens || 0) * PRICE_IN + (usage.output_tokens || 0) * PRICE_OUT;
  return { text, cost };
}

function lookup(store, story) {
  for (const article of story.articles || []) {
    const sid = store.byArticle[article.id];
    if (sid && store.items[sid]) return { sid, item: store.items[sid] };
  }
  return null;
}

function needsSummary(store, story) {
  if ((story.sourceCount || 0) < 2) return false;
  const found = lookup(store, story);
  if (!found) return true;
  // Refresh once when coverage has at least doubled since the summary was written.
  return found.item.n < 8 && story.sourceCount >= found.item.n * 2;
}

function prune(store) {
  const cutoff = Date.now() - KEEP_DAYS * 86_400_000;
  for (const [sid, item] of Object.entries(store.items)) {
    if (new Date(item.at).getTime() < cutoff) delete store.items[sid];
  }
  for (const [articleId, sid] of Object.entries(store.byArticle)) {
    if (!store.items[sid]) delete store.byArticle[articleId];
  }
}

/**
 * Write missing summaries for `stories` (most important first) and apply all
 * cached summaries to every story object in place. Returns run stats.
 */
export async function applySummaries(env, stories) {
  const stats = { written: 0, applied: 0, costUsd: 0, capped: false, error: null };
  if (!env.NEWS_KV) return stats;

  let store = null;
  try {
    store = await env.NEWS_KV.get(STORE_KEY, 'json');
  } catch {
    store = null;
  }
  if (!store || !store.items) store = emptyStore();
  if (store.spend?.date !== today()) store.spend = { date: today(), usd: 0 };

  const cap = Number(env.SUMMARY_DAILY_CAP_USD ?? 1);
  const apiKey = env.ANTHROPIC_API_KEY;

  if (apiKey && cap > 0) {
    const queue = [...stories]
      .filter((story) => needsSummary(store, story))
      .sort((a, b) => (b.score || 0) - (a.score || 0))
      .slice(0, MAX_PER_RUN);

    let index = 0;
    const worker = async () => {
      while (index < queue.length) {
        if (store.spend.usd >= cap) {
          stats.capped = true;
          return;
        }
        const story = queue[index];
        index += 1;
        try {
          const { text, cost } = await summarize(apiKey, story, env.ANTHROPIC_WORKSPACE_ID);
          store.spend.usd += cost;
          stats.costUsd += cost;
          if (text.length < 40) continue;
          const sid = story.id;
          store.items[sid] = { text, at: new Date().toISOString(), n: story.sourceCount };
          for (const article of story.articles || []) store.byArticle[article.id] = sid;
          stats.written += 1;
        } catch (error) {
          stats.error = String(error?.message || error);
        }
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  }

  for (const story of stories) {
    const found = lookup(store, story);
    if (!found) continue;
    story.summary = found.item.text;
    story.summaryNeutral = true;
    stats.applied += 1;
  }

  prune(store);
  if (stats.written > 0 || stats.costUsd > 0) {
    await env.NEWS_KV.put(STORE_KEY, JSON.stringify(store));
  }
  stats.spentTodayUsd = Number(store.spend.usd.toFixed(4));
  return stats;
}
