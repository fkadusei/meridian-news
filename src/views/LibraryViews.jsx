import { Bookmark, SearchX, Sparkles } from 'lucide-react';
import { StoryCard } from '../components/Bits.jsx';

export function SearchView({ query, results, total = 0, loading = false, onOpen, onHome }) {
  return (
    <div className="shell search-view">
      <header className="search-head">
        <span className="eyebrow">Search the edition</span>
        <h1>
          {results.length > 0 ? 'Results for ' : 'Nothing found for '}
          <em>“{query.trim()}”</em>
        </h1>
        <p aria-live="polite">
          {results.length > 0
            ? `${total} ${total === 1 ? 'story matches' : 'stories match'} across the whole edition${total > results.length ? `, showing the ${results.length} strongest` : ''}. Every result has a paywall-free route.`
            : loading
              ? 'Searching the edition…'
              : 'Try a broader term — a country, a person, an outlet, or a topic like climate, AI or fashion.'}
        </p>
      </header>

      {results.length > 0 ? (
        <div className="grid-3">
          {results.map((story) => <StoryCard key={story.id} story={story} onOpen={onOpen} />)}
        </div>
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

export function SavedView({ stories, onOpen, onHome }) {
  return (
    <div className="shell saved-view">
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
