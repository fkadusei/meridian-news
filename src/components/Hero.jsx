import { ArrowUpRight, Info, Layers, Radio } from 'lucide-react';
import {
  categoryLabel, getBestFreeArticle, regionLabel, safeHost, timeAgo,
} from '../lib.js';
import { CoverageMeter, FreePill, SourceStack, StoryCard, StoryImage } from './Bits.jsx';

function CoverageMixCard({ stories, stats, onAbout }) {
  const totals = stories.reduce(
    (acc, story) => {
      acc.left += story.biasCounts.left;
      acc.center += story.biasCounts.center;
      acc.right += story.biasCounts.right;
      return acc;
    },
    { left: 0, center: 0, right: 0 },
  );
  const total = totals.left + totals.center + totals.right || 1;
  const pct = {
    left: Math.round((totals.left / total) * 100),
    center: Math.round((totals.center / total) * 100),
    right: Math.round((totals.right / total) * 100),
  };
  return (
    <aside className="mix-card" aria-label="Coverage mix of the top stories">
      <div className="mix-head">
        <span className="eyebrow">The bigger picture</span>
        <button type="button" className="info-dot" onClick={onAbout} aria-label="How we measure coverage">
          <Info size={13} />
        </button>
      </div>
      <p className="mix-number">
        {stats?.sources || 0}
        <span>outlets on the wire</span>
      </p>
      <div className="mix-bar" role="img" aria-label={`Coverage mix of top stories: ${pct.left}% left, ${pct.center}% center, ${pct.right}% right`}>
        <span className="meter-seg meter-left" style={{ width: `${pct.left}%` }} />
        <span className="meter-seg meter-center" style={{ width: `${pct.center}%` }} />
        <span className="meter-seg meter-right" style={{ width: `${pct.right}%` }} />
      </div>
      <div className="mix-legend">
        <span><i className="legend-dot bias-left" /> {pct.left}% left</span>
        <span><i className="legend-dot bias-center" /> {pct.center}% center</span>
        <span><i className="legend-dot bias-right" /> {pct.right}% right</span>
      </div>
      <p className="mix-foot">
        <Layers size={13} /> {stats?.freeShare || 0}% of today&apos;s links are paywall-free. Every story has a free route in.
      </p>
    </aside>
  );
}

export default function Hero({ topStories, latest, stats, onOpen, onAbout, now }) {
  const lead = topStories[0];
  if (!lead) return null;
  const secondary = topStories.slice(1, 4);
  const freeArticle = getBestFreeArticle(lead);
  const freeLink = freeArticle?.link || null;

  return (
    <section className="shell hero" aria-labelledby="lead-headline">
      <div className="hero-grid">
        <article className="lead-story">
          <button type="button" className="lead-media" onClick={() => onOpen(lead)} aria-label={`Open coverage for ${lead.title}`}>
            <StoryImage key={lead.id} story={lead} eager />
            <span className="lead-badge">Top story</span>
            <span className="lead-media-meta">
              {categoryLabel(lead.category)} <i>·</i> {regionLabel(lead.region)}
            </span>
          </button>

          <div className="lead-copy">
            <div className="kicker-row">
              <span className="kicker-live"><Radio size={11} /> Lead story</span>
              <span>{timeAgo(lead.publishedAt, now)}</span>
              <span className="kicker-sep">/</span>
              <span>{lead.sourceCount} outlets covering</span>
              <FreePill count={lead.freeCount} />
            </div>

            <h1 id="lead-headline" className="lead-headline">
              <button type="button" onClick={() => onOpen(lead)}>{lead.title}</button>
            </h1>

            {lead.summary && <p className="lead-dek">{lead.summary}</p>}

            <div className="lead-source-row">
              <SourceStack sources={lead.sources} max={5} />
              <span className="lead-source-label">
                {lead.sources.slice(0, 2).map((source) => source.name).join(', ')}
                {lead.sources.length > 2 ? ` +${lead.sources.length - 2}` : ''}
              </span>
            </div>

            <div className="lead-coverage">
              <CoverageMeter story={lead} showLabels />
            </div>

            <div className="lead-actions">
              {freeLink && (
                <a className="button button-primary" href={freeLink} target="_blank" rel="noreferrer noopener">
                  Read free at {freeArticle.sourceName} <ArrowUpRight size={15} />
                </a>
              )}
              <button type="button" className="button button-ghost" onClick={() => onOpen(lead)}>
                Compare {lead.sourceCount} sources
              </button>
            </div>
            <p className="lead-url">{safeHost(freeLink)} · opens the original report, no account required</p>
          </div>
        </article>

        <aside className="hero-rail">
          <section className="latest-rail" aria-labelledby="latest-title">
            <div className="rail-head">
              <span className="rail-title" id="latest-title"><span className="live-dot" /> The latest</span>
              <span className="rail-updating">auto-updating</span>
            </div>
            <ol className="latest-list">
              {latest.slice(0, 5).map((story) => (
                <li key={story.id}>
                  <button type="button" className="latest-item" onClick={() => onOpen(story)}>
                    <span className="latest-time">{timeAgo(story.publishedAt, now)}</span>
                    <span className="latest-body">
                      <span className="latest-title-text">{story.title}</span>
                      <span className="latest-meta">
                        {categoryLabel(story.category)} · {story.sourceCount} {story.sourceCount === 1 ? 'outlet' : 'outlets'}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </section>

          <CoverageMixCard stories={topStories.slice(0, 8)} stats={stats} onAbout={onAbout} />
        </aside>
      </div>

      {secondary.length > 0 && (
        <div className="secondary-grid">
          {secondary.map((story) => (
            <StoryCard key={story.id} story={story} onOpen={onOpen} />
          ))}
        </div>
      )}
    </section>
  );
}
