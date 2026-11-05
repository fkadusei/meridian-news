# World news RSS/Atom feed research

**Research date / validation snapshot:** 2026-11-05 (America/New_York, 2026-11-05T14:30:13.084Z)  
**Every status code, headline, date and image flag below comes from live checks run on that date only** — nothing was re-validated afterwards.
**Deliverable of:** `task-1` — feed validation for the world-news aggregator.  
**Machine-readable data:** [`research/feeds.json`](./feeds.json) (146 feeds; schema described below).

> All feed checks below were run live on the research date. RSS feeds change and can be blocked at any time — **re-validate before shipping** and do not treat these results as permanent.

## 1. Method

Each candidate URL was fetched server-side with:

```bash
curl -sS --compressed -L -m 15 \
  -A 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36' \
  -H 'Accept: application/rss+xml, application/atom+xml, application/xml, text/xml, */*' \
  -o body.xml -w '%{http_code}|%{content_type}|%{url_effective}|%{size_download}' "$FEED_URL"
```

A candidate was counted as **working** only when: HTTP 200, body actually contains `<rss>` / `<rdf:RDF>` / `<feed>`, and at least one `<item>` / `<entry>` was present. For each working feed the first item was inspected for a headline, a parseable date (`pubDate` / `dc:date` / `published` / `updated` via `new Date()`), and an image signal (`media:content`, `media:thumbnail`, `<enclosure type="image/*">` or `<img>` inside description/content).

**Funnel:** 255 candidate URLs tested → **196** returned a parseable feed with items → **146** selected for the dataset after removing stale/abandoned feeds, duplicates and low-value entries, and after adding 12 left/right outlets in a third pass to give the bias field a real spectrum.

## 2. Summary

| Category | Working feeds |
|---|---|
| World / Top stories | 71 |
| Politics | 14 |
| Business | 9 |
| Technology | 11 |
| Science | 6 |
| Health | 6 |
| Sports | 4 |
| Fashion & Beauty | 8 |
| Culture & Entertainment | 10 |
| Environment & Climate | 7 |
| **Total** | **146** |

| Region | Working feeds |
|---|---|
| Global | 36 |
| Africa | 8 |
| Americas | 55 |
| Asia | 13 |
| Europe | 18 |
| Middle East | 9 |
| Oceania | 7 |

| Paywall status | Feeds |
|---|---|
| Free | 122 |
| Metered | 17 |
| Paywalled | 7 |

| Bias label (illustrative) | Feeds |
|---|---|
| Left | 3 |
| Lean left | 46 |
| Center | 90 |
| Lean right | 5 |
| Right | 2 |

Image availability: **114 / 146** feeds expose a per-item image signal. `pubDate` parses on **145 / 146** feeds (Nikkei Asia is the single exception — its RDF feed has no item-level dates).

## 3. Working feeds by category

`Images` = an image URL is discoverable per item; `pubDate` = first item date parsed successfully in Node. Bias is an approximate editorial label (see §7).

### World / Top stories (71)

