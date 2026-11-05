/**
 * Build a deployable edition snapshot locally.
 * Used to seed Cloudflare KV before the cron trigger has run once.
 */
import fs from 'node:fs';
import { aggregateNews } from '../server/aggregate.js';

const OUT = '.seed';
fs.mkdirSync(OUT, { recursive: true });
console.log('Building edition snapshot…');
const started = Date.now();
const { payload, status, stories } = await aggregateNews();
payload.stats.refreshMs = 5 * 60_000;
const search = stories.map((story) => ({ ...story, articles: (story.articles || []).slice(0, 14) }));
const meta = Object.fromEntries(stories.map((story) => [story.id, {
  id: story.id, title: story.title, summary: story.summary, image: story.image,
  category: story.category, region: story.region, publishedAt: story.publishedAt,
  updatedAt: story.updatedAt, sourceCount: story.sourceCount, freeCount: story.freeCount,
}]));
fs.writeFileSync(`${OUT}/edition.json`, JSON.stringify(payload));
fs.writeFileSync(`${OUT}/search.json`, JSON.stringify(search));
fs.writeFileSync(`${OUT}/meta.json`, JSON.stringify(meta));
fs.writeFileSync(`${OUT}/status.json`, JSON.stringify({
  generatedAt: payload.generatedAt,
  stats: payload.stats,
  refreshMs: 5 * 60_000,
  feeds: status,
}));
console.log(`Snapshot ready in ${Math.round((Date.now() - started) / 1000)}s`);
console.log(`edition ${Math.round(fs.statSync(`${OUT}/edition.json`).size / 1024)} KB`);
console.log(`search  ${Math.round(fs.statSync(`${OUT}/search.json`).size / 1024)} KB`);
console.log(`status  ${Math.round(fs.statSync(`${OUT}/status.json`).size / 1024)} KB`);
console.log(`meta    ${Math.round(fs.statSync(`${OUT}/meta.json`).size / 1024)} KB`);
