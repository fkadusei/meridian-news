import { useEffect, useRef } from 'react';
import { Bookmark, Info, Moon, RefreshCw, Search, Sun, Unlock, X } from 'lucide-react';
import { CATEGORY_META, CATEGORY_ORDER, clockFor, longDate, timeAgo } from '../lib.js';
import InstallApp from './InstallApp.jsx';
import { LiveStatus, MeridianMark } from './Bits.jsx';

export default function Masthead({
  payload,
  live,
  now,
  activeView,
  online,
  onCategory,
  onHome,
  onSaved,
  onAbout,
  onBrief,
  onRefresh,
  refreshing = false,
  query,
  setQuery,
  searchOpen,
  setSearchOpen,
  savedCount,
  theme,
  toggleTheme,
}) {
  const inputRef = useRef(null);
  const generatedAt = payload?.generatedAt;

  useEffect(() => {
    const handler = (event) => {
      const target = event.target;
      const typing = target && ['INPUT', 'TEXTAREA'].includes(target.tagName);
      if ((event.key === 'k' && (event.metaKey || event.ctrlKey)) || (event.key === '/' && !typing)) {
        event.preventDefault();
        setSearchOpen(true);
        setTimeout(() => inputRef.current?.focus(), 30);
      }
      if (event.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 60);
  }, [searchOpen]);

  return (
    <header className="site-head">
      <div className="topbar">
        <div className="shell topbar-inner">
          <span className="topbar-date">{longDate(now)}</span>
          <LiveStatus state={!online ? 'offline' : live} updatedLabel={generatedAt ? timeAgo(generatedAt, now) : null} />
          <div className="topbar-clocks" aria-hidden="true">
            <span><strong>New York</strong> {clockFor('America/New_York')}</span>
            <span><strong>London</strong> {clockFor('Europe/London')}</span>
            <span><strong>Tokyo</strong> {clockFor('Asia/Tokyo')}</span>
          </div>
          <div className="topbar-actions">
            <button type="button" className="topbar-link topbar-front" onClick={onHome}>
              Front page
            </button>
            <button type="button" className="topbar-link topbar-brief" onClick={onBrief}>The Brief</button>
            <button type="button" className="topbar-link topbar-about" onClick={onAbout} aria-label="About and method">
              <Info size={13} /> <span>About &amp; method</span>
            </button>
            <button
              type="button"
              className="topbar-refresh"
              onClick={onRefresh}
              disabled={refreshing}
              aria-label="Refresh the edition"
              title="Refresh the edition"
            >
              <RefreshCw size={13} className={refreshing ? 'spin' : ''} />
            </button>
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
        </div>
      </div>

      <div className="shell masthead">
        <button type="button" className="brand" onClick={onHome} aria-label="Meridian — home">
          <MeridianMark size={44} />
          <span className="brand-copy">
            <span className="brand-name">Meridian</span>
            <span className="brand-tagline">World news, without the walls.</span>
          </span>
        </button>

        <div className={`masthead-tools ${searchOpen ? 'search-is-open' : ''}`}>
          <div className="searchbox">
            <Search size={16} className="search-icon" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                if (event.target.value) setSearchOpen(true);
              }}
              placeholder="Search stories, outlets, places…"
              aria-label="Search stories"
            />
            {query ? (
              <button
                type="button"
                className="search-clear"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            ) : (
              <kbd className="search-kbd" aria-hidden="true">⌘K</kbd>
            )}
          </div>
          <InstallApp />
          <button
            type="button"
            className={`icon-button saved-button ${activeView === 'saved' ? 'is-active' : ''}`}
            onClick={onSaved}
            aria-label={`Saved stories${savedCount ? ` (${savedCount})` : ''}`}
            title="Saved stories"
          >
            <Bookmark size={18} />
            {savedCount > 0 && <span className="icon-badge">{savedCount}</span>}
          </button>
          <button
            type="button"
            className={`icon-button search-toggle ${searchOpen ? 'is-active' : ''}`}
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label={searchOpen ? 'Close search' : 'Open search'}
            aria-expanded={searchOpen}
          >
            {searchOpen ? <X size={18} /> : <Search size={18} />}
          </button>
        </div>
      </div>

      <nav className="catnav" aria-label="News sections">
        <div className="shell catnav-inner">
          <button
            type="button"
            className={`nav-item ${activeView === 'top' ? 'is-active' : ''}`}
            onClick={onHome}
            aria-current={activeView === 'top' ? 'page' : undefined}
          >
            Top stories
          </button>
          {CATEGORY_ORDER.map((category) => (
            <button
              key={category}
              type="button"
              className={`nav-item ${activeView === category ? 'is-active' : ''}`}
              onClick={() => onCategory(category)}
              aria-current={activeView === category ? 'page' : undefined}
            >
              {CATEGORY_META[category].label}
              </button>
          ))}
          <span className="nav-spacer" />
          <span className="nav-promise" title="Every story includes at least one paywall-free source">
            <Unlock size={12} /> No paywalls
          </span>
        </div>
      </nav>
    </header>
  );
}