| Feed | ID | Region | Paywall | Bias | Images | pubDate | HTTP |
|---|---|---|---|---|---|---|---|
| BBC News (World) | `bbc-world` | Global | Free | Center | yes | yes | 200 |
| BBC News (Top Stories) | `bbc-top` | Global | Free | Center | yes | yes | 200 |
| The Guardian (World) | `guardian-world` | Global | Free | Lean left | yes | yes | 200 |
| Al Jazeera English | `aljazeera-all` | Middle East | Free | Lean left | no | yes | 200 |
| NPR (World) | `npr-world` | Global | Free | Lean left | yes | yes | 200 |
| Deutsche Welle (World) | `dw-world` | Global | Free | Center | no | yes | 200 |
| France 24 English | `france24-en` | Global | Free | Center | yes | yes | 200 |
| Sky News (World) | `sky-world` | Global | Free | Center | yes | yes | 200 |
| Euronews | `euronews` | Europe | Free | Center | no | yes | 200 |
| South China Morning Post | `scmp-world` | Asia | Metered | Lean left | yes | yes | 200 |
| CNA (Channel NewsAsia) | `cna` | Asia | Free | Center | yes | yes | 200 |
| The Japan Times | `japantimes` | Asia | Metered | Center | yes | yes | 200 |
| Nikkei Asia | `nikkei-asia` | Asia | Paywalled | Center | no | no | 200 |
| The Diplomat | `thediplomat` | Asia | Free | Center | yes | yes | 200 |
| Dawn | `dawn` | Asia | Free | Center | yes | yes | 200 |
| Buenos Aires Times | `batimes` | Americas | Free | Center | yes | yes | 200 |
| La Nación | `lanacion` | Americas | Free | Lean right | yes | yes | 200 |
| Folha de S.Paulo | `folha` | Americas | Metered | Center | no | yes | 200 |
| CBC News (World) | `cbc-world` | Americas | Free | Lean left | yes | yes | 200 |
| Los Angeles Times (World & Nation) | `latimes-world` | Americas | Metered | Lean left | yes | yes | 200 |
| The Hindu | `thehindu` | Asia | Free | Center | yes | yes | 200 |
| The Times of India | `toi-top` | Asia | Free | Center | yes | yes | 200 |
| Rappler | `rappler` | Asia | Free | Lean left | yes | yes | 200 |
| Bangkok Post | `bangkokpost` | Asia | Free | Center | no | yes | 200 |
| El País | `elpais` | Europe | Metered | Lean left | yes | yes | 200 |
| Le Monde | `lemonde` | Europe | Metered | Lean left | yes | yes | 200 |
| Der Spiegel | `spiegel` | Europe | Metered | Lean left | yes | yes | 200 |
| Kyiv Post | `kyivpost` | Europe | Free | Center | yes | yes | 200 |
| The Moscow Times | `moscowtimes` | Europe | Free | Center | no | yes | 200 |
| The Independent (UK) | `independent-uk` | Europe | Free | Lean left | yes | yes | 200 |
| The Sydney Morning Herald | `smh` | Oceania | Metered | Center | yes | yes | 200 |
| The Age | `theage` | Oceania | Metered | Center | yes | yes | 200 |
| ABC News (Australia) Just In | `abc-au-top` | Oceania | Free | Center | yes | yes | 200 |
| RNZ (World) | `rnz-world` | Oceania | Free | Center | no | yes | 200 |
| Stuff | `stuff-nz` | Oceania | Free | Center | yes | yes | 200 |
| The New York Times (World) | `nyt-world` | Global | Metered | Lean left | yes | yes | 200 |
| Financial Times (World) | `ft-world` | Global | Paywalled | Center | no | yes | 200 |
| The Economist (International) | `economist-intl` | Global | Paywalled | Center | no | yes | 200 |
| Bloomberg (Markets) | `bloomberg-markets` | Global | Paywalled | Center | no | yes | 200 |
| The Atlantic | `theatlantic` | Americas | Paywalled | Lean left | yes | yes | 200 |
| TIME | `time` | Americas | Metered | Lean left | yes | yes | 200 |
| Axios | `axios-main` | Americas | Free | Center | yes | yes | 200 |
| Haaretz (English) | `haaretz` | Middle East | Paywalled | Lean left | yes | yes | 200 |
| Arab News | `arabnews` | Middle East | Free | Center | yes | yes | 200 |
| The Times of Israel | `timesofisrael` | Middle East | Free | Center | yes | yes | 200 |
| The Jerusalem Post | `jpost` | Middle East | Free | Lean right | no | yes | 200 |
| Middle East Eye | `middleeasteye` | Middle East | Free | Lean left | no | yes | 200 |
| Al-Monitor | `al-monitor` | Middle East | Free | Center | no | yes | 200 |
| Iran International | `iranintl` | Middle East | Free | Center | yes | yes | 200 |
| BBC News Africa | `bbc-world-africa` | Africa | Free | Center | yes | yes | 200 |
| BBC News Asia | `bbc-world-asia` | Asia | Free | Center | yes | yes | 200 |
| BBC News Europe | `bbc-world-europe` | Europe | Free | Center | yes | yes | 200 |
| BBC News Middle East | `bbc-world-mideast` | Middle East | Free | Center | yes | yes | 200 |
| BBC News US & Canada | `bbc-world-uscanada` | Americas | Free | Center | yes | yes | 200 |
| BBC News Latin America | `bbc-world-latam` | Americas | Free | Center | yes | yes | 200 |
| BBC News Australia | `bbc-world-australia` | Oceania | Free | Center | yes | yes | 200 |
| The Guardian (Africa) | `guardian-africa` | Africa | Free | Lean left | yes | yes | 200 |
| The Guardian (Asia) | `guardian-asia` | Asia | Free | Lean left | yes | yes | 200 |
| The Guardian Australia | `guardian-australia` | Oceania | Free | Lean left | yes | yes | 200 |
| France 24 (Africa) | `france24-africa` | Africa | Free | Center | yes | yes | 200 |
| France 24 (Europe) | `france24-europe` | Europe | Free | Center | yes | yes | 200 |
| AllAfrica | `allafrica` | Africa | Free | Center | no | yes | 200 |
| Africanews | `africanews` | Africa | Free | Center | yes | yes | 200 |
| Premium Times | `premiumtimes` | Africa | Free | Center | yes | yes | 200 |
| Punch | `punchng` | Africa | Free | Center | yes | yes | 200 |
| MyJoyOnline | `myjoyonline` | Africa | Free | Center | yes | yes | 200 |
| Fox News (World) | `foxnews-world` | Americas | Free | Right | yes | yes | 200 |
| New York Post | `nypost` | Americas | Free | Lean right | yes | yes | 200 |
| Foreign Policy | `foreignpolicy` | Global | Metered | Center | yes | yes | 200 |
| Foreign Affairs | `foreignaffairs` | Global | Paywalled | Center | no | yes | 200 |
| EUobserver | `euobserver` | Europe | Free | Center | yes | yes | 200 |

