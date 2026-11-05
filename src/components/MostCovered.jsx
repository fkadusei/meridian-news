import { ArrowRight } from 'lucide-react';
import { categoryLabel, timeAgo } from '../lib.js';
import { CoverageMeter, StoryImage } from './Bits.jsx';

export default function MostCovered({ stories, now, onOpen }) {
  if (!stories.length) return null;
  return (
    <section className="dark-band" aria-labelledby="most-covered-title">
      <div className="shell">
        <header className="dark-band-head">
          <div>
            <span className="eyebrow eyebrow-inverse">The global conversation</span>
            <h2 id="most-covered-title">Most covered</h2>
            <p>Ranked by the number of independent outlets reporting the same story.</p>
          </div>
          <span className="dark-band-count">{stories.length} stories</span>
        </header>

        <div className="ranked-grid">
          {stories.map((story, index) => (
            <article key={story.id} className="ranked-card" onClick={() => onOpen(story)}>
              <div className="ranked-media">
                <StoryImage key={story.id} story={story} />
                <span className="ranked-index">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <div className="ranked-copy">
                <span className="ranked-kicker">{categoryLabel(story.category)} · {timeAgo(story.publishedAt, now)}</span>
                <h3>
                  <button type="button" onClick={(event) => { event.stopPropagation(); onOpen(story); }}>
                    {story.title}
                  </button>
                </h3>
                <div className="ranked-meta">
                  <span>{story.sourceCount} outlets</span>
                  <CoverageMeter story={story} />
                </div>
              </div>
              <span className="ranked-arrow" aria-hidden="true"><ArrowRight size={15} /></span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
