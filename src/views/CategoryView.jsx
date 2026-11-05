import { useMemo, useState } from 'react';
import { ArrowUpRight, Radio } from 'lucide-react';
import {
  CATEGORY_META, CATEGORY_ORDER, categoryLabel, getBestFreeArticle, regionLabel, timeAgo,
} from '../lib.js';
import { CoverageMeter, FreePill, SourceStack, StoryCard, StoryImage } from '../components/Bits.jsx';
import FollowButton from '../components/FollowButton.jsx';

export default function CategoryView({ section, onOpen, now, following, onToggleFollow }) {
  const [sort, setSort] = useState('coverage');
  const stories = useMemo(() => {
    const list = [...(section?.stories || [])];
    if (sort === 'recent') list.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    else list.sort((a, b) => b.sourceCount - a.sourceCount || new Date(b.updatedAt) - new Date(a.updatedAt));
    return list;
  }, [section, sort]);

  if (!section) return null;
  const meta = CATEGORY_META[section.id] || { label: categoryLabel(section.id), blurb: '' };
  const index = String(CATEGORY_ORDER.indexOf(section.id) + 1).padStart(2, '0');
  const lead = stories[0];
  const rest = stories.slice(1);
  const freeArticle = lead ? getBestFreeArticle(lead) : null;
  const freeLink = freeArticle?.link || null;

  return (
    <div className="shell category-view">
      <header className="category-head">
        <div className="category-head-main">
          <span className="eyebrow">Section {index} <i>·</i> {section.count} stories</span>
          <h1>{meta.label}</h1>
          <p>{meta.blurb}</p>
        </div>
        <div className="category-head-side">
          <FollowButton
            active={following?.categories?.includes(section.id)}
            onToggle={() => onToggleFollow?.('categories', section.id)}
            label={meta.label}
          />
          <div className="sort-toggle" role="group" aria-label="Sort stories">
            <button type="button" className={sort === 'coverage' ? 'is-active' : ''} onClick={() => setSort('coverage')}>
              Most covered
            </button>
            <button type="button" className={sort === 'recent' ? 'is-active' : ''} onClick={() => setSort('recent')}>
              Most recent
            </button>
          </div>
          <span className="category-live"><span className="live-dot" /> Updating live</span>
        </div>
      </header>

      {lead ? (
        <article className="category-lead">
          <button type="button" className="category-lead-media" onClick={() => onOpen(lead)} aria-label={`Open coverage for ${lead.title}`}>
            <StoryImage key={lead.id} story={lead} eager />
          </button>
          <div className="category-lead-copy">
            <div className="kicker-row">
              <span className="kicker-live"><Radio size={11} /> {categoryLabel(lead.category)}</span>
              <span>{regionLabel(lead.region)}</span>
              <span className="kicker-sep">/</span>
              <span>{timeAgo(lead.publishedAt, now)}</span>
              <FreePill count={lead.freeCount} />
            </div>
            <h2><button type="button" onClick={() => onOpen(lead)}>{lead.title}</button></h2>
            {lead.summary && <p className="category-lead-dek">{lead.summary}</p>}
            <div className="category-lead-meta">
              <SourceStack sources={lead.sources} max={5} />
              <span>{lead.sourceCount} outlets</span>
              <CoverageMeter story={lead} showLabels />
            </div>
            <div className="lead-actions">
              {freeLink && (
                <a className="button button-primary" href={freeLink} target="_blank" rel="noreferrer noopener">
                  Read free at {freeArticle.sourceName} <ArrowUpRight size={15} />
                </a>
              )}
              <button type="button" className="button button-ghost" onClick={() => onOpen(lead)}>
                Compare coverage
              </button>
            </div>
          </div>
        </article>
      ) : (
        <div className="empty-state">
          <h2>No fresh stories in this section</h2>
          <p>The wires are quiet here right now. The page refreshes automatically.</p>
        </div>
      )}

      {rest.length > 0 && (
        <div className="grid-3 category-grid">
          {rest.map((story) => <StoryCard key={story.id} story={story} onOpen={onOpen} />)}
        </div>
      )}
    </div>
  );
}
