import { useState } from 'react';
import { ArrowUpRight, Lock, TriangleAlert, Unlock } from 'lucide-react';
import {
  BIAS_LABELS, biasBucket, categoryLabel, initials, spectrum, timeAgo,
} from '../lib.js';

export function MeridianMark({ size = 34 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="logo-mark-svg"
    >
      <circle cx="24" cy="24" r="19" stroke="currentColor" strokeWidth="1.6" />
      <ellipse cx="24" cy="24" rx="8.5" ry="19" stroke="currentColor" strokeWidth="1.2" opacity="0.75" />
      <path d="M5 24h38" stroke="currentColor" strokeWidth="1.2" opacity="0.75" />
      <path d="M8.5 15.5c4 2.7 9.4 4.2 15.5 4.2s11.5-1.5 15.5-4.2" stroke="currentColor" strokeWidth="1" opacity="0.45" />
      <path d="M8.5 32.5c4-2.7 9.4-4.2 15.5-4.2s11.5 1.5 15.5 4.2" stroke="currentColor" strokeWidth="1" opacity="0.45" />
      <circle cx="33.5" cy="14.5" r="2.7" fill="var(--accent)" />
    </svg>
  );
}

export function LiveStatus({ state, updatedLabel }) {
  const label = state === 'live' ? 'Live' : state === 'polling' ? 'Polling' : state === 'offline' ? 'Offline' : 'Connecting';
  return (
    <span className={`live-status is-${state}`} title={`Feed ${label.toLowerCase()}${updatedLabel ? ` · updated ${updatedLabel}` : ''}`}>
      <span className="live-dot" aria-hidden="true" />
      <span className="live-word">{label}</span>
      {updatedLabel && <span className="live-updated">· updated {updatedLabel}</span>}
    </span>
  );
}

export function CoverageMeter({ story, showLabels = false, className = '' }) {
  const { counts, pct } = spectrum(story);
  return (
    <div className={`coverage-meter-wrap ${className}`}>
      <div
        className="coverage-meter"
        role="img"
        aria-label={`Coverage spectrum: ${counts.left} from the left, ${counts.center} center, ${counts.right} right`}
      >
        <span className="meter-seg meter-left" style={{ width: `${pct.left}%` }} />
        <span className="meter-seg meter-center" style={{ width: `${pct.center}%` }} />
        <span className="meter-seg meter-right" style={{ width: `${pct.right}%` }} />
      </div>
      {showLabels && (
        <div className="meter-legend">
          <span><i className="legend-dot bias-left" /> {counts.left} left</span>
          <span><i className="legend-dot bias-center" /> {counts.center} center</span>
          <span><i className="legend-dot bias-right" /> {counts.right} right</span>
        </div>
      )}
    </div>
  );
}

export function SourceStack({ sources = [], max = 4 }) {
  if (!sources.length) return null;
  return (
    <div className="source-stack" aria-hidden="true">
      {sources.slice(0, max).map((source) => (
        <span
          key={source.id}
          className={`source-dot bias-${biasBucket(source.bias)}`}
          title={`${source.name} · ${BIAS_LABELS[source.bias] || 'Center'}`}
        >
          {initials(source.name)}
        </span>
      ))}
      {sources.length > max && <span className="source-dot source-more">+{sources.length - max}</span>}
    </div>
  );
}

export function SourceRow({ article, showTitle = true }) {
  return (
    <a className="coverage-row" href={article.link} target="_blank" rel="noreferrer noopener">
      <span className={`source-dot lg bias-${biasBucket(article.bias)}`}>{initials(article.sourceName)}</span>
      <span className="coverage-row-main">
        <span className="coverage-source">
          <strong>{article.sourceName}</strong>
          <span className={`bias-tag bias-${biasBucket(article.bias)}`}>
            {BIAS_LABELS[article.bias] || 'Center'}
          </span>
          {article.owner === 'state' && <span className="owner-tag" title="Owned or funded by a government">State-run</span>}
          {article.free ? (
            <span className="pay-tag free"><Unlock size={10} /> Free</span>
          ) : (
            <span className="pay-tag locked"><Lock size={10} /> Paywall</span>
          )}
        </span>
        {showTitle && <span className="coverage-headline">{article.title}</span>}
        <span className="coverage-time">{timeAgo(article.publishedAt)}</span>
      </span>
      <ArrowUpRight className="coverage-arrow" size={15} />
    </a>
  );
}