### Politics (14)

| Feed | ID | Region | Paywall | Bias | Images | pubDate | HTTP |
|---|---|---|---|---|---|---|---|
| BBC News Politics | `bbc-politics` | Europe | Free | Center | yes | yes | 200 |
| The Guardian (Politics) | `guardian-politics` | Europe | Free | Lean left | yes | yes | 200 |
| Politico (Politics) | `politico-politics` | Americas | Free | Lean left | yes | yes | 200 |
| Politico Europe | `politico-eu` | Europe | Free | Center | yes | yes | 200 |
| The Hill | `thehill` | Americas | Free | Center | yes | yes | 200 |
| NPR (Politics) | `npr-politics` | Americas | Free | Lean left | yes | yes | 200 |
| The New York Times (Politics) | `nytimes-politics` | Americas | Metered | Lean left | yes | yes | 200 |
| National Review | `nationalreview` | Americas | Free | Right | yes | yes | 200 |
| Washington Examiner | `washingtonexaminer` | Americas | Free | Lean right | yes | yes | 200 |
| Reason | `reason` | Americas | Free | Lean right | yes | yes | 200 |
| Mother Jones | `motherjones` | Americas | Free | Left | no | yes | 200 |
| The Nation | `thenation` | Americas | Free | Left | yes | yes | 200 |
| Jacobin | `jacobin` | Americas | Free | Left | yes | yes | 200 |
| Vox | `vox` | Americas | Free | Lean left | yes | yes | 200 |

### Business (9)

| Feed | ID | Region | Paywall | Bias | Images | pubDate | HTTP |
|---|---|---|---|---|---|---|---|
| BBC News Business | `bbc-business` | Global | Free | Center | yes | yes | 200 |
| The Guardian (Business) | `guardian-business` | Global | Free | Lean left | yes | yes | 200 |
| The New York Times (Business) | `nyt-business` | Global | Metered | Lean left | yes | yes | 200 |
| CNBC (Top News) | `cnbc-top` | Global | Free | Center | no | yes | 200 |
| CNBC (World) | `cnbc-world` | Global | Free | Center | no | yes | 200 |
| MarketWatch (Top Stories) | `marketwatch-top` | Americas | Free | Center | yes | yes | 200 |
| Fortune | `fortune` | Americas | Free | Center | yes | yes | 200 |
| Forbes (Business) | `forbes-business` | Americas | Free | Center | yes | yes | 200 |
| Business Insider | `businessinsider` | Americas | Free | Lean left | yes | yes | 200 |

### Technology (11)

| Feed | ID | Region | Paywall | Bias | Images | pubDate | HTTP |
|---|---|---|---|---|---|---|---|
| The Verge | `verge` | Americas | Free | Lean left | yes | yes | 200 |
| TechCrunch | `techcrunch` | Americas | Free | Lean left | no | yes | 200 |
| Ars Technica | `arstechnica` | Americas | Free | Center | yes | yes | 200 |
| WIRED | `wired` | Americas | Metered | Lean left | yes | yes | 200 |
| Engadget | `engadget` | Americas | Free | Center | yes | yes | 200 |
| MIT Technology Review | `mittr` | Global | Metered | Lean left | yes | yes | 200 |
| The Register | `theregister` | Europe | Free | Center | yes | yes | 200 |
| Rest of World | `restofworld` | Global | Free | Center | yes | yes | 200 |
| ZDNET | `zdnet` | Americas | Free | Center | yes | yes | 200 |
| BBC News Technology | `bbc-tech` | Global | Free | Center | yes | yes | 200 |
| The New York Times (Technology) | `nyt-tech` | Americas | Metered | Lean left | yes | yes | 200 |

### Science (6)

