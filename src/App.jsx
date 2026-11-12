import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Radio, RefreshCw, WifiOff } from 'lucide-react';
import { refreshApp } from './pwa.js';
import {
  allStories, CATEGORY_META, regionMatches, searchStories,
} from './lib.js';
import { readRoute, navigate, canGoBack, savedScroll, jumpTo, REGIONS } from './router.js';
import { BootScreen } from './components/Loading.jsx';
import Masthead from './components/Masthead.jsx';
import HeadlineTicker from './components/HeadlineTicker.jsx';
import Footer from './components/Footer.jsx';
import Home from './components/Home.jsx';
import CategoryView from './views/CategoryView.jsx';
import RegionView from './views/RegionView.jsx';
import StoryPage from './views/StoryPage.jsx';
import BriefView from './views/BriefView.jsx';
import CoverageReportView from './views/CoverageReportView.jsx';
import TrustView from './views/TrustView.jsx';
import { FollowingView, SavedView, SearchView } from './views/LibraryViews.jsx';

const SAVED_KEY = 'meridian:saved:v1';
const THEME_KEY = 'meridian:theme';
const FOLLOW_KEY = 'meridian:following:v1';
const LAST_VISIT_KEY = 'meridian:last-visit:v1';

function readSaved() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readFollowing() {
  try {
    const parsed = JSON.parse(localStorage.getItem(FOLLOW_KEY) || '{}');
    return {
      categories: Array.isArray(parsed.categories) ? parsed.categories : [],
      regions: Array.isArray(parsed.regions) ? parsed.regions : [],
      sources: Array.isArray(parsed.sources) ? parsed.sources : [],
    };
  } catch {
    return { categories: [], regions: [], sources: [] };
  }
}

function snapshotStory(story) {
  return { ...story, articles: (story.articles || []).slice(0, 10) };
}

function StoryLoading() {
  return (
    <div className="shell story-page story-page-loading">
      <div className="skeleton-line w-180 h-12" />
      <div className="skeleton-line w-90 h-12" />
      <div className="skeleton-line w-full h-54" style={{ marginTop: 22 }} />
      <div className="skeleton-line w-80 h-54" />
      <div className="skeleton-hero" style={{ paddingTop: 30 }}>
        <div className="skeleton-media" />
        <div className="skeleton-copy"><div className="skeleton-line w-full h-22" /><div className="skeleton-line w-70 h-22" /><div className="skeleton-line w-full h-18" /></div>
      </div>
    </div>
  );
}

function StoryMissing({ onHome }) {
  return (
    <div className="shell empty-state tall story-missing">
      <h1>This story has moved on.</h1>
      <p>It may have fallen outside the 72-hour edition window. Try the front page or search for the topic.</p>
      <button type="button" className="button button-ink" onClick={onHome}>Back to the front page</button>
    </div>
  );
}

