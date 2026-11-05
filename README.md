# Meridian

**World news, without the walls.**

Meridian is a self-hosted, paywall-aware world news reader in the spirit of Google News and Ground News. It is live at **[meridian210.com](https://meridian210.com)**. It continuously gathers headlines from 200+ newsrooms across every continent, clusters reports of the same event, shows the political spectrum of that coverage, and always surfaces a route that doesn't end at a paywall.

![Meridian live at meridian210.com](docs/screenshots/live.png)

## What it does

- **One story, many newsrooms.** Headlines are normalised and clustered by meaning-bearing words, so 13 reports of the same event become one card with 13 sources instead of 13 duplicates.
- **Paywall-free by default.** Every story in the edition has at least one free outlet. Free links are listed first; subscription outlets are still shown, honestly labelled, for context. Paywalled-only stories are left out.
- **Coverage spectrum.** A compact meter shows how many distinct outlets on the left, centre and right are covering a story. Ratings are illustrative, outlet-level estimates — not a truth score.
- **Shareable story pages.** Every story has a real URL at `/story/:id` with an editorial dossier: side-by-side left/centre/right coverage, a reporting timeline, paywall-free reading routes and follow controls. Story pages carry canonical metadata, Open Graph images, JSON-LD and a dynamic story sitemap.
- **Coverage gaps & the Coverage Report.** Meridian flags stories where one side of the spectrum is absent or thin, then aggregates those gaps into a coverage report with edition-wide spectrum stats.
- **Follow, Brief and return visits.** Follow desks, regions and outlets to build a personal feed. A six-story Daily Brief gives the short version. A “since your last visit” strip catches you up when you return.
- **Regions, desks and search facets.** Browse every region at `/region/:id`, move between the 13 desks, and filter full-edition search by desk and region.
- **All 13 desks.** World, politics, business, markets, real estate, technology, science, health, sports, entertainment, culture, fashion and environment — with regional feeds from Africa, the Americas, Asia, Europe, the Middle East and Oceania.
- **Live, automatically.** The server refreshes the wire every few minutes and keeps open browsers current — server-sent events locally, a 60-second poll on Cloudflare. The UI also polls as a safety net, and marks the page offline when the network disappears.
- **Top-headlines ticker.** A slow, hover-pausable crawl of the most-covered stories. It stops on hover/focus, has an explicit pause control, clicks through to the coverage dossier, and becomes a static horizontal scroll on mobile or when reduced motion is requested.
- **Installable app.** Add Meridian to your home screen from the phone-download icon in the masthead. A web app manifest, service worker and home-screen icons make it open standalone; the app shell and last edition stay available offline. iPhone/iPad users get add-to-home-screen instructions.
- **Trust and corrections.** A permanent About/Methodology/Sources page, an explanation of the spectrum, and a report form for broken links, wrong sources or labels. Reports are stored for review by the desk.
- **Built to read.** Self-hosted editorial type, saved stories in `localStorage`, dark mode, keyboard shortcuts (`⌘K` / `/` for search, `Esc` closes), focus-managed dialogs and a responsive mobile layout.

| Story page | The Daily Brief |
| --- | --- |
| ![Story page](docs/screenshots/story.png) | ![Daily Brief](docs/screenshots/brief.png) |

| Coverage Report | Full-edition search |
| --- | --- |
| ![Coverage Report](docs/screenshots/coverage.png) | ![Search](docs/screenshots/search.png) |

| Mobile | Dark mode |
| --- | --- |
| ![Mobile](docs/screenshots/mobile.png) | ![Dark mode](docs/screenshots/dark.png) |

### Routes

| Route | View |
| --- | --- |
| `/` | The front page: top stories, ticker, latest, most covered, gaps, all desks |
| `/story/:id` | Full story dossier with spectrum, side-by-side coverage and timeline |
| `/section/:id` | A desk: world, politics, business, markets, real estate, technology, science, health, sports, entertainment, culture, fashion, environment |
| `/region/:id` | Africa, Americas, Asia, Europe, Middle East, Oceania |
| `/brief` | Today’s six-story brief |
| `/coverage` | Coverage report and blindspots |
| `/saved` / `/following` | Saved stories and your followed desks/regions/outlets |
| `/about` | Method, sources, spectrum note and corrections |

## Install as an app

Meridian is a fully installable PWA. Use the **phone-with-download icon** in the masthead to install it, or follow the browser’s install prompt. On iPhone/iPad, the icon opens Add to Home Screen instructions because Safari does not expose a programmatic install prompt.

Once installed, it opens standalone with the Meridian icon, keeps saved stories on the device, and caches the app shell plus the latest edition so the front page still opens offline.

The app checks for a new worker when it comes to the foreground, when the connection returns and every five minutes. The top bar also has a one-tap edition refresh, and **Front page** is always one tap away from every view. On resume, the edition refreshes automatically rather than waiting for the next poll. When a new worker takes control it reloads once automatically, so phones do not need a hard refresh. A **Refresh app** control in the footer clears the cached shell and reloads as a fallback for any device still holding an older version.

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

The API starts fetching immediately. The first edition takes 20–50 seconds to assemble; the UI shows a boot screen until it is ready. Later refreshes happen every few minutes in the background.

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
| `GET /api/news` | The current edition: top stories, latest wire, most covered, all 13 sections, coverage insights, stats |
| `GET /api/story/:id` | Full coverage dossier for one story (used by shareable pages) |
| `GET /api/search?q=climate` | Search the whole edition (up to 40 strongest matches) |
| `GET /api/status` | Per-feed health, timings, last error, edition stats |
| `GET /api/health` | Lightweight liveness + cache age |
| `GET /api/capabilities` | Advertises `sse` (local Express) or `poll` (Cloudflare Worker) |
| `GET /api/stream` | Local Express SSE stream; Cloudflare serves a 204 and the client polls instead |
| `POST /api/report` | Reader reports for broken links, wrong sources, bias labels or other corrections |
| `POST /api/refresh` | Local: rate-limited manual refresh. Cloudflare: requires the `x-refresh-token` secret |
| `GET /sitemap.xml` | Dynamic sitemap: desk/region pages plus every story in the current index |
| `/story/:id` (HTML) | Worker-rendered social/SEO metadata for story links; the app hydrates on top |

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
worker/          Cloudflare Worker: cron refresh, KV snapshot, story SSR, sitemap, API, assets
wrangler.jsonc   Cloudflare Workers / KV / cron / custom-domain configuration
scripts/         Snapshot, seeding and workspace-local Wrangler utilities
src/             React + Vite front end
  components/    Masthead, ticker, hero, cards, install, follow, report, footer
  views/         Home sections, story, brief, coverage, region, trust and library views
  router.js      History API routes for shareable pages
  lib.js         Formatting, spectrum and search helpers
  styles.css     The editorial design system
.github/         CI, manual deploy and uptime workflows
public/          manifest, icons, self-hosted fonts, install screenshots, robots/sitemap/social card
research/        Feed validation snapshots from 2026-11-05
```

## Deploy to Cloudflare

The production deployment is a single Worker at **[meridian210.com](https://meridian210.com)** (and **www**, which redirects to the apex) with Workers Assets, a KV snapshot, and a cron trigger every five minutes. The Express server is only used for local development. The Worker is also reachable at `meridian-news.fkadusei.workers.dev` as a preview.

**Requires Cloudflare Workers Paid.** Aggregating 205 feeds plus image enrichment needs more than the free plan's 50 subrequests and 10 ms CPU per invocation.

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
- Cron `*/5 * * * *` runs `aggregateNews()` and writes `edition:v1`, `search:v1`, `story-meta:v1` and `status:v1` to KV. Edge Cache API serves the payload for 60 seconds, so KV reads stay low.
- Cloudflare's runtime serves the API through **polling** (the app checks `/api/capabilities` and polls every 60 seconds). Local Express advertises and uses **SSE** instead.
- The Worker exposes a protected `POST /api/refresh` with `x-refresh-token` for manual seeding; `pnpm cf:seed` uses `.dev.vars` or `REFRESH_TOKEN`.
- Runtime secrets and local Wrangler credentials are git-ignored. The workspace-local Wrangler session in `.wrangler-home/` is what allows future deploys from this directory.
- PWA support is served from the same Worker: `/manifest.webmanifest`, `/sw.js`, icons and install screenshots are static assets. HTTPS is required for installation; Cloudflare provides it. The manifest includes shortcuts to **The Brief**, **Coverage Report** and **Markets**.

## Automation & operations

Three GitHub Actions workflows live in `.github/workflows/`:

| Workflow | Trigger | What it does |
| --- | --- | --- |
| `ci.yml` | push / PR | Frozen pnpm install, syntax checks, Vite build and a secret-free `wrangler deploy --dry-run` |
| `deploy.yml` | manual | Builds and deploys to Cloudflare; currently manual until the two repository secrets exist |
| `uptime.yml` | every 15 min | Probes `/api/health` and `/api/news`; fails visibly and writes a step summary |

To enable GitHub-driven deploys, add repository secrets **`CLOUDFLARE_API_TOKEN`** and **`CLOUDFLARE_ACCOUNT_ID`** (Settings → Secrets and variables → Actions), then uncomment the `push` block in `deploy.yml`. The token needs Workers Scripts:Edit, Workers KV Storage:Edit, Workers Routes:Edit, Account Settings:Read and Zone:Read. Local workspace deploys remain available with `pnpm cf:deploy`.

Cloudflare Web Analytics can be enabled for the zone from the Cloudflare dashboard; the GitHub uptime workflow is independent and available now.

**Product items that need external accounts and are intentionally left out of this repo:** true background Web Push (VAPID keys + subscription storage), account-synced saved stories (email/auth provider) and paid memberships (payment provider). The current saved/following model is local-first and private by default.

## Data notes & limitations

- **Bias labels are approximate and illustrative.** They are adapted from publicly documented outlet-level ratings such as AllSides and Ad Fontes and are not authoritative. They do not describe individual journalists. Ground News and Google News are unaffiliated references, not partners.
- **Paywall status is approximate.** Outlets change their meters. Meridian avoids leading with locked links and labels subscription sources, but a “free” outlet may still ask you to register.
- **Source balance is a moving target.** The source directory now includes a broader right/lean-right bench alongside centre, left and international outlets; labels remain approximate and coverage will always be uneven.
- **RSS feeds change, break and get blocked.** `/api/status` reports which feeds are live; the build degrades gracefully rather than failing. The research snapshot in [`research/feeds.md`](research/feeds.md) documents which feeds were validated and which were dead at the time of research.
- **We link, we don't republish.** Headlines, summaries and images belong to their publishers. Every item links back to the original reporting.
- Only the last 72 hours of reporting are considered. Meridian is a live front page, not an archive.

## Credits

Built as a demonstration of a calmer, more transparent way to read the news.
