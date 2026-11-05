import { useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowUpRight, Bookmark, BookmarkCheck, Check, Clock3, Flag, Share2, TriangleAlert,
} from 'lucide-react';
import {
  biasBucket, categoryLabel, getBestFreeArticle, initials, regionLabel, timeAgo,
} from '../lib.js';
import {
  CoverageGapBadge, CoverageMeter, FreePill, SourceRow, SourceStack, StoryImage,
} from '../components/Bits.jsx';
import FollowButton from '../components/FollowButton.jsx';
import ReportModal from '../components/ReportModal.jsx';

const SIDES = [
  { id: 'left', label: 'Left coverage', biases: ['left', 'lean-left'], note: 'Critical, progressive and labor-focused outlets.' },
  { id: 'center', label: 'Centre coverage', biases: ['center'], note: 'Wire services, public broadcasters and straight-news desks.' },
  { id: 'right', label: 'Right coverage', biases: ['lean-right', 'right'], note: 'Conservative, market-oriented and right-leaning outlets.' },
];

function SideColumn({ side, articles, gap }) {
  return (
    <div className={`side-column side-${side.id}`}>
      <div className="side-column-head">
        <span className={`legend-dot bias-${side.id === 'center' ? 'center' : side.id}`} />
        <h3>{side.label}</h3>
        <span>{articles.length}</span>
      </div>
      <p className="side-column-note">{side.note}</p>
      {articles.length > 0 ? (
        <div className="side-column-rows">
          {articles.slice(0, 6).map((article) => <SourceRow key={article.id} article={article} />)}
        </div>
      ) : (
        <p className="side-empty">
          <TriangleAlert size={12} /> {gap ? gap.label : 'No matching outlet in this edition.'}
        </p>
      )}
    </div>
  );
}

