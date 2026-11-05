import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { aggregateNews, getFeedStatus } from './aggregate.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 5178);
const REFRESH_MS = Number(process.env.REFRESH_MS || 180_000);

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const state = {
  payload: null,
  status: [],
  stories: [],
  generatedAt: 0,
  refreshing: null,
  lastError: null,
  lastAttempt: 0,
  clients: new Set(),
  reports: [],
};

function broadcast(event, data) {
  const message = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const client of state.clients) {
    try {
      client.write(message);
    } catch {
      state.clients.delete(client);
    }
  }
}

async function refresh({ reason = 'scheduled' } = {}) {
  if (state.refreshing) return state.refreshing;
  state.lastAttempt = Date.now();
  state.refreshing = (async () => {
    try {
      const { payload, status, stories } = await aggregateNews();
      state.payload = payload;
      state.status = status;
      state.stories = stories;
      state.generatedAt = Date.now();
      state.lastError = null;
      broadcast('update', {
        generatedAt: payload.generatedAt,
        stats: payload.stats,
        reason,
      });
      console.log(
        `[meridian] refreshed in ${payload.stats.fetchMs}ms — ${payload.stats.articles} articles, ` +
          `${payload.stats.stories} stories, ${payload.stats.feedsOk}/${payload.stats.feedsTotal} feeds`,
      );
      return payload;
    } catch (error) {
      state.lastError = String(error?.message || error);
      console.error('[meridian] refresh failed:', state.lastError);
      broadcast('error', { message: state.lastError });
      throw error;
    } finally {
      state.refreshing = null;
    }
  })();
  return state.refreshing;
}

// ——— API ———
app.get('/api/news', (req, res) => {
  if (!state.payload) {
    res.status(503).json({
      error: 'The first edition is still being assembled.',
      retryInMs: 2500,
      lastError: state.lastError,
    });
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  res.json(state.payload);
});

function searchEdition(query) {
  const terms = String(query).toLowerCase().split(/\s+/).filter(Boolean).slice(0, 8);
  if (!terms.length) return { total: 0, stories: [] };
  const scored = [];
  for (const story of state.stories) {
    const title = story.title.toLowerCase();
    const summary = (story.summary || '').toLowerCase();
    const sources = (story.sources || []).map((source) => source.name.toLowerCase()).join(' ');
    const meta = `${story.category} ${story.region}`;
    const haystack = `${title} ${summary} ${sources} ${meta}`;
    if (!terms.every((term) => haystack.includes(term))) continue;
    let score = 0;
    for (const term of terms) {
      if (title.includes(term)) score += 6;
      if (sources.includes(term)) score += 3;
      if (summary.includes(term)) score += 1;
    }
    score += Math.min(story.sourceCount, 12) * 0.3;
    scored.push({ story, score });
  }
  scored.sort((a, b) => b.score - a.score || new Date(b.story.publishedAt) - new Date(a.story.publishedAt));
  return { total: scored.length, stories: scored.slice(0, 40).map((entry) => entry.story) };
}

app.get('/api/search', (req, res) => {
  const query = String(req.query.q || '').trim().slice(0, 120);
  if (!state.payload) {
    res.status(503).json({ error: 'The first edition is still being assembled.', query, total: 0, stories: [] });
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  res.json({ query, ...searchEdition(query) });
});

app.get('/api/story/:id', (req, res) => {
  const story = state.stories.find((entry) => entry.id === req.params.id);
  if (!story) {
    res.status(404).json({ error: 'Story not found' });
    return;
  }
  res.setHeader('Cache-Control', 'public, max-age=60');
  res.json(story);
});

app.post('/api/report', (req, res) => {
  const message = String(req.body?.message || '').trim().slice(0, 2000);
  const type = ['broken-link', 'wrong-source', 'bias-label', 'other'].includes(req.body?.type) ? req.body.type : 'other';
  if (message.length < 5) {
    res.status(400).json({ error: 'Please add a short description.' });
    return;
  }
  const report = {
    id: crypto.randomUUID(),
    storyId: String(req.body?.storyId || '').slice(0, 64),
    url: String(req.body?.url || '').slice(0, 500),
    type,
    message,
    createdAt: new Date().toISOString(),
  };
  state.reports.push(report);
  console.log('[meridian] reader report', report);
  res.json({ ok: true, reportId: report.id });
});

app.get('/sitemap.xml', (req, res) => {
  const sections = ['world','politics','business','markets','realestate','technology','science','health','sports','entertainment','culture','fashion','environment'];
  const regions = ['global','africa','americas','asia','europe','middle-east','oceania'];
  const urls = [
    '', 'brief', 'coverage', 'about', 'following',
    ...sections.map((id) => `section/${id}`),
    ...regions.map((id) => `region/${id}`),
    ...state.stories.map((story) => `story/${story.id}`),
  ].map((path) => `  <url><loc>https://meridian210.com/${path}</loc><changefreq>${path.startsWith('story/') ? 'weekly' : 'daily'}</changefreq></url>`);
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`);
});

app.get('/api/status', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    generatedAt: state.payload?.generatedAt || null,
    lastAttempt: state.lastAttempt ? new Date(state.lastAttempt).toISOString() : null,
    lastError: state.lastError,
    refreshMs: REFRESH_MS,
    stats: state.payload?.stats || null,
    feeds: state.status.length ? state.status : getFeedStatus(),
  });
});

app.post('/api/refresh', async (req, res) => {
  if (Date.now() - state.lastAttempt < 25_000 && state.payload) {
    res.status(429).json({ error: 'The wires were refreshed moments ago.', retryInMs: 25_000 });
    return;
  }
  try {
    await refresh({ reason: 'manual' });
    res.json({ ok: true, generatedAt: state.payload?.generatedAt, stats: state.payload?.stats });
  } catch (error) {
    res.status(502).json({ error: String(error?.message || error), lastError: state.lastError });
  }
});

app.get('/api/capabilities', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ transport: 'sse', refreshMs: REFRESH_MS, search: 'full-edition' });
});

app.get('/api/health', (req, res) => {
  res.json({
    ok: Boolean(state.payload),
    generatedAt: state.payload?.generatedAt || null,
    ageMs: state.generatedAt ? Date.now() - state.generatedAt : null,
    refreshing: Boolean(state.refreshing),
  });
});

app.get('/api/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
  res.write(`event: hello\ndata: ${JSON.stringify({ generatedAt: state.payload?.generatedAt || null })}\n\n`);
  state.clients.add(res);
  const heartbeat = setInterval(() => {
    try {
      res.write(': heartbeat\n\n');
    } catch {
      clearInterval(heartbeat);
    }
  }, 25_000);
  req.on('close', () => {
    clearInterval(heartbeat);
    state.clients.delete(res);
  });
});

// ——— Static frontend ———
const dist = path.join(ROOT, 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist, {
    maxAge: '1h',
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('index.html')) res.setHeader('Cache-Control', 'no-cache');
    },
  }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(dist, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.type('text/plain').send(
      'Meridian API is running. Start the frontend with `pnpm dev` or build it with `pnpm build`.',
    );
  });
}

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

const server = app.listen(PORT, () => {
  console.log(`[meridian] API listening on http://127.0.0.1:${PORT}`);
  refresh({ reason: 'boot' }).catch(() => {});
  setInterval(() => {
    refresh({ reason: 'scheduled' }).catch(() => {});
  }, REFRESH_MS).unref();
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    console.log(`\n[meridian] ${signal} — shutting down`);
    for (const client of state.clients) client.end();
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 1500).unref();
  });
}
