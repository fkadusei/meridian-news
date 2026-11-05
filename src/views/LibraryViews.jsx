import { useMemo, useState } from 'react';
import { Bookmark, SearchX, Sparkles } from 'lucide-react';
import { CATEGORY_META, categoryLabel, regionLabel, regionMatches } from '../lib.js';
import { REGIONS } from '../router.js';
import { StoryCard } from '../components/Bits.jsx';
import FollowButton from '../components/FollowButton.jsx';

function LibraryTabs({ tab, onTab }) {
  return (
    <div className="library-tabs" role="tablist" aria-label="Reading library">
      <button type="button" role="tab" aria-selected={tab === 'saved'} className={tab === 'saved' ? 'is-active' : ''} onClick={() => onTab('saved')}>
        Saved stories
      </button>
      <button type="button" role="tab" aria-selected={tab === 'following'} className={tab === 'following' ? 'is-active' : ''} onClick={() => onTab('following')}>
        Following
      </button>
    </div>
  );
}

export function SearchView({ query, results, total = 0, loading = false, onOpen, onHome }) {
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [regionFilter, setRegionFilter] = useState('all');

  const filtered = useMemo(() => results.filter((story) => (
    (categoryFilter === 'all' || story.category === categoryFilter)
    && (regionFilter === 'all' || regionMatches(story.region, regionFilter))
  )), [results, categoryFilter, regionFilter]);

  return (
    <div className="shell search-view">
      <header className="search-head">
        <span className="eyebrow">Search the edition</span>
        <h1>
          {results.length > 0 ? 'Results for ' : 'Nothing found for '}
          <em>“{query.trim()}”</em>
        </h1>
        <p aria-live="polite">
          {filtered.length > 0
            ? `${filtered.length} of ${total} ${total === 1 ? 'matching story' : 'matching stories'} shown. Every result has a paywall-free route.`
            : results.length > 0
              ? 'No stories match these filters. Try clearing one.'
              : loading
                ? 'Searching the edition…'
                : 'Try a broader term — a country, a person, an outlet, or a topic like climate, AI or fashion.'}
        </p>
      </header>

      {results.length > 0 && (
        <div className="search-filters">
          <label>
            <span>Desk</span>
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
              <option value="all">All desks</option>
              {Object.entries(CATEGORY_META).map(([id, meta]) => <option key={id} value={id}>{meta.label}</option>)}
            </select>
          </label>
          <label>
            <span>Region</span>
            <select value={regionFilter} onChange={(event) => setRegionFilter(event.target.value)}>
              <option value="all">All regions</option>
              {REGIONS.map((region) => <option key={region.id} value={region.id}>{region.label}</option>)}
            </select>
          </label>
          {(categoryFilter !== 'all' || regionFilter !== 'all') && (
            <button type="button" className="text-link" onClick={() => { setCategoryFilter('all'); setRegionFilter('all'); }}>Clear filters</button>
          )}
        </div>
      )}

      {filtered.length > 0 ? (
        <div className="grid-3">
          {filtered.map((story) => <StoryCard key={story.id} story={story} onOpen={onOpen} />)}
        </div>
      ) : results.length > 0 ? (
        <div className="empty-state tall"><SearchX size={30} /><h2>No stories match those filters</h2><p>Try another desk or region.</p></div>
      ) : (
        <div className="empty-state tall">
          <SearchX size={30} />
          <h2>No matching stories in this edition</h2>
          <p>
            Meridian only indexes the last three days of reporting. Try a different spelling, a
            broader keyword, or head back to the front page.
          </p>
          <button type="button" className="button button-ink" onClick={onHome}>
            Back to top stories
          </button>
        </div>
      )}
    </div>
  );
}