| Feed | ID | Region | Paywall | Bias | Images | pubDate | HTTP |
|---|---|---|---|---|---|---|---|
| BBC News Science & Environment | `bbc-science` | Global | Free | Center | yes | yes | 200 |
| The Guardian (Science) | `guardian-science` | Global | Free | Lean left | yes | yes | 200 |
| Nature | `nature` | Global | Free | Center | no | yes | 200 |
| Science (AAAS) | `science-mag` | Global | Free | Center | no | yes | 200 |
| Phys.org | `physorg` | Global | Free | Center | yes | yes | 200 |
| The Conversation | `theconversation` | Global | Free | Center | no | yes | 200 |

### Health (6)

| Feed | ID | Region | Paywall | Bias | Images | pubDate | HTTP |
|---|---|---|---|---|---|---|---|
| BBC News Health | `bbc-health` | Global | Free | Center | yes | yes | 200 |
| The Guardian (Health) | `guardian-health` | Global | Free | Lean left | yes | yes | 200 |
| NPR (Health) | `npr-health` | Americas | Free | Lean left | yes | yes | 200 |
| STAT | `statnews` | Americas | Free | Center | yes | yes | 200 |
| WHO (News) | `who-news` | Global | Free | Center | no | yes | 200 |
| KFF Health News | `kff-health` | Americas | Free | Center | yes | yes | 200 |

### Sports (4)

| Feed | ID | Region | Paywall | Bias | Images | pubDate | HTTP |
|---|---|---|---|---|---|---|---|
| BBC Sport | `bbc-sport` | Global | Free | Center | yes | yes | 200 |
| The Guardian (Sport) | `guardian-sport` | Global | Free | Lean left | yes | yes | 200 |
| Sky Sports | `skysports` | Europe | Free | Center | yes | yes | 200 |
| CBS Sports | `cbssports` | Americas | Free | Center | yes | yes | 200 |

### Fashion & Beauty (8)

| Feed | ID | Region | Paywall | Bias | Images | pubDate | HTTP |
|---|---|---|---|---|---|---|---|
| Vogue | `vogue` | Americas | Free | Lean left | yes | yes | 200 |
| WWD | `wwd` | Americas | Free | Center | no | yes | 200 |
| Fashionista | `fashionista` | Americas | Free | Center | yes | yes | 200 |
| Highsnobiety | `highsnobiety` | Europe | Free | Center | no | yes | 200 |
| Hypebeast | `hypebeast` | Asia | Free | Center | yes | yes | 200 |
| Cosmopolitan | `cosmopolitan` | Americas | Free | Lean left | yes | yes | 200 |
| ELLE | `elle` | Americas | Free | Lean left | yes | yes | 200 |
| GQ | `gq` | Americas | Free | Lean left | yes | yes | 200 |

### Culture & Entertainment (10)

| Feed | ID | Region | Paywall | Bias | Images | pubDate | HTTP |
|---|---|---|---|---|---|---|---|
| BBC News Entertainment & Arts | `bbc-entertainment` | Global | Free | Center | yes | yes | 200 |
| The Guardian (Culture) | `guardian-culture` | Global | Free | Lean left | yes | yes | 200 |
| Variety | `variety` | Americas | Free | Center | yes | yes | 200 |
| The Hollywood Reporter | `thr` | Americas | Free | Center | no | yes | 200 |
| Rolling Stone | `rollingstone` | Americas | Free | Lean left | no | yes | 200 |
| Pitchfork | `pitchfork` | Americas | Free | Lean left | yes | yes | 200 |
| Billboard | `billboard` | Americas | Free | Center | yes | yes | 200 |
| Deadline | `deadline` | Americas | Free | Center | yes | yes | 200 |
| IndieWire | `indiewire` | Americas | Free | Center | no | yes | 200 |
| ARTnews | `artnews` | Americas | Free | Center | yes | yes | 200 |

### Environment & Climate (7)

| Feed | ID | Region | Paywall | Bias | Images | pubDate | HTTP |
|---|---|---|---|---|---|---|---|
| The Guardian (Environment) | `guardian-environment` | Global | Free | Lean left | yes | yes | 200 |
| Inside Climate News | `insideclimate` | Americas | Free | Lean left | no | yes | 200 |
| Carbon Brief | `carbonbrief` | Europe | Free | Center | no | yes | 200 |
| Grist | `grist` | Americas | Free | Lean left | yes | yes | 200 |
| Climate Home News | `climatehomenews` | Europe | Free | Center | yes | yes | 200 |
| Yale Environment 360 | `yalee360` | Americas | Free | Center | no | yes | 200 |
| Mongabay | `mongabay` | Global | Free | Center | yes | yes | 200 |

## 4. Coverage by region

