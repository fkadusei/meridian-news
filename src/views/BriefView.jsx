import { ArrowRight, ArrowUpRight, Unlock } from 'lucide-react';
import { categoryLabel, getBestFreeLink, longDate, timeAgo } from '../lib.js';
import { CoverageGapBadge, CoverageMeter, FreePill, SourceStack } from '../components/Bits.jsx';

export default function BriefView({ payload, now, onOpen, onHome, onCoverage }) {
  const stories = payload.topStories.slice(0, 6);
  return (
    <div className="shell brief-view">
      <header className="brief-head">
        <span className="eyebrow">The daily brief <i>·</i> {longDate(new Date(now))}</span>
        <h1>Six stories to understand today.</h1>
        <p>
          The most-covered stories of the moment, each with a paywall-free route and the full
          spectrum of coverage. Updated with the edition.
        </p>
        <div className="brief-stats">
          <span><strong>{payload.stats.stories}</strong> stories on the wire</span>
          <span><strong>{payload.stats.feedsOk}</strong> newsrooms live</span>
          <span><Unlock size={12} /> <strong>{payload.stats.freeShare}%</strong> paywall-free</span>
        </div>
      </header>

      <div className="brief-layout">
        <ol className="brief-list">
          {stories.map((story, index) => {
            const freeLink = getBestFreeLink(story);
            return (
              <li key={story.id} className="brief-item">
                <span className="brief-rank">{String(index + 1).padStart(2, '0')}</span>
                <div className="brief-copy">
                  <div className="kicker-row">
                    <span className="kicker-cat">{categoryLabel(story.category)}</span>
                    <span className="kicker-sep">/</span>
                    <span>{timeAgo(story.updatedAt, now)}</span>
                    <FreePill count={story.freeCount} />
                    {story.gap && <CoverageGapBadge story={story} />}
                  </div>
                  <h2><button type="button" onClick={() => onOpen(story)}>{story.title}</button></h2>
                  {story.summary && <p>{story.summary}</p>}
                  <div className="brief-meta">
                    <SourceStack sources={story.sources} max={4} />
                    <span>{story.sourceCount} outlets</span>
                    <CoverageMeter story={story} />
                    {freeLink && (
                      <a className="brief-read" href={freeLink} target="_blank" rel="noreferrer noopener">
                        Read free <ArrowUpRight size={12} />
                      </a>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <aside className="brief-side">
          <div className="brief-side-card">
            <span className="eyebrow">Read the room</span>
            <h2>Coverage, not just headlines.</h2>
            <p>See where the coverage is thin, which outlets are talking, and what each side is reporting.</p>
            <button type="button" className="button button-ink" onClick={onCoverage}>
              Open coverage report <ArrowRight size={14} />
            </button>
          </div>
          <div className="brief-side-card quiet">
            <span className="eyebrow">The front page</span>
            <h2>Every desk, one edition.</h2>
            <p>World, politics, markets, real estate, entertainment and more.</p>
            <button type="button" className="button button-ghost" onClick={onHome}>
              Browse the newsroom <ArrowRight size={14} />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
