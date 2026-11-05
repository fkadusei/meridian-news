import { useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { categoryLabel, regionLabel, timeAgo } from '../lib.js';
import { CoverageMeter, SourceStack, StoryCard, StoryImage } from '../components/Bits.jsx';
import FollowButton from '../components/FollowButton.jsx';
import { REGIONS, REGION_BLURBS } from '../router.js';

export default function RegionView({ region, stories, onOpen, following, onToggleFollow, now }) {
  const meta = REGIONS.find((entry) => entry.id === region) || REGIONS[0];
  const sorted = useMemo(
    () => [...stories].sort((a, b) => b.sourceCount - a.sourceCount || new Date(b.updatedAt) - new Date(a.updatedAt)),
    [stories],
  );
  const lead = sorted[0];
  const rest = sorted.slice(1);

  return (
    <div className="shell category-view">
      <header className="category-head">
        <div className="category-head-main">
          <span className="eyebrow">Region <i>·</i> {sorted.length} stories</span>
          <h1>{regionLabel(region)}</h1>
          <p>{REGION_BLURBS[region] || 'Dispatches from across the region.'}</p>
        </div>
        <div className="category-head-side">
          <FollowButton
            active={following?.regions?.includes(region)}
            onToggle={() => onToggleFollow?.('regions', region)}
            label={meta.label}
          />
          <span className="category-live"><span className="live-dot" /> Updating live</span>
        </div>
      </header>

      {lead && (
        <article className="category-lead">
          <button type="button" className="category-lead-media" onClick={() => onOpen(lead)} aria-label={`Open coverage for ${lead.title}`}>
            <StoryImage key={lead.id} story={lead} eager />
          </button>
          <div className="category-lead-copy">
            <div className="kicker-row">
              <span className="kicker-live">{categoryLabel(lead.category)}</span>
              <span>{regionLabel(lead.region)}</span>
              <span className="kicker-sep">/</span>
              <span>{timeAgo(lead.updatedAt, now)}</span>
            </div>
            <h2><button type="button" onClick={() => onOpen(lead)}>{lead.title}</button></h2>
            {lead.summary && <p className="category-lead-dek">{lead.summary}</p>}
            <div className="category-lead-meta">
              <SourceStack sources={lead.sources} max={5} />
              <span>{lead.sourceCount} outlets</span>
              <CoverageMeter story={lead} showLabels />
            </div>
            <div className="lead-actions">
              <button type="button" className="button button-ghost" onClick={() => onOpen(lead)}>
                Compare coverage <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        </article>
      )}

      {rest.length > 0 ? (
        <div className="grid-3 category-grid">
          {rest.map((story) => <StoryCard key={story.id} story={story} onOpen={onOpen} />)}
        </div>
      ) : (
        <div className="empty-state tall"><h2>No stories from this region right now</h2><p>The wires update every few minutes.</p></div>
      )}
    </div>
  );
}