- **Global (36):** BBC News (World), BBC News (Top Stories), The Guardian (World), NPR (World), …
- **Africa (8):** BBC News Africa, The Guardian (Africa), France 24 (Africa), AllAfrica, …
- **Americas (55):** Buenos Aires Times, La Nación, Folha de S.Paulo, CBC News (World), …
- **Asia (13):** South China Morning Post, CNA (Channel NewsAsia), The Japan Times, Nikkei Asia, …
- **Europe (18):** Euronews, El País, Le Monde, Der Spiegel, …
- **Middle East (9):** Al Jazeera English, Haaretz (English), Arab News, The Times of Israel, …
- **Oceania (7):** The Sydney Morning Herald, The Age, ABC News (Australia) Just In, RNZ (World), …

## 5. Failed / dead / blocked feeds

These were tested and are **not** in the dataset. The most notable ones are listed first because they are big names the app may want as paywalled/brand sources.

### 5.1 Notable outages among requested outlets

| Outlet / target | URL | HTTP | Finding |
|---|---|---|---|
| Associated Press (top news) | https://apnews.com/apf-topnews?format=rss | 403 | AP blocks feed clients; no official public RSS remains. |
| Reuters (agency) | https://www.reutersagency.com/feed/ | 404 | Reuters retired public RSS feeds; agency feed requires a commercial licence. |
| The Washington Post (world) | https://feeds.washingtonpost.com/rss/world | 502 | Feed endpoint returning 502 on every attempt; also 502 for politics. |
| USA Today (top stories) | https://rssfeeds.usatoday.com/usatoday-NewsTopStories | 402 | HTTP 402 payment-required / bot wall. |
| ESPN | https://www.espn.com/espn/rss/news | 202 | Returns 202 with empty body (bot wall). Needs a subscription/API route. |
| The Telegraph | https://www.telegraph.co.uk/rss.xml | 402 | Payment-required bot wall. |
| Business of Fashion | https://www.businessoffashion.com/feed/rss | 403 | Forbidden to feed clients. |
| Fashion Network | https://www.fashionnetwork.com/rss/news.xml | 403 | Forbidden to feed clients. |
| Daily Maverick (South Africa) | https://www.dailymaverick.co.za/feed/ | 403 | Forbidden; site blocks non-browser clients. |
| Mail & Guardian (South Africa) | https://mg.co.za/feed/ | 404 | Feed removed. |
| The Nation (Nigeria) | https://thenationonlineng.net/feed/ | 403 | Forbidden. |
| Infobae (Argentina) | https://www.infobae.com/feeds/rss/ | 404 | Feed moved. |
| Gulf News (UAE) | https://gulfnews.com/rss | 404 | Feed moved. |
| The National (UAE) | https://www.thenationalnews.com/rss | 404 | Feed moved. |
| Kyiv Independent | https://kyivindependent.com/feed/ | 404 | Feed path changed. |
| The New Zealand Herald | https://www.nzherald.co.nz/arc/outboundfeeds/rss/ | 404 | No public feed at tested paths. |
| The Australian | https://www.theaustralian.com.au/feed/ | 403 | News Corp bot wall. |
| Scientific American | https://www.scientificamerican.com/feed/ | 404 | Feed path moved. |
| New Scientist | https://www.newscientist.com/feed/home/ | 406 | Bot blocking. |
| Live Science | https://www.livescience.com/feeds/all | 403 | Bot blocking. |
| Space.com | https://www.space.com/feeds/all | 403 | Bot blocking. |
| The Athletic | https://theathletic.com/rss/ | 404 | No public RSS. |
| Bleacher Report | https://bleacherreport.com/articles/feed | 404 | Feed removed. |
| Sports Illustrated | https://www.si.com/rss/si_topstories.rss | 404 | Feed removed. |
| Vulture | https://www.vulture.com/rss.xml | 404 | Feed path changed. |
| The Cut | https://www.thecut.com/rss.xml | 404 | Feed path changed. |
| Entertainment Weekly (ew.com) | https://ew.com/feed/ | 403 | Bot blocking. |
| Marie Claire | https://www.marieclaire.com/rss/all.xml/ | 403 | Bot blocking. |
| Americas Quarterly | https://www.americasquarterly.org/feed/ | 403 | Forbidden. |
| CTV News (Canada) | https://www.ctvnews.ca/rss/ctvnews-ca-top-stories-public-rss-1.822009 | 404 | Feed moved. |
| El Universal (Mexico) | https://www.eluniversal.com.mx/rss.xml | 404 | Feed moved. |
| Axios (world) | https://www.axios.com/feeds/world.rss | 404 | But the main Axios feed works (`axios-main` is in the dataset). |
| Guardian Europe section | https://www.theguardian.com/world/europe/rss | 404 | Section feed retired; Guardian World covers it. |
| CNN (world) | http://rss.cnn.com/rss/edition_world.rss | 200* | HTTP 200 but content frozen — see §5.2. |
| Wall Street Journal feeds | https://feeds.a.dj.com/rss/RSSWorldNews.xml | 200* | HTTP 200 but content frozen — see §5.2. |

