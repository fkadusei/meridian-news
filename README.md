# Meridian

**World news, without the walls.**

Meridian is a self-hosted, paywall-aware world news reader in the spirit of Google News and Ground News. It is live at **[meridian210.com](https://meridian210.com)**. It continuously gathers headlines from 190+ newsrooms across every continent, clusters reports of the same event, shows the political spectrum of that coverage, and always surfaces a route that doesn't end at a paywall.

![Meridian live at meridian210.com](docs/screenshots/live.png)

## What it does

- **One story, many newsrooms.** Headlines are normalised and clustered by meaning-bearing words, so 13 reports of the same event become one card with 13 sources instead of 13 duplicates.
- **Paywall-free by default.** Every story in the edition has at least one free outlet. Free links are listed first; subscription outlets are still shown, honestly labelled, for context. Paywalled-only stories are left out.
- **Coverage spectrum.** A compact meter shows how many distinct outlets on the left, centre and right are covering a story. Ratings are illustrative, outlet-level estimates — not a truth score.
- **All 13 desks.** World, politics, business, markets, real estate, technology, science, health, sports, entertainment, culture, fashion and environment — with regional feeds from Africa, the Americas, Asia, Europe, the Middle East and Oceania.
- **Live, automatically.** The server refreshes the wire every few minutes and keeps open browsers current — server-sent events locally, a 60-second poll on Cloudflare. The UI also polls as a safety net, and marks the page offline when the network disappears.
- **Top-headlines ticker.** A slow, hover-pausable crawl of the most-covered stories. It stops on hover/focus, has an explicit pause control, clicks through to the coverage dossier, and becomes a static horizontal scroll on mobile or when reduced motion is requested.
- **Installable app.** Add Meridian to your home screen from the phone-download icon in the masthead. A web app manifest, service worker and home-screen icons make it open standalone; the app shell and last edition stay available offline. iPhone/iPad users get add-to-home-screen instructions.
- **Built to read.** A quiet editorial design, search across the full edition, saved stories in `localStorage`, dark mode, keyboard shortcuts (`⌘K` / `/` for search, `Esc` closes), focus-managed dialogs and a responsive mobile layout.

| Coverage dossier | Full-edition search |
| --- | --- |
| ![Story coverage drawer](docs/screenshots/drawer.png) | ![Search](docs/screenshots/search.png) |

| Mobile | Dark mode |
| --- | --- |
| ![Mobile](docs/screenshots/mobile.png) | ![Dark mode](docs/screenshots/dark.png) |

## Install as an app

Meridian is a fully installable PWA. Use the **phone-with-download icon** in the masthead to install it, or follow the browser’s install prompt. On iPhone/iPad, the icon opens Add to Home Screen instructions because Safari does not expose a programmatic install prompt.

Once installed, it opens standalone with the Meridian icon, keeps saved stories on the device, and caches the app shell plus the latest edition so the front page still opens offline.

| Install instructions | Offline edition |
| --- | --- |
| ![Install instructions](docs/screenshots/install.png) | ![Offline edition](docs/screenshots/offline.png) |

## Quick start

Requirements: Node.js 20+ and pnpm (npm also works).

```bash
pnpm install
pnpm dev
```

- Front end (Vite, hot reload): http://localhost:5179
- API server: http://127.0.0.1:5178

The API starts fetching immediately. The first edition takes 20–50 seconds to assemble; the UI shows a boot screen until it is ready. Later refreshes are cheap and happen every three minutes in the background.

### Production

```bash
pnpm build
pnpm start
# → http://127.0.0.1:5178
```

`pnpm start` serves the built site and API from the same origin.

### Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5178` | API / production web port |
| `REFRESH_MS` | `180000` | How often the server refreshes the wire (3 minutes) |

Feeds, regions, paywall status and bias labels live in [`server/config.js`](server/config.js). Add a source to `SOURCES`, then point one or more feed URLs at it in `FEEDS`.

## How it works

```
RSS / Atom feeds
      │  server/aggregate.js — parallel fetch, retry, timeout, dedupe
      ▼
server/parse.js — normalise titles, dates, images, summaries
      │
      ├─ server/categorize.js — section + region inference
      ▼
server/cluster.js — token similarity clustering, one entry per outlet
      │
      ├─ score, diversify, build sections
      ▼
server/index.js — cached payload, SSE broadcast, REST API, static site
      │
      ▼
src/ — React app: live updates, search, coverage dossier, saved stories
```

Key details:

- **Clustering** uses a stemmed, stop-word-filtered title token set with containment/Jaccard thresholds and a category guard. Articles are only compared within a 72-hour window.
- **Source identity** matters: the coverage meter and “outlets” counts deduplicate by outlet, not by article. One publisher syndicating a piece twice cannot skew the picture.
- **Images** come from `media:content`, `media:thumbnail`, `enclosure` or the first `<img>` in the feed description. When a specialist desk (property, markets) omits feed artwork, the server fetches the article's Open Graph image once and caches it. Remaining stories get a designed source-monogram fallback.
- **Freshness** is guarded: future-dated feed items are clamped, stale items older than 72 hours are dropped, and failed feeds never block the rest of the edition.

## API

| Endpoint | Description |
| --- | --- |
| `GET /api/news` | The current edition: top stories, latest wire, most covered, all 13 sections, stats |
| `GET /api/search?q=climate` | Search the whole edition (up to 40 strongest matches) |
| `GET /api/status` | Per-feed health, timings, last error, edition stats |
| `GET /api/health` | Lightweight liveness + cache age |
| `GET /api/capabilities` | Advertises `sse` (local Express) or `poll` (Cloudflare Worker) |
| `GET /api/stream` | Local Express SSE stream; Cloudflare serves a 204 and the client polls instead |
| `POST /api/refresh` | Local: rate-limited manual refresh. Cloudflare: requires the `x-refresh-token` secret |

## Project layout

```
server/          Feed ingestion, clustering and ranking (runtime-agnostic)
  config.js      Source directory: URLs, categories, regions, bias, paywall
  parse.js       RSS/Atom normalisation and HTML cleaning
  categorize.js  Section and region inference
  cluster.js     Story clustering, primary-source and spectrum logic
  aggregate.js   Parallel fetch → dedupe → cluster → payload
  images.js      Cached Open Graph image enrichment
  index.js       Local Express API + SSE + static serving
worker/          Cloudflare Worker: cron refresh, KV snapshot, API, static assets
wrangler.jsonc   Cloudflare Workers / KV / cron / custom-domain configuration
scripts/         Snapshot + first-edition seeding utilities
src/             React + Vite front end
  components/    Masthead, headline ticker, hero, cards, coverage drawer, modal
  views/         Category, search and saved views
  lib.js         Formatting and coverage helpers
  styles.css     The editorial design system
public/          manifest, icons, offline install screenshots, robots/sitemap/social card
research/        Feed validation snapshot (146 live-checked feeds) from 2026-11-05
```

## Deploy to Cloudflare

The production deployment is a single Worker at **[meridian210.com](https://meridian210.com)** (and **www**, which redirects to the apex) with Workers Assets, a KV snapshot, and a cron trigger every five minutes. The Express server is only used for local development. The Worker is also reachable at `meridian-news.fkadusei.workers.dev` as a preview.

**Requires Cloudflare Workers Paid.** Aggregating 196 feeds plus image enrichment needs more than the free plan's 50 subrequests and 10 ms CPU per invocation.

```bash
pnpm cf:login                       # browser OAuth; session is kept in this workspace
pnpm cf:whoami                      # confirm the authorized account
pnpm exec wrangler kv namespace create NEWS_KV
# paste the returned id into wrangler.jsonc
pnpm cf:secret                      # rotate/set REFRESH_TOKEN if needed
pnpm cf:deploy                      # build + deploy Worker, assets and custom domains
pnpm cf:seed                        # trigger the first edition (40–70s)
pnpm cf:tail                        # stream production Worker logs
```

The `cf:*` scripts use [`scripts/cf.mjs`](scripts/cf.mjs), which keeps Wrangler's session in `.wrangler-home/` inside this repository instead of the user-level config directory. That directory is git-ignored but persists locally, so **future deploys can be run directly from this workspace** after the one-time browser login. Use `pnpm cf:whoami` to confirm the session before deploying.

Notes:

- `wrangler.jsonc` already routes **meridian210.com** and **www.meridian210.com**; `www` 301s to the apex. Change the patterns if you deploy a different domain.
- Cron `*/5 * * * *` runs `aggregateNews()` and writes `edition:v1`, `search:v1` and `status:v1` to KV. Edge Cache API serves the payload for 60 seconds, so KV reads stay low.
- Cloudflare's runtime serves the API through **polling** (the app checks `/api/capabilities` and polls every 60 seconds). Local Express advertises and uses **SSE** instead.
- The Worker exposes a protected `POST /api/refresh` with `x-refresh-token` for manual seeding; `pnpm cf:seed` uses `.dev.vars` or `REFRESH_TOKEN`.
- Runtime secrets and local Wrangler credentials are git-ignored. The workspace-local Wrangler session in `.wrangler-home/` is what allows future deploys from this directory.
- PWA support is served from the same Worker: `/manifest.webmanifest`, `/sw.js`, icons and install screenshots are static assets. HTTPS is required for installation; Cloudflare provides it.

## Data notes & limitations

- **Bias labels are approximate and illustrative.** They are adapted from publicly documented outlet-level ratings such as AllSides and Ad Fontes and are not authoritative. They do not describe individual journalists. Ground News and Google News are unaffiliated references, not partners.
- **Paywall status is approximate.** Outlets change their meters. Meridian avoids leading with locked links and labels subscription sources, but a “free” outlet may still ask you to register.
- **RSS feeds change, break and get blocked.** `/api/status` reports which feeds are live; the build degrades gracefully rather than failing. The research snapshot in [`research/feeds.md`](research/feeds.md) documents which feeds were validated and which were dead at the time of research.
- **We link, we don't republish.** Headlines, summaries and images belong to their publishers. Every item links back to the original reporting.
- Only the last 72 hours of reporting are considered. Meridian is a live front page, not an archive.

## Credits

Built as a demonstration of a calmer, more transparent way to read the news. No affiliation with any publisher listed, Google News or Ground News.
