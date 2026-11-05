import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { categoryLabel } from '../lib.js';

const MAX_HEADLINES = 8;

export default function HeadlineTicker({ stories = [], onOpen }) {
  const items = stories.slice(0, MAX_HEADLINES);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return undefined;
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);

  if (!items.length) return null;

  const duration = Math.max(56, items.length * 9);

  const renderItem = (story, index, clone = false) => (
    <button
      key={`${story.id}-${clone ? 'clone' : 'main'}-${index}`}
      type="button"
      className="ticker-item"
      onClick={() => onOpen(story)}
      tabIndex={clone ? -1 : 0}
      aria-hidden={clone || undefined}
      title={`Open coverage: ${story.title}`}
    >
      <span className="ticker-cat">{categoryLabel(story.category)}</span>
      <span className="ticker-title">{story.title}</span>
      <span className="ticker-meta">{story.sourceCount} {story.sourceCount === 1 ? 'outlet' : 'outlets'}</span>
      <span className="ticker-sep" aria-hidden="true">◆</span>
    </button>
  );

  return (
    <section className="ticker" aria-label="Top headlines ticker">
      <div className="shell ticker-inner">
        <span className="ticker-label">
          <span className="live-dot" aria-hidden="true" />
          Top headlines
        </span>
        <div className={`ticker-viewport ${paused ? 'is-paused' : ''}`}>
          <div
            className="ticker-track"
            style={reducedMotion ? undefined : { animationDuration: `${duration}s` }}
          >
            <div className="ticker-group">{items.map((story, index) => renderItem(story, index))}</div>
            {!reducedMotion && (
              <div className="ticker-group" aria-hidden="true">
                {items.map((story, index) => renderItem(story, index, true))}
              </div>
            )}
          </div>
        </div>
        {!reducedMotion && (
          <button
            type="button"
            className="ticker-pause"
            onClick={() => setPaused((current) => !current)}
            aria-label={paused ? 'Resume headline ticker' : 'Pause headline ticker'}
            aria-pressed={paused}
            title={paused ? 'Resume ticker' : 'Pause ticker'}
          >
            {paused ? <Play size={11} /> : <Pause size={11} />}
          </button>
        )}
      </div>
    </section>
  );
}