### 5.2 Live-looking but stale (HTTP 200, frozen content)

These feeds answer 200 with valid XML and items, but the newest item is weeks/months old. They were excluded from the dataset because a news aggregator would display stale content.

| Feed | URL | HTTP | Newest item | Age |
|---|---|---|---|---|
| cnn-world | http://rss.cnn.com/rss/edition_world.rss | 200 | 2023-04-14 | 1301 days |
| corriere | https://xml2.corriereobjects.it/rss/homepage.xml | 200 | 2024-05-13 | 906 days |
| wsj-business | https://feeds.a.dj.com/rss/WSJcomUSBusiness.xml | 200 | 2025-01-24 | 650 days |
| wsj-world | https://feeds.a.dj.com/rss/RSSWorldNews.xml | 200 | 2025-01-27 | 647 days |
| wsj-tech | https://feeds.a.dj.com/rss/RSSWSJD.xml | 200 | 2025-01-27 | 647 days |
| cbc-top | https://www.cbc.ca/webfeed/rss/rss-topstories | 200 | 2026-05-27 | 162 days |

Note: the WSJ feeds and the legacy CNN feed appear abandoned (roughly 21 months and 3.5 years stale respectively on the research date). CBC’s top-stories feed was ~5 months stale while its world feed was current, and Corriere della Sera’s homepage feed was ~2.5 years stale.

### 5.3 All other tested candidates that did not produce a usable feed

