import { useState } from 'react';
import { ArrowUpRight, Globe2, RefreshCw } from 'lucide-react';
import { CATEGORY_META, CATEGORY_ORDER } from '../lib.js';
import { MeridianMark } from './Bits.jsx';
import { refreshApp } from '../pwa.js';

export default function Footer({ payload, onCategory, onAbout, onHome, onBrief, onCoverage, onFollowing, now }) {
  const stats = payload?.stats;
  const year = now ? new Date(now).getFullYear() : new Date().getFullYear();
  const [refreshing, setRefreshing] = useState(false);

  const forceRefresh = async () => {
    setRefreshing(true);
    await refreshApp();
  };
  return (
    <footer className="site-footer">
      <div className="shell footer-top">
        <div className="footer-brand">
          <button type="button" className="brand footer-brand-button" onClick={onHome} aria-label="Meridian home">
            <MeridianMark size={40} />
            <span className="brand-copy">
              <span className="brand-name">Meridian</span>
              <span className="brand-tagline">World news, without the walls.</span>
            </span>
          </button>
          <p>
            A quieter way to read the world: one story, every angle, always a free way in.
            Independent, reader-first, and refreshed around the clock.
          </p>
          <span className="footer-status">
            <span className="live-dot" />
            {stats ? `${stats.feedsOk} of ${stats.feedsTotal} feeds live` : 'Connecting to the wire'}
          </span>
        </div>

        <div className="footer-col">
          <h3>Sections</h3>
          <ul>
            {CATEGORY_ORDER.slice(0, 12).map((category) => (
              <li key={category}>
                <button type="button" onClick={() => onCategory(category)}>{CATEGORY_META[category].label}</button>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h3>More desks</h3>
          <ul>
            {CATEGORY_ORDER.slice(12).map((category) => (
              <li key={category}>
                <button type="button" onClick={() => onCategory(category)}>{CATEGORY_META[category].label}</button>
              </li>
            ))}
            <li><button type="button" onClick={onBrief}>The Brief</button></li>
            <li><button type="button" onClick={onCoverage}>Coverage report</button></li>
            <li><button type="button" onClick={onFollowing}>Following</button></li>
            <li><button type="button" onClick={onAbout}>About &amp; method</button></li>
            <li><button type="button" data-install>Get the app</button></li>
          </ul>
        </div>

        <div className="footer-col footer-stats">
          <h3>The edition</h3>
          <p><strong>{stats?.articles || '—'}</strong> articles scanned</p>
          <p><strong>{stats?.stories || '—'}</strong> clustered stories</p>
          <p><strong>{stats?.freeShare || '—'}%</strong> links paywall-free</p>
          <a className="text-link" href="/api/status" target="_blank" rel="noreferrer">
            Live source health <ArrowUpRight size={13} />
          </a>
          <button type="button" className="footer-refresh" onClick={forceRefresh} disabled={refreshing} title="Clear the cached app shell and reload">
            <RefreshCw size={12} className={refreshing ? 'spin' : ''} /> {refreshing ? 'Refreshing…' : 'Refresh app'}
          </button>
        </div>
      </div>

      <div className="shell footer-bottom">
        <span>© {year} Meridian. Headlines &amp; images belong to their publishers.</span>
        <span className="footer-disclaimer">
          <Globe2 size={12} /> Covering {stats?.sources || 0} outlets · refreshed every {Math.round((stats?.refreshMs || 180000) / 60000)} minutes
        </span>
      </div>
    </footer>
  );
}