export default function StoryPage({
  story,
  related = [],
  saved,
  onSave,
  onBack,
  onOpen,
  following,
  onToggleFollow,
}) {
  const [copied, setCopied] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const freeArticle = getBestFreeArticle(story);
  const articles = story.articles || [];
  const shareUrl = `https://meridian210.com/story/${story.id}`;

  const grouped = useMemo(() => SIDES.map((side) => ({
    ...side,
    articles: articles.filter((article) => side.biases.includes(article.bias)),
  })), [articles]);

  const timeline = useMemo(
    () => [...articles].sort((a, b) => new Date(a.publishedAt) - new Date(b.publishedAt)),
    [articles],
  );
  const sourceChips = useMemo(() => {
    const seen = new Set();
    return (story.sources || []).filter((source) => {
      if (seen.has(source.id)) return false;
      seen.add(source.id);
      return true;
    }).slice(0, 8);
  }, [story.sources]);

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: story.title, url: shareUrl });
      else await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* cancelled */
    }
  };

  return (
    <div className="shell story-page">
      <div className="story-page-top">
        <button type="button" className="back-link" onClick={onBack}>
          <ArrowLeft size={14} /> Front page
        </button>
        <span className="story-page-top-meta">
          <Clock3 size={12} /> Updated {timeAgo(story.updatedAt)}
          <span>·</span>
          {story.sourceCount} newsrooms
        </span>
      </div>

      <header className="story-page-head">
        <div className="kicker-row">
          <span className="kicker-cat">{categoryLabel(story.category)}</span>
          <span className="kicker-sep">/</span>
          <span>{regionLabel(story.region)}</span>
          <span className="kicker-sep">/</span>
          <span>{timeAgo(story.publishedAt)}</span>
          {story.gap && <CoverageGapBadge story={story} />}
        </div>
        <h1>{story.title}</h1>
        {story.summary && <p className="story-page-dek">{story.summary}</p>}
        <div className="story-page-meta">
          <SourceStack sources={story.sources} max={5} />
          <span>{story.sourceCount} independent outlets</span>
          <FreePill count={story.freeCount} />
          <div className="story-page-actions">
            <button type="button" className="icon-button" onClick={onSave} aria-label={saved ? 'Remove saved story' : 'Save story'}>
              {saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
            </button>
            <button type="button" className="icon-button" onClick={share} aria-label="Share story">
              {copied ? <Check size={18} /> : <Share2 size={18} />}
            </button>
          </div>
        </div>
      </header>

      <figure className="story-page-hero">
        <StoryImage key={story.id} story={story} eager />
      </figure>

      <div className="story-page-grid">
        <article className="story-page-main">
          <div className="story-spectrum-panel">
            <div className="story-spectrum-head">
              <span className="eyebrow">Coverage spectrum</span>
              <span>{story.sourceCount} outlets</span>
            </div>
            <CoverageMeter story={story} showLabels />
            <p>Every dot is an independent newsroom. The meter counts outlets, not articles.</p>
          </div>

          {story.gap && (
            <div className="story-gap-callout">
              <TriangleAlert size={17} />
              <div>
                <strong>{story.gap.label}</strong>
                <p>
                  {story.sourceCount} outlets are covering this story, but the distribution is uneven.
                  Read the coverage below before forming a view.
                </p>
              </div>
            </div>
          )}

          <section className="story-side-coverage">
            <h2>How the spectrum is covering it</h2>
            <div className="side-columns">
              {grouped.map((side) => (
                <SideColumn key={side.id} side={side} articles={side.articles} gap={story.gap?.side === side.id ? story.gap : null} />
              ))}
            </div>
          </section>

          <section className="story-timeline-section">
            <h2>Coverage timeline</h2>
            <div className="coverage-timeline">
              {timeline.map((article) => (
                <a
                  key={article.id}
                  className="timeline-entry"
                  href={article.link}
                  target="_blank"
                  rel="noreferrer noopener"
                  title={`${article.sourceName} · ${new Date(article.publishedAt).toLocaleString()}`}
                >
                  <span className={`timeline-dot bias-${biasBucket(article.bias)}`} />
                  <span className="timeline-time">{timeAgo(article.publishedAt)}</span>
                  <span className="timeline-source">{article.sourceName}</span>
                </a>
              ))}
            </div>
            <p className="timeline-note">Reports ordered by publication time. Hover or tap a dot for the source.</p>
          </section>

          <div className="story-page-footer">
            <button type="button" className="text-link" onClick={() => setReportOpen(true)}>
              <Flag size={12} /> Report a broken link or label
            </button>
            <button type="button" className="text-link" onClick={onBack}>
              <ArrowLeft size={12} /> Back to the front page
            </button>
          </div>
        </article>

        <aside className="story-page-side">
          <div className="story-read-card">
            <span className="eyebrow"><Bookmark size={11} /> Paywall-free route</span>
            <h2>Read this story without a subscription</h2>
            <p>{story.freeCount} of {story.sourceCount} outlets covering this story are free to read. The primary link opens the original reporting.</p>
            {freeArticle && (
              <a className="button button-primary" href={freeArticle.link} target="_blank" rel="noreferrer noopener">
                Read free at {freeArticle.sourceName} <ArrowUpRight size={14} />
              </a>
            )}
          </div>

          <div className="story-follow-card">
            <span className="eyebrow">Make it yours</span>
            <div className="follow-row">
              <FollowButton
                active={following?.categories?.includes(story.category)}
                onToggle={() => onToggleFollow?.('categories', story.category)}
                label={categoryLabel(story.category)}
                compact
              />
              <FollowButton
                active={following?.regions?.includes(story.region)}
                onToggle={() => onToggleFollow?.('regions', story.region)}
                label={regionLabel(story.region)}
                compact
              />
            </div>
            <p>Follow this desk or region to shape your following feed.</p>
          </div>

          <div className="story-sources-card">
            <span className="eyebrow">Follow outlets</span>
            <div className="source-follow-list">
              {sourceChips.map((source) => (
                <div className="source-follow-item" key={source.id}>
                  <span className={`source-dot bias-${biasBucket(source.bias)}`}>{initials(source.name)}</span>
                  <span>{source.name}</span>
                  <FollowButton
                    compact
                    active={following?.sources?.includes(source.id)}
                    onToggle={() => onToggleFollow?.('sources', source.id)}
                    label={source.name}
                  />
                </div>
              ))}
            </div>
          </div>

          {related.length > 0 && (
            <div className="story-related">
              <div className="story-related-head">
                <span className="eyebrow">More from {categoryLabel(story.category)}</span>
              </div>
              {related.slice(0, 3).map((item) => (
                <button key={item.id} type="button" className="related-item" onClick={() => onOpen(item)}>
                  <span className="related-cat">{categoryLabel(item.category)}</span>
                  <span className="related-title">{item.title}</span>
                </button>
              ))}
            </div>
          )}
        </aside>
      </div>

      <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} storyId={story.id} storyUrl={shareUrl} />
    </div>
  );
}