export default function App() {
  const [payload, setPayload] = useState(null);
  const [bootError, setBootError] = useState(null);
  const [route, setRoute] = useState(() => readRoute());
  const [story, setStory] = useState(null);
  const [storyStatus, setStoryStatus] = useState('idle');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [live, setLive] = useState('connecting');
  const [refreshing, setRefreshing] = useState(false);
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  const [now, setNow] = useState(Date.now());
  const [toast, setToast] = useState(null);
  const [savedStories, setSavedStories] = useState(readSaved);
  const [following, setFollowing] = useState(readFollowing);
  const [since, setSince] = useState(null);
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
  const storyCacheRef = useRef({});
  const sinceChecked = useRef(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* private mode */ }
  }, [theme]);

  useEffect(() => {
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(savedStories)); } catch { /* quota */ }
  }, [savedStories]);

  useEffect(() => {
    try { localStorage.setItem(FOLLOW_KEY, JSON.stringify(following)); } catch { /* quota */ }
  }, [following]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // A killed overlay can leave body scroll locked on iOS.
    document.body.classList.remove('drawer-open', 'modal-open');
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

  const restoreRef = useRef(null);

  // Keep the header pinned to the top of the screen while scrolling. On phones
  // the block sticks with a negative offset equal to the height of everything
  // above the section menu, so only the menu and headline ticker stay in view.
  const stickyRef = useRef(null);
  useEffect(() => {
    const head = stickyRef.current;
    if (!head || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => {
      const nav = head.querySelector('.catnav');
      if (!nav) return;
      // Computers have room to keep the whole header; phones keep the menu
      // and headlines so the stories still get most of the screen.
      const offset = window.matchMedia('(min-width: 761px)').matches ? 0 : nav.offsetTop;
      head.style.top = `${-offset}px`;
      document.documentElement.style.setProperty('--pinned-h', `${head.offsetHeight - offset}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(head);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  });

  useEffect(() => {
    const onPopState = () => {
      restoreRef.current = savedScroll();
      setRoute(readRoute());
      setQuery('');
      setSearchOpen(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // New pages open at the top; going Back returns to where the reader was.
  // The page may still be laying out, so keep trying for a moment until it is
  // tall enough to scroll that far.
  useEffect(() => {
    const target = restoreRef.current;
    restoreRef.current = null;
    if (!target) {
      if (window.scrollY > 0) jumpTo(0);
      return undefined;
    }
    let frame = 0;
    let tries = 0;
    const attempt = () => {
      jumpTo(target);
      tries += 1;
      if (Math.abs(window.scrollY - target) > 2 && tries < 90) frame = requestAnimationFrame(attempt);
    };
    attempt();
    const stop = () => cancelAnimationFrame(frame);
    window.addEventListener('wheel', stop, { once: true, passive: true });
    window.addEventListener('touchstart', stop, { once: true, passive: true });
    return () => {
      stop();
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
    };
  }, [route.type, route.id]);

  const applyPayload = useCallback((data, announce = true) => {
    const previous = payloadRef.current;
    if (previous && announce && data.generatedAt !== previous.generatedAt) {
      const previousIds = new Set(allStories(previous).map((entry) => entry.id));
      const fresh = data.latest.filter((entry) => !previousIds.has(entry.id)).length;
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

  const hasPayload = Boolean(payload);

  // The refresh button (and pulling the page down on a phone) does the same
  // full refresh as the footer's "Refresh app": clear the cached app shell and
  // reload, so readers always get the newest edition and app version.
  const refreshNow = useCallback(() => {
    setRefreshing(true);
    refreshApp();
  }, []);

  // Pull to refresh on touch screens: drag down from the very top of the page.
  const [pull, setPull] = useState(0);
  useEffect(() => {
    const THRESHOLD = 80;
    let startY = null;
    let distance = 0;
    const onStart = (event) => {
      if (window.scrollY > 0 || event.touches.length !== 1 || document.querySelector('dialog[open], .modal-root')) {
        startY = null;
        return;
      }
      startY = event.touches[0].clientY;
      distance = 0;
    };
    const onMove = (event) => {
      if (startY == null) return;
      distance = event.touches[0].clientY - startY;
      if (window.scrollY > 0 || distance <= 0) {
        setPull(0);
        return;
      }
      setPull(Math.min(distance * 0.5, THRESHOLD + 20));
    };
    const onEnd = () => {
      if (startY != null && distance * 0.5 >= THRESHOLD && window.scrollY <= 0) {
        setPull(THRESHOLD);
        refreshNow();
      } else {
        setPull(0);
      }
      startY = null;
      distance = 0;
    };
    window.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onEnd, { passive: true });
    window.addEventListener('touchcancel', onEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onEnd);
    };
  }, [refreshNow]);

  // Refresh news (and check for a new app shell) when the app is resumed.
  useEffect(() => {
    if (!hasPayload) return undefined;
    let lastCheck = 0;
    const onForeground = () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastCheck < 20_000) return;
      lastCheck = Date.now();
      pullLatest(false);
      navigator.serviceWorker?.getRegistration?.()
        .then((registration) => registration?.update?.())
        .catch(() => {});
    };
    document.addEventListener('visibilitychange', onForeground);
    window.addEventListener('focus', onForeground);
    window.addEventListener('online', onForeground);
    return () => {
      document.removeEventListener('visibilitychange', onForeground);
      window.removeEventListener('focus', onForeground);
      window.removeEventListener('online', onForeground);
    };
  }, [hasPayload, pullLatest]);

  // Cold start: the Worker/API may still be assembling the first edition.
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
      if (!cancelled) setBootError('Could not reach the newsroom. Check your connection, then try again.');
    };
    boot();
    return () => { cancelled = true; };
  }, [applyPayload]);

  // SSE on the local Express server; Cloudflare uses a 60s poll.
  useEffect(() => {
    if (!hasPayload) return undefined;
    let source;
    let reconnectTimer;
    let stopped = false;

    const startSse = () => {
      if (stopped) return;
      try { source = new EventSource('/api/stream'); } catch { setLive('live'); return; }
      source.addEventListener('hello', () => setLive('live'));
      source.addEventListener('update', () => { setLive('live'); pullLatest(true); });
      source.addEventListener('error', () => {
        source?.close();
        if (stopped) return;
        setLive('live');
        reconnectTimer = setTimeout(startSse, 60_000);
      });
    };

    fetch('/api/capabilities', { cache: 'no-store' })
      .then((response) => (response.ok ? response.json() : null))
      .then((capabilities) => { if (!stopped && capabilities?.transport === 'sse') startSse(); })
      .catch(() => { /* polling only */ });

    const pollTimer = setInterval(() => pullLatest(true), 60_000);
    return () => {
      stopped = true;
      clearTimeout(reconnectTimer);
      clearInterval(pollTimer);
      source?.close();
    };
  }, [hasPayload, pullLatest]);

  // Load / refresh a directly linked story.
  useEffect(() => {
    if (route.type !== 'story') {
      setStory(null);
      setStoryStatus('idle');
      return undefined;
    }
    const id = route.id;
    const cached = storyCacheRef.current[id] || savedStories.find((entry) => entry.id === id);
    if (cached) {
      setStory(cached);
      setStoryStatus('ready');
      return undefined;
    }
    let cancelled = false;
    setStory(null);
    setStoryStatus('loading');
    fetch(`/api/story/${encodeURIComponent(id)}`, { cache: 'no-store' })
      .then((response) => {
        if (!response.ok) throw new Error('Story not found');
        return response.json();
      })
      .then((data) => {
        if (cancelled) return;
        storyCacheRef.current[id] = data;
        setStory(data);
        setStoryStatus('ready');
      })
      .catch(() => {
        if (!cancelled) {
          setStory(null);
          setStoryStatus('missing');
        }
      });
    return () => { cancelled = true; };
  }, [route.type, route.id]);

  // While the edition changes, keep an open story fresh when it is in the payload.
  useEffect(() => {
    if (!payload || !story) return;
    const fresh = allStories(payload).find((entry) => entry.id === story.id);
    if (fresh) {
      storyCacheRef.current[fresh.id] = fresh;
      setStory(fresh);
    }
  }, [payload, story?.id]);

  // "Since your last visit" is computed once per session.
  useEffect(() => {
    if (!payload || sinceChecked.current) return;
    sinceChecked.current = true;
    const storedVisit = localStorage.getItem(LAST_VISIT_KEY);
    const previous = storedVisit ? Date.parse(storedVisit) : 0;
    const nowTime = Date.now();
    if (Number.isFinite(previous) && previous > 0 && nowTime - previous > 60 * 60 * 1000) {
      const fresh = allStories(payload)
        .filter((entry) => new Date(entry.publishedAt).getTime() > previous)
        .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
      if (fresh.length > 1) setSince({ count: fresh.length, stories: fresh.slice(0, 3) });
    }
    try { localStorage.setItem(LAST_VISIT_KEY, new Date(nowTime).toISOString()); } catch { /* ignore */ }
  }, [payload]);

  const stories = useMemo(() => allStories(payload), [payload]);
  const isSearching = query.trim().length > 0;
  const section = useMemo(
    () => payload?.sections?.find((entry) => entry.id === route.id) || null,
    [payload, route.id],
  );
  const regionStories = useMemo(
    () => (route.type === 'region' ? stories.filter((entry) => regionMatches(entry.region, route.id)) : []),
    [stories, route.type, route.id],
  );
  const related = useMemo(() => {
    if (!story) return [];
    return stories
      .filter((entry) => entry.id !== story.id && entry.category === story.category)
      .sort((a, b) => b.sourceCount - a.sourceCount)
      .slice(0, 3);
  }, [stories, story]);

  const openStory = useCallback((entry) => {
    if (!entry) return;
    storyCacheRef.current[entry.id] = entry;
    setQuery('');
    setSearchOpen(false);
    navigate(`/story/${entry.id}`);
  }, []);

  const go = useCallback((path) => {
    setQuery('');
    setSearchOpen(false);
    navigate(path);
  }, []);

  const goHome = useCallback(() => go('/'), [go]);
  // A story's Back link returns to the exact spot the reader came from.
  const goBack = useCallback(() => {
    if (canGoBack()) window.history.back();
    else go('/');
  }, [go]);
  const goSaved = useCallback(() => go('/saved'), [go]);
  const goFollowing = useCallback(() => go('/following'), [go]);
  const goAbout = useCallback(() => go('/about'), [go]);
  const goBrief = useCallback(() => go('/brief'), [go]);
  const goCoverage = useCallback(() => go('/coverage'), [go]);
  const goCategory = useCallback((category) => go(`/section/${category}`), [go]);
  const goRegion = useCallback((region) => go(`/region/${region}`), [go]);

  const toggleSave = useCallback((entry) => {
    setSavedStories((previous) => {
      if (previous.some((saved) => saved.id === entry.id)) return previous.filter((saved) => saved.id !== entry.id);
      return [snapshotStory(entry), ...previous].slice(0, 60);
    });
  }, []);

  const toggleFollow = useCallback((type, id) => {
    setFollowing((previous) => {
      const list = previous[type] || [];
      return {
        ...previous,
        [type]: list.includes(id) ? list.filter((value) => value !== id) : [...list, id],
      };
    });
  }, []);

  const isSaved = useCallback((storyId) => savedStories.some((entry) => entry.id === storyId), [savedStories]);

  // Search spans the whole edition, with an instant local fallback.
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

  useEffect(() => {
    const label = query.trim()
      ? 'Search'
      : route.type === 'story' && story
        ? story.title
        : route.type === 'brief'
          ? 'The Brief'
          : route.type === 'coverage'
            ? 'Coverage Report'
            : route.type === 'about'
              ? 'About & Method'
              : route.type === 'saved'
                ? 'Saved Stories'
                : route.type === 'following'
                  ? 'Following'
                  : route.type === 'section'
                    ? CATEGORY_META[route.id]?.label || 'Section'
                    : route.type === 'region'
                      ? REGIONS.find((region) => region.id === route.id)?.label || 'Region'
                      : 'Front page';
    document.title = `${label} — Meridian`;
  }, [route, story, query]);

  const activeView = route.type === 'section'
    ? route.id
    : ['saved', 'following'].includes(route.type)
      ? 'saved'
      : route.type;

  const dismissSince = useCallback(() => {
    setSince(null);
    try { localStorage.setItem(LAST_VISIT_KEY, new Date().toISOString()); } catch { /* ignore */ }
  }, []);

  if (!payload) {
    return (
      <div className="app">
        {bootError ? <BootScreen error={bootError} onRetry={() => window.location.reload()} /> : <BootScreen feeds={196} />}
      </div>
    );
  }

  let content;
  if (isSearching) {
    content = (
      <SearchView
        query={query}
        results={searchResults}
        total={searchTotal}
        loading={searchLoading}
        onOpen={openStory}
        onHome={goHome}
      />
    );
  } else if (route.type === 'story') {
    content = storyStatus === 'ready' && story
      ? (
        <StoryPage
          story={story}
          related={related}
          saved={isSaved(story.id)}
          onSave={() => toggleSave(story)}
          onBack={goBack}
          onOpen={openStory}
          following={following}
          onToggleFollow={toggleFollow}
        />
      )
      : storyStatus === 'missing' ? <StoryMissing onHome={goHome} /> : <StoryLoading />;
  } else if (route.type === 'brief') {
    content = <BriefView payload={payload} now={now} onOpen={openStory} onHome={goHome} onCoverage={goCoverage} />;
  } else if (route.type === 'coverage') {
    content = <CoverageReportView payload={payload} onOpen={openStory} onAbout={goAbout} onHome={goHome} now={now} />;
  } else if (route.type === 'about') {
    content = <TrustView payload={payload} onHome={goHome} />;
  } else if (route.type === 'region') {
    content = (
      <RegionView
        region={route.id}
        stories={regionStories}
        onOpen={openStory}
        following={following}
        onToggleFollow={toggleFollow}
        now={now}
      />
    );
  } else if (route.type === 'section') {
    content = (
      <CategoryView
        section={section}
        onOpen={openStory}
        now={now}
        following={following}
        onToggleFollow={toggleFollow}
      />
    );
  } else if (route.type === 'following') {
    content = (
      <FollowingView
        stories={stories}
        following={following}
        onOpen={openStory}
        onHome={goHome}
        onTab={(tab) => (tab === 'following' ? goFollowing() : goSaved())}
        onToggleFollow={toggleFollow}
      />
    );
  } else if (route.type === 'saved') {
    content = (
      <SavedView
        stories={savedStories}
        onOpen={openStory}
        onHome={goHome}
        onTab={(tab) => (tab === 'following' ? goFollowing() : goSaved())}
      />
    );
  } else {
    content = (
      <Home
        payload={payload}
        onOpen={openStory}
        onCategory={goCategory}
        onAbout={goAbout}
        now={now}
        onRegion={goRegion}
        onCoverage={goCoverage}
        onBrief={goBrief}
        since={since}
        onDismissSince={dismissSince}
      />
    );
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main-content">Skip to content</a>

      <div className="sticky-head" ref={stickyRef}>
      <Masthead
        payload={payload}
        live={live}
        now={now}
        activeView={isSearching ? 'search' : activeView}
        online={online}
        onCategory={goCategory}
        onHome={goHome}
        onSaved={goSaved}
        onAbout={goAbout}
        onBrief={goBrief}
        onRefresh={refreshNow}
        refreshing={refreshing}
        query={query}
        setQuery={setQuery}
        searchOpen={searchOpen}
        setSearchOpen={setSearchOpen}
        savedCount={savedStories.length}
        theme={theme}
        toggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
      />

      <HeadlineTicker stories={payload.topStories} onOpen={openStory} />
      </div>
      {!online && (
        <div className="offline-banner" role="status">
          <WifiOff size={13} /> Offline — showing your last saved edition
        </div>
      )}

      <main id="main-content" className="main-content">{content}</main>

      <Footer
        payload={payload}
        onCategory={goCategory}
        onAbout={goAbout}
        onHome={goHome}
        onBrief={goBrief}
        onCoverage={goCoverage}
        onFollowing={goFollowing}
        now={now}
      />

      {(pull > 0 || refreshing) && (
        <div
          className={`ptr ${refreshing ? 'is-refreshing' : 'is-pulling'} ${pull >= 80 ? 'is-ready' : ''}`}
          style={refreshing ? undefined : { transform: `translate(-50%, ${Math.round(pull - 46)}px)` }}
          role="status"
          aria-live="polite"
        >
          <RefreshCw size={13} className={refreshing ? 'spin' : ''} style={refreshing ? undefined : { transform: `rotate(${Math.round(pull * 3)}deg)` }} />
          {refreshing ? 'Refreshing…' : pull >= 80 ? 'Release to refresh' : 'Pull to refresh'}
        </div>
      )}
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Radio size={14} />
          <span>{toast}</span>
          <button type="button" className="toast-dismiss" onClick={() => setToast(null)} aria-label="Dismiss">×</button>
        </div>
      )}
    </div>
  );
}
