import { ArrowLeft, ArrowUpRight, Info, TriangleAlert } from 'lucide-react';
import { categoryLabel, regionLabel, timeAgo } from '../lib.js';
import { CoverageGapBadge, CoverageMeter, SourceStack } from '../components/Bits.jsx';

function pct(part, total) {
  return total ? Math.round((part / total) * 100) : 0;
}

export default function CoverageReportView({ payload, onOpen, onAbout, onHome, now }) {
  const insights = payload.insights || {};
  const mix = insights.mix || { left: 0, center: 0, right: 0 };
  const total = mix.left + mix.center + mix.right || 1;
  const gaps = insights.gapStories || [];

  return (
    <div className="shell coverage-report">
      <button type="button" className="back-link" onClick={onHome}><ArrowLeft size={14} /> Front page</button>
      <header className="coverage-report-head">
        <span className="eyebrow">The coverage report <i>·</i> {timeAgo(payload.generatedAt, now)}</span>
        <h1>See the whole room.</h1>
        <p>
          Meridian measures the shape of coverage, not the truth of a story. These are the gaps worth
          noticing across today&apos;s edition — and the desk that can help you fill them.
        </p>
        <div className="coverage-report-stats">
          <div><strong>{payload.sources}</strong><span>outlets on the wire</span></div>
          <div><strong>{payload.stats.stories}</strong><span>clustered stories</span></div>
          <div><strong>{gaps.length}</strong><span>coverage gaps flagged</span></div>
          <div><strong>{payload.stats.freeShare}%</strong><span>links paywall-free</span></div>
        </div>
      </header>

      <section className="report-mix-panel">
        <div className="report-mix-copy">
          <span className="eyebrow">The edition in one bar</span>
          <h2>{pct(mix.left, total)}% left · {pct(mix.center, total)}% centre · {pct(mix.right, total)}% right</h2>
          <p>
            Each segment counts independent outlets covering the stories on this front page. It is a
            map of who is talking, with all the limits that implies.
          </p>
          <button type="button" className="text-link" onClick={onAbout}><Info size={12} /> How we measure the spectrum</button>
        </div>
        <div className="report-mix-meter">
          <div className="mix-bar">
            <span className="meter-seg meter-left" style={{ width: `${pct(mix.left, total)}%` }} />
            <span className="meter-seg meter-center" style={{ width: `${pct(mix.center, total)}%` }} />
            <span className="meter-seg meter-right" style={{ width: `${pct(mix.right, total)}%` }} />
          </div>
          <div className="mix-legend">
            <span><i className="legend-dot bias-left" /> {mix.left} left mentions</span>
            <span><i className="legend-dot bias-center" /> {mix.center} centre</span>
            <span><i className="legend-dot bias-right" /> {mix.right} right</span>
          </div>
        </div>
      </section>

      <section className="report-gaps">
        <header className="section-head">
          <div className="section-head-left">
            <span className="section-rule" aria-hidden="true" />
            <h2>Coverage gaps</h2>
            <span className="section-count">{gaps.length} flagged</span>
          </div>
        </header>
        <p className="report-gaps-lede">
          Stories with at least five outlets where one side of the spectrum is absent or thin.
          Reading the full dossier is the antidote.
        </p>

        {gaps.length > 0 ? (
          <div className="gap-report-list">
            {gaps.map((story, index) => (
              <article className="gap-report-item" key={story.id}>
                <span className="gap-report-rank">{String(index + 1).padStart(2, '0')}</span>
                <div className="gap-report-body">
                  <div className="kicker-row">
                    <span className="kicker-cat">{categoryLabel(story.category)}</span>
                    <span className="kicker-sep">/</span>
                    <span>{regionLabel(story.region)}</span>
                    <span className="kicker-sep">/</span>
                    <span>{timeAgo(story.updatedAt, now)}</span>
                    {story.gap && <CoverageGapBadge story={story} />}
                  </div>
                  <h3><button type="button" onClick={() => onOpen(story)}>{story.title}</button></h3>
                  <div className="gap-report-meta">
                    <SourceStack sources={story.sources} max={4} />
                    <span>{story.sourceCount} outlets</span>
                    <CoverageMeter story={story} />
                  </div>
                </div>
                <button type="button" className="gap-report-open" onClick={() => onOpen(story)} aria-label={`Open coverage for ${story.title}`}>
                  <ArrowUpRight size={16} />
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state"><TriangleAlert size={26} /><h2>No strong gaps flagged right now</h2><p>The wires are relatively balanced in this edition.</p></div>
        )}
      </section>
    </div>
  );
}