export function StoryImage({ story, className = '', eager = false }) {
  const [failed, setFailed] = useState(false);
  const category = story?.category || 'world';
  if (!story?.image || failed) {
    const source = story?.sources?.[0];
    return (
      <div className={`image-fallback cat-${category} ${className}`} aria-hidden="true">
        <span className="fallback-glyph">{initials(source?.name || categoryLabel(category))}</span>
        <span className="fallback-label">
          {categoryLabel(category)}{source?.name ? ` · ${source.name}` : ''}
        </span>
      </div>
    );
  }
  return (
    <img
      className={`story-image ${className}`}
      src={story.image}
      alt=""
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

export function CategoryChip({ category, className = '' }) {
  return <span className={`category-chip ${className}`}>{categoryLabel(category)}</span>;
}

export function FreePill({ count, short = false }) {
  if (!count) return null;
  return (
    <span className="free-pill" title={`${count} paywall-free ${count === 1 ? 'outlet' : 'outlets'} covering this story`}>
      <Unlock size={10} aria-hidden="true" />
      {short ? 'Free' : `${count} free`}
    </span>
  );
}

export function StoryCard({ story, onOpen, variant = 'default', index = 0, style }) {
  const hasImage = Boolean(story.image);
  return (
    <article
      className={`story-card variant-${variant} ${hasImage ? 'has-image' : 'no-image'}`}
      onClick={() => onOpen(story)}
      style={style}
    >
      {variant !== 'compact' && (
        <div className="card-media">
          <StoryImage key={story.id} story={story} />
          <CategoryChip category={story.category} />
        </div>
      )}
      <div className="card-body">
        <div className="card-kicker">
          <span className="kicker-cat">{categoryLabel(story.category)}</span>
          <span className="kicker-dot">·</span>
          <span>{timeAgo(story.updatedAt)}</span>
          {story.freeCount > 0 && <FreePill count={story.freeCount} short />}
          {story.gap?.severity === 'strong' && <CoverageGapBadge story={story} className="card-gap" />}
        </div>
        <h3 className="card-title">
          <button type="button" onClick={(event) => { event.stopPropagation(); onOpen(story); }}>
            {story.title}
          </button>
        </h3>
        {variant === 'default' && story.summary && <p className="card-dek">{story.summary}</p>}
        <div className="card-meta">
          <SourceStack sources={story.sources} max={variant === 'compact' ? 3 : 4} />
          <span className="meta-sources">{story.sourceCount} {story.sourceCount === 1 ? 'outlet' : 'outlets'}</span>
          {story.sourceCount > 1 && <CoverageMeter story={story} />}
        </div>
      </div>
      {variant === 'ranked' && <span className="rank-number">{String(index + 1).padStart(2, '0')}</span>}
    </article>
  );
}

export function CoverageGapBadge({ story, className = '' }) {
  if (!story?.gap) return null;
  return (
    <span
      className={`gap-badge gap-${story.gap.severity || 'thin'} ${className}`}
      title={`${story.gap.label} — ${story.sourceCount} outlets covering this story`}
    >
      <TriangleAlert size={10} aria-hidden="true" />
      {story.gap.label}
    </span>
  );
}

export function SectionHeader({ category, count, onViewAll, label }) {
  return (
    <header className="section-head">
      <div className="section-head-left">
        <span className="section-rule" aria-hidden="true" />
        <h2>{label || categoryLabel(category)}</h2>
        <span className="section-count">{count} {count === 1 ? 'story' : 'stories'}</span>
      </div>
      {onViewAll && (
        <button type="button" className="text-link" onClick={onViewAll}>
          View all <ArrowUpRight size={13} />
        </button>
      )}
    </header>
  );
}
