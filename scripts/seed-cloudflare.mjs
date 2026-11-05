/**
 * Trigger a refresh on the deployed Worker to seed the first edition.
 * Usage:
 *   REFRESH_TOKEN=... node scripts/seed-cloudflare.mjs
 *   DEPLOY_URL=https://<worker>.workers.dev REFRESH_TOKEN=... node scripts/seed-cloudflare.mjs
 */
import fs from 'node:fs';

const url = process.env.DEPLOY_URL || 'https://meridian210.com';
let token = process.env.REFRESH_TOKEN;
if (!token) {
  for (const file of ['.dev.vars', '.env.local', '.env']) {
    try {
      const match = fs.readFileSync(file, 'utf8').match(/^REFRESH_TOKEN=(.+)$/m);
      if (match) { token = match[1].trim(); break; }
    } catch { /* not present */ }
  }
}
if (!token) {
  console.error('Missing REFRESH_TOKEN. Put it in .dev.vars or export REFRESH_TOKEN=…');
  process.exit(1);
}

console.log(`Triggering first edition at ${url} (this can take 40–70 seconds)…`);
const started = Date.now();
const response = await fetch(`${url}/api/refresh`, {
  method: 'POST',
  headers: { 'x-refresh-token': token },
  signal: AbortSignal.timeout(180_000),
});
const body = await response.text();
console.log(`HTTP ${response.status} in ${Math.round((Date.now() - started) / 1000)}s`);
console.log(body);
if (!response.ok) process.exit(1);