| Candidate id | URL | HTTP | Finding |
|---|---|---|---|
| `hbr` | https://feeds.hbr.org/harvardbusiness | 0 | No response / timeout or TLS error |
| `newsmax` | https://www.newsmax.com/rss/News/1/ | 0 | No response / timeout or TLS error |
| `ghanaweb` | https://www.ghanaweb.com/GhanaHomePage/rss/news.xml | 200 | HTTP 200 but body is not RSS/Atom (no <item>/<entry>) — HTML page or bot wall |
| `nationalpost` | https://nationalpost.com/feed | 200 | HTTP 200 but body is not RSS/Atom (no <item>/<entry>) — HTML page or bot wall |
| `newscomau-world` | https://www.news.com.au/content-feeds/latest-news-world/ | 200 | HTTP 200 but body is not RSS/Atom (no <item>/<entry>) — HTML page or bot wall |
| `nyt-sports` | https://rss.nytimes.com/services/xml/rss/nyt/Sports.xml | 200 | HTTP 200 but body is not RSS/Atom (no <item>/<entry>) — HTML page or bot wall |
| `rudaw` | https://www.rudaw.net/english/rss | 200 | HTTP 200 but body is not RSS/Atom (no <item>/<entry>) — HTML page or bot wall |
| `thestar-ca` | https://www.thestar.com/feeds/news.rss | 200 | HTTP 200 but body is not RSS/Atom (no <item>/<entry>) — HTML page or bot wall |
| `espn` | https://www.espn.com/espn/rss/news | 202 | HTTP 202 but body is not RSS/Atom (no <item>/<entry>) — HTML page or bot wall |
| `telegraph` | https://www.telegraph.co.uk/rss.xml | 402 | HTTP 402 — payment required / bot wall |
| `usatoday-top` | https://rssfeeds.usatoday.com/usatoday-NewsTopStories | 402 | HTTP 402 — payment required / bot wall |
| `usatoday-world` | https://rssfeeds.usatoday.com/UsatodaycomWorld-TopStories | 402 | HTTP 402 — payment required / bot wall |
| `americasquarterly` | https://www.americasquarterly.org/feed/ | 403 | HTTP 403 — forbidden (bot blocking) |
| `ap-top` | https://apnews.com/apf-topnews?format=rss | 403 | HTTP 403 — forbidden (bot blocking) |
| `bof` | https://www.businessoffashion.com/feed/rss | 403 | HTTP 403 — forbidden (bot blocking) |
| `byrdie` | https://www.byrdie.com/rss | 403 | HTTP 403 — forbidden (bot blocking) |
| `dailymaverick` | https://www.dailymaverick.co.za/feed/ | 403 | HTTP 403 — forbidden (bot blocking) |
| `ew` | https://ew.com/feed/ | 403 | HTTP 403 — forbidden (bot blocking) |
| `fashionnetwork` | https://www.fashionnetwork.com/rss/news.xml | 403 | HTTP 403 — forbidden (bot blocking) |
| `jordantimes` | https://jordantimes.com/feed | 403 | HTTP 403 — forbidden (bot blocking) |
| `livescience` | https://www.livescience.com/feeds/all | 403 | HTTP 403 — forbidden (bot blocking) |
| `marieclaire` | https://www.marieclaire.com/rss/all.xml/ | 403 | HTTP 403 — forbidden (bot blocking) |
| `moroccoworldnews` | https://www.moroccoworldnews.com/feed | 403 | HTTP 403 — forbidden (bot blocking) |
| `nation-africa` | https://nation.africa/kenya/rss | 403 | HTTP 403 — forbidden (bot blocking) |
| `nationalinterest` | https://nationalinterest.org/feed | 403 | HTTP 403 — forbidden (bot blocking) |
| `space-com` | https://www.space.com/feeds/all | 403 | HTTP 403 — forbidden (bot blocking) |
| `sudantribune` | https://www.sudantribune.com/spip.php?page=backend | 403 | HTTP 403 — forbidden (bot blocking) |
| `theaustralian` | https://www.theaustralian.com.au/feed/ | 403 | HTTP 403 — forbidden (bot blocking) |
| `theeastafrican` | https://www.theeastafrican.co.ke/feed | 403 | HTTP 403 — forbidden (bot blocking) |
| `thenationng` | https://thenationonlineng.net/feed/ | 403 | HTTP 403 — forbidden (bot blocking) |
| `abc-au-world` | https://www.abc.net.au/news/feed/52278/rss.xml | 404 | HTTP 404 — feed removed or moved |
| `axios-world` | https://www.axios.com/feeds/world.rss | 404 | HTTP 404 — feed removed or moved |
| `bleacherreport` | https://bleacherreport.com/articles/feed | 404 | HTTP 404 — feed removed or moved |
| `ctvnews` | https://www.ctvnews.ca/rss/ctvnews-ca-top-stories-public-rss-1.822009 | 404 | HTTP 404 — feed removed or moved |
| `eluniversal-mx` | https://www.eluniversal.com.mx/rss.xml | 404 | HTTP 404 — feed removed or moved |
| `guardian-europe` | https://www.theguardian.com/world/europe/rss | 404 | HTTP 404 — feed removed or moved |
| `gulfnews` | https://gulfnews.com/rss | 404 | HTTP 404 — feed removed or moved |
| `infobae` | https://www.infobae.com/feeds/rss/ | 404 | HTTP 404 — feed removed or moved |
| `kyivindependent` | https://kyivindependent.com/feed/ | 404 | HTTP 404 — feed removed or moved |
| `mg-za` | https://mg.co.za/feed/ | 404 | HTTP 404 — feed removed or moved |
| `national-uae` | https://www.thenationalnews.com/rss | 404 | HTTP 404 — feed removed or moved |
| `nine-au` | https://www.9news.com.au/rss | 404 | HTTP 404 — feed removed or moved |
| `nylon` | https://www.nylon.com/feed | 404 | HTTP 404 — feed removed or moved |
| `nzherald` | https://www.nzherald.co.nz/arc/outboundfeeds/rss/?outputType=xml | 404 | HTTP 404 — feed removed or moved |
| `nzherald-alt` | https://www.nzherald.co.nz/arc/outboundfeeds/rss/ | 404 | HTTP 404 — feed removed or moved |
| `reuters-agency` | https://www.reutersagency.com/feed/?best-topics=top-news&post_type=best | 404 | HTTP 404 — feed removed or moved |
| `scientificamerican` | https://www.scientificamerican.com/feed/ | 404 | HTTP 404 — feed removed or moved |
| `si-top` | https://www.si.com/rss/si_topstories.rss | 404 | HTTP 404 — feed removed or moved |
| `spectator` | https://www.spectator.co.uk/feed | 404 | HTTP 404 — feed removed or moved |
| `standardmedia` | https://www.standardmedia.co.ke/rss/news | 404 | HTTP 404 — feed removed or moved |
| `theathletic` | https://theathletic.com/rss/ | 404 | HTTP 404 — feed removed or moved |
| `thecut` | https://www.thecut.com/rss.xml | 404 | HTTP 404 — feed removed or moved |
| `vulture` | https://www.vulture.com/rss.xml | 404 | HTTP 404 — feed removed or moved |
| `newscientist` | https://www.newscientist.com/feed/home/ | 406 | HTTP 406 — bot blocking (not acceptable) |
| `newsweek` | https://www.newsweek.com/rss | 406 | HTTP 406 — bot blocking (not acceptable) |
| `venturebeat` | https://venturebeat.com/feed/ | 429 | HTTP 429 — rate limited |
| `pressreader-wapo` | https://feeds.washingtonpost.com/rss/national | 502 | HTTP 502 — upstream error |
| `washingtonpost-politics` | https://feeds.washingtonpost.com/rss/politics | 502 | HTTP 502 — upstream error |
| `wp-world` | https://feeds.washingtonpost.com/rss/world | 502 | HTTP 502 — upstream error |

