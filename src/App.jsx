import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Radio, WifiOff } from 'lucide-react';
import {
  allStories, CATEGORY_META, searchStories,
} from './lib.js';
import { BootScreen } from './components/Loading.jsx';
import Masthead from './components/Masthead.jsx';
import StoryDrawer from './components/StoryDrawer.jsx';
import InfoModal from './components/InfoModal.jsx';
import HeadlineTicker from './components/HeadlineTicker.jsx';
import Footer from './components/Footer.jsx';
import Home from './components/Home.jsx';
import CategoryView from './views/CategoryView.jsx';
import { SavedView, SearchView } from './views/LibraryViews.jsx';

const SAVED_KEY = 'meridian:saved:v1';
const THEME_KEY = 'meridian:theme';

function readSaved() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function snapshotStory(story) {
  return { ...story, articles: (story.articles || []).slice(0, 10) };
}

export default function App() {
  const [payload, setPayload] = useState(null);
  const [bootError, setBootError] = useState(null);
  const [activeView, setActiveView] = useState('top');
  const [activeStory, setActiveStory] = useState(null);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [live, setLive] = useState('connecting');
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  const [now, setNow] = useState(Date.now());
  const [toast, setToast] = useState(null);
  const [savedStories, setSavedStories] = useState(readSaved);
  const [searchResults, setSearchResults] = useState([]);
  const [searchTotal, setSearchTotal] = useState(0);
  const [searchLoading, setSearchLoading] = useState(false);
  const [theme, setTheme] = useState(() => {
    try {
      const stored = localStorage.getItem(THEME_KEY);
      if (stored === 'light' || stored === 'dark') return stored;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const payloadRef = useRef(null);
  const savingRef = useRef(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* private mode */
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(savedStories));
    } catch {
      /* quota */
    }
  }, [savedStories]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 5_500);
    return () => clearTimeout(timer);
  }, [toast]);

  const applyPayload = useCallback((data, announce = true) => {
    const previous = payloadRef.current;
    if (previous && announce && data.generatedAt !== previous.generatedAt) {
      const previousIds = new Set(allStories(previous).map((story) => story.id));
      const fresh = data.latest.filter((story) => !previousIds.has(story.id)).length;
      setToast(fresh > 0
        ? `${fresh} new ${fresh === 1 ? 'story' : 'stories'} just landed`
        : 'The edition is up to date');
    }
    payloadRef.current = data;
    setPayload(data);
    setBootError(null);
  }, []);

  const pullLatest = useCallback(async (announce = true) => {
    if (savingRef.current) return;
    savingRef.current = true;
    try {
      const response = await fetch('/api/news', { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      applyPayload(data, announce);
      setLive('live');
    } catch {
      setLive('polling');
    } finally {
      savingRef.current = false;
    }
  }, [applyPayload]);

  // Cold start: the server may still be assembling its first edition.
  useEffect(() => {
    let cancelled = false;
    let attempt = 0;
    const boot = async () => {
      while (!cancelled && attempt < 70) {
        attempt += 1;
        try {
          const response = await fetch('/api/news', { cache: 'no-store' });
          if (response.ok) {
            const data = await response.json();
            if (!cancelled) {
              applyPayload(data, false);
              setLive('live');
            }
            return;
          }
        } catch {
          /* keep waiting */
        }
        await new Promise((resolve) => setTimeout(resolve, 2200));
      }
      if (!cancelled) {
        setBootError('Could not reach the newsroom. Check that the API server is running, then try again.');
      }
    };
    boot();
    return () => { cancelled = true; };
  }, [applyPayload]);

  // Live updates: SSE when available, polling as a safety net.
  const hasPayload = Boolean(payload);

  useEffect(() => {
    if (!hasPayload) return undefined;
    let source;
    let reconnectTimer;
    let stopped = false;

    const startSse = () => {
      if (stopped) return;
      try {
        source = new EventSource('/api/stream');
      } catch {
        setLive('live');
        return;
      }
      source.addEventListener('hello', () => setLive('live'));
      source.addEventListener('update', () => {
        setLive('live');
        pullLatest(true);
      });
      source.addEventListener('error', () => {
        source?.close();
        if (stopped) return;
        // The edition still refreshes on the 60s poll; try SSE again later.
        setLive('live');
        reconnectTimer = setTimeout(startSse, 60_000);
      });
    };

    // Cloudflare serves the edition from KV and updates via cron, so it
    // advertises polling instead of SSE. Local Express advertises SSE.
    fetch('/api/capabilities', { cache: 'no-store' })
      .then((response) => (response.ok ? response.json() : null))
      .then((capabilities) => {
        if (!stopped && capabilities?.transport === 'sse') startSse();
      })
      .catch(() => {
        /* polling only */
      });

    const pollTimer = setInterval(() => pullLatest(true), 60_000);
    return () => {
      stopped = true;
      clearTimeout(reconnectTimer);
      clearInterval(pollTimer);
      source?.close();
    };
  }, [hasPayload, pullLatest]);

  useEffect(() => {
    if (!payload || !activeStory) return;
    const found = allStories(payload).find((story) => story.id === activeStory.id);
    if (found) setActiveStory(found);
  }, [payload, activeStory?.id]);

  const openStory = useCallback((story) => setActiveStory(story), []);
  const closeStory = useCallback(() => setActiveStory(null), []);

  const toggleSave = useCallback((story) => {
    setSavedStories((previous) => {
      if (previous.some((entry) => entry.id === story.id)) {
        return previous.filter((entry) => entry.id !== story.id);
      }
      return [snapshotStory(story), ...previous].slice(0, 60);
    });
  }, []);

  const isSaved = useCallback(
    (storyId) => savedStories.some((story) => story.id === storyId),
    [savedStories],
  );

  const go = useCallback((view) => {
    setActiveView(view);
    setQuery('');
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const selectCategory = useCallback((category) => go(category), [go]);
  const goHome = useCallback(() => go('top'), [go]);
  const goSaved = useCallback(() => go('saved'), [go]);
  const goAbout = useCallback(() => setInfoOpen(true), []);

  useEffect(() => {
    const label = query.trim()
      ? 'Search'
      : activeView === 'top'
        ? 'Front page'
        : activeView === 'saved'
          ? 'Saved stories'
          : CATEGORY_META[activeView]?.label || 'News';
    document.title = `Meridian — ${label}`;
  }, [activeView, query]);

  const section = useMemo(
    () => payload?.sections?.find((entry) => entry.id === activeView) || null,
    [payload, activeView],
  );
  const stories = useMemo(() => allStories(payload), [payload]);
  const isSearching = query.trim().length > 0;

  // Search spans the whole edition (not just the stories on the front page),
  // with a local instant fallback while the request is in flight.
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSearchResults([]);
      setSearchTotal(0);
      setSearchLoading(false);
      return undefined;
    }
    const local = searchStories(stories, trimmed);
    setSearchResults(local);
    setSearchTotal(local.length);
    setSearchLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, { signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        setSearchResults(data.stories || []);
        setSearchTotal(data.total || (data.stories || []).length);
        setSearchLoading(false);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setSearchResults(local);
          setSearchTotal(local.length);
          setSearchLoading(false);
        }
      }
    }, 260);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, stories]);

  if (!payload) {
    const bootFeeds = 170;
    return (
      <div className="app">
        {bootError ? (
          <BootScreen error={bootError} onRetry={() => window.location.reload()} />
        ) : (
          <BootScreen feeds={bootFeeds} />
        )}
      </div>
    );
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main-content">Skip to content</a>

      <Masthead
        payload={payload}
        live={live}
        now={now}
        activeView={isSearching ? 'search' : activeView}
        online={online}
        onCategory={selectCategory}
        onHome={goHome}
        onSaved={goSaved}
        onAbout={goAbout}
        query={query}
        setQuery={setQuery}
        searchOpen={searchOpen}
        setSearchOpen={setSearchOpen}
        savedCount={savedStories.length}
        theme={theme}
        toggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
      />

      <HeadlineTicker stories={payload.topStories} onOpen={openStory} />
      {!online && (
        <div className="offline-banner" role="status">
          <WifiOff size={13} /> Offline — showing your last saved edition
        </div>
      )}

      <main id="main-content" className="main-content">
        {isSearching ? (
          <SearchView
            query={query}
            results={searchResults}
            total={searchTotal}
            loading={searchLoading}
            onOpen={openStory}
            onHome={goHome}
          />
        ) : activeView === 'top' ? (
          <Home
            payload={payload}
            onOpen={openStory}
            onCategory={selectCategory}
            onAbout={goAbout}
            now={now}
          />
        ) : activeView === 'saved' ? (
          <SavedView stories={savedStories} onOpen={openStory} onHome={goHome} />
        ) : (
          <CategoryView section={section} onOpen={openStory} now={now} />
        )}
      </main>

      <Footer payload={payload} onCategory={selectCategory} onAbout={goAbout} onHome={goHome} now={now} />

      <StoryDrawer
        story={activeStory}
        onClose={closeStory}
        onSave={toggleSave}
        isSaved={isSaved}
        now={now}
      />

      <InfoModal open={infoOpen} onClose={() => setInfoOpen(false)} stats={payload.stats} />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Radio size={14} />
          <span>{toast}</span>
          <button type="button" className="toast-dismiss" onClick={() => setToast(null)} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}
    </div>
  );
}
