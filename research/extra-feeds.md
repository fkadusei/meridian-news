# Extra feeds — political balance pass

**Validated:** 2026-11-05 (browser User-Agent, 20s timeout, redirects, gzip; HTTP 200 + parseable RSS/Atom with items).
**Deliverable:** [`extra-feeds.json`](./extra-feeds.json). This complements [`feeds.json`](./feeds.json), which contains the broad 146-feed world catalogue.

## Added to `server/config.js`

| Outlet | Bias | Paywall | Region | Feed |
| --- | --- | --- | --- | --- |
| The Washington Times | Lean right | Free | US | `https://www.washingtontimes.com/rss/headlines/news/` |
| Washington Free Beacon | Right | Free | US | `https://freebeacon.com/feed/` |
| The Federalist | Right | Free | US | `https://thefederalist.com/feed/` |
| The Daily Caller | Right | Free | US | `https://dailycaller.com/feed/` |
| The American Conservative | Lean right | Free | US | `https://www.theamericanconservative.com/feed/` |
| The Dispatch | Lean right | Metered | US | `https://thedispatch.com/feed/` |
| Commentary | Right | Metered | US | `https://www.commentary.org/feed/` |
| First Things | Lean right | Free | US | `https://www.firstthings.com/rss` |
| The Spectator (US) | Lean right | Free | UK | `https://spectator.org/feed/` |

These feeds feed the **politics** desk and improve the right side of the coverage meter. Meridian still keeps subscriptions labelled and never leads with a paywalled link.

## Tested but not added

| Candidate | Result |
| --- | --- |
| Breitbart | Valid feed; omitted deliberately — outrage-first editorial mix |
| The Daily Wire | Valid feed; omitted deliberately |
| The Blaze | Valid feed; omitted deliberately |
| The Gateway Pundit | Valid feed; omitted deliberately |
| Newsmax | Timed out |
| RealClearPolitics | HTTP 403 |
| Slate | HTTP 404 (feed retired) |
| City Journal | HTTP 404 |

## Limitations

- Bias ratings are approximate outlet-level characterisations adapted from publicly documented ratings. They are illustrative and not authoritative.
- RSS feeds can change or block automated access. Re-validate before relying on this list.
- Balance is not just a count: adding right-leaning opinion titles changes the tone of the politics desk. The source mix should be reviewed periodically, not just expanded.