export function SavedView({ stories, onOpen, onHome, onTab }) {
  return (
    <div className="shell saved-view">
      <LibraryTabs tab="saved" onTab={onTab} />
      <header className="search-head">
        <span className="eyebrow"><Bookmark size={11} /> Your reading list</span>
        <h1>Saved stories</h1>
        <p>
          Kept privately in this browser. {stories.length > 0
            ? `${stories.length} ${stories.length === 1 ? 'story' : 'stories'} saved for later.`
            : 'Nothing saved yet.'}
        </p>
      </header>

      {stories.length > 0 ? (
        <div className="grid-3">
          {stories.map((story) => <StoryCard key={story.id} story={story} onOpen={onOpen} />)}
        </div>
      ) : (
        <div className="empty-state tall">
          <Sparkles size={30} />
          <h2>Your reading list is empty</h2>
          <p>
            Open any story and tap the bookmark to keep it here. Saved stories stay on this device
            and survive a refresh.
          </p>
          <button type="button" className="button button-ink" onClick={onHome}>
            Browse the front page
          </button>
        </div>
      )}
    </div>
  );
}


export function FollowingView({ stories, following, onOpen, onHome, onTab, onToggleFollow }) {
  const filtered = useMemo(() => {
    const matches = stories.filter((story) => (
      following.categories.includes(story.category)
      || following.regions.some((region) => regionMatches(story.region, region))
      || story.sources.some((source) => following.sources.includes(source.id))
    ));
    return [...new Map(matches.map((story) => [story.id, story])).values()]
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }, [stories, following]);

  const sourceNames = useMemo(() => {
    const names = new Map();
    for (const story of stories) for (const source of story.sources || []) names.set(source.id, source.name);
    return names;
  }, [stories]);
  const count = following.categories.length + following.regions.length + following.sources.length;

  return (
    <div className="shell saved-view">
      <LibraryTabs tab="following" onTab={onTab} />
      <header className="search-head">
        <span className="eyebrow"><Sparkles size={11} /> Your own edition</span>
        <h1>Following</h1>
        <p>
          {count > 0
            ? `${filtered.length} ${filtered.length === 1 ? 'story matches' : 'stories match'} your followed desks, regions and outlets.`
            : 'Follow desks, regions and outlets from any story to build a personal edition.'}
        </p>
      </header>

      {count > 0 ? (
        <>
          <div className="follow-chips">
            {following.categories.map((id) => (
              <FollowButton key={`c-${id}`} active onToggle={() => onToggleFollow('categories', id)} label={CATEGORY_META[id]?.label || categoryLabel(id)} compact />
            ))}
            {following.regions.map((id) => (
              <FollowButton key={`r-${id}`} active onToggle={() => onToggleFollow('regions', id)} label={regionLabel(id)} compact />
            ))}
            {following.sources.map((id) => (
              <FollowButton key={`s-${id}`} active onToggle={() => onToggleFollow('sources', id)} label={sourceNames.get(id) || id} compact />
            ))}
          </div>
          {filtered.length > 0 ? (
            <div className="grid-3">
              {filtered.slice(0, 30).map((story) => <StoryCard key={story.id} story={story} onOpen={onOpen} />)}
            </div>
          ) : (
            <div className="empty-state tall">
              <Sparkles size={30} />
              <h2>No fresh stories from your follows</h2>
              <p>The wires update every few minutes. Try following another desk or region.</p>
              <button type="button" className="button button-ink" onClick={onHome}>Browse the front page</button>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state tall">
          <Sparkles size={30} />
          <h2>Build your own edition</h2>
          <p>Follow a desk, a region or an outlet and it will appear here. Start with one of these:</p>
          <div className="follow-suggestions">
            {['world', 'politics', 'markets', 'technology', 'sports', 'entertainment'].map((id) => (
              <FollowButton key={id} active={following.categories.includes(id)} onToggle={() => onToggleFollow('categories', id)} label={CATEGORY_META[id].label} compact />
            ))}
          </div>
          <button type="button" className="button button-ink" onClick={onHome}>Browse the front page</button>
        </div>
      )}
    </div>
  );
}