## 6. Recommended feeds to add for underrepresented categories

Current gaps are **sports** (4 feeds), **health** (6), **science** (6) and **environment/climate** (7). These five are the highest-value additions to validate next — they are *not* in `feeds.json` yet and were not part of the 255-feed pass (except where noted).

1. **MedicalXpress (health)** — `https://medicalxpress.com/rss-feed/` — medical/health research wire, fills the health gap between STAT and WHO. Validate before adding.
2. **UNEP News (environment/climate)** — `https://www.unep.org/news-and-stories/rss` — UN Environment Programme institutional feed; complements Guardian/InsideClimate with official climate-policy output. Validate before adding.
3. **ScienceDaily (science)** — `https://www.sciencedaily.com/rss/all.xml` — high-volume science feed; offsets the 404/406/403 failures of Scientific American, New Scientist and Live Science.
4. **Yahoo Sports (sports)** — `https://sports.yahoo.com/rss/` — replaces the bot-blocked ESPN feed; ESPN’s own `/espn/rss/news` returns HTTP 202 and The Athletic has no public RSS. Validate before adding.
5. **Reuters via Google News RSS (world/politics)** — e.g. `https://news.google.com/rss/search?q=source:Reuters&hl=en-US&gl=US&ceid=US:en` — Reuters killed public RSS (404) and AP blocks feed clients (403). A Google News query feed is a viable fallback, but check Google’s terms of use and attribution requirements.

## 7. Paywall, bias and data-quality notes

- **Paywall:** `free` = articles generally open; `metered` = some free reads then a soft paywall; `paywalled` = hard paywall (RSS headlines are still usually free). This is the outlet’s typical model on the research date, not a per-article guarantee.
- **Bias:** labels are approximate and illustrative — **not an authoritative rating**. `biasNote` in `feeds.json` records the basis where one exists (AllSides Media Bias Ratings 2024, Ground News, or Ad Fontes). Outlets without a recognised rating are marked “no AllSides rating” and given a centre default; treat those as low-confidence. Distribution: Left 3, Lean left 46, Center 90, Lean right 5, Right 2.
- **Images:** `images: true` means an image URL appears per item (`media:content`/`media:thumbnail`/`enclosure`/`<img>` in description). Some outlets only expose a channel logo, which is not counted. Feeds with `false` need a fallback thumbnail.
- **Dates:** `pubDate: true` means the first item’s date parsed with JavaScript `Date`. Nikkei Asia is RSS 1.0 with no item-level date; the app should fall back to fetch time for that feed.
- **CORS:** the app must fetch feeds server-side. Spot-checking six major feeds: only `rss.nytimes.com` returned `Access-Control-Allow-Origin: *`; NPR restricted CORS to `apps.npr.org`; BBC, Guardian, Al Jazeera and France 24 returned no ACAO header. Browser-direct fetch will fail for most of these feeds, so proxy through the server and cache responses.
- **Gzip:** at least Middle East Eye and The Independent return gzip even when not requested; fetch with `--compressed` (curl) or automatic decompression.
- **Freshness check:** any feed whose newest item was >30 days old was treated as stale and excluded from the 146 (see §5.2); of the 196 parseable feeds, 6 were stale and 44 more valid-but-overlapping/low-value feeds were intentionally left out to keep the shipped list curated.

## 8. feeds.json schema

```json
{
  "generatedAt": "ISO-8601 timestamp",
  "schema": "see feeds.md",
  "feeds": [
    {
      "id": "bbc-world",
      "name": "BBC News (World)",
      "feedUrl": "https://feeds.bbci.co.uk/news/world/rss.xml",
      "siteUrl": "https://www.bbc.com/news/world",
      "category": "world | politics | business | technology | science | health | sports | fashion-beauty | culture-entertainment | environment-climate",
      "region": "global | africa | americas | asia | europe | middle-east | oceania",
      "paywall": "free | metered | paywalled",
      "bias": "left | lean-left | center | lean-right | right",
      "biasNote": "basis for the bias label (AllSides / Ground News / Ad Fontes, or why unrated)",
      "images": true,
      "pubDate": true,
      "status": 200,
      "contentType": "application/rss+xml; charset=utf-8",
      "sampleHeadline": "headline observed during validation",
      "notes": "caveats (paywall detail, missing dates/images, item count, …)"
    }
  ]
}
```

---

_Generated from a live curl validation run on 2026-11-05T14:30:13.084Z. 196/255 candidates parsed; 146 curated feeds shipped. Re-validate before release; this file is a snapshot, not a guarantee._
