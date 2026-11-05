import { ArrowRight, ArrowUpRight, Clock3, Globe2, Sparkles, Unlock, X } from 'lucide-react';
import { CATEGORY_META, categoryLabel, timeAgo } from '../lib.js';
import { REGIONS } from '../router.js';
import { SectionHeader, StoryCard } from './Bits.jsx';
import Hero from './Hero.jsx';
import MostCovered from './MostCovered.jsx';

export function ManifestoBand({ stats, onAbout }) {
  return (
    <section className="manifesto">
      <div className="shell manifesto-inner">
        <div className="manifesto-copy">
          <span className="eyebrow">The Meridian promise</span>
          <h2>Every story has a <em>free door.</em></h2>
          <p>
            We scan the world&apos;s newsrooms every few minutes, group the reports that describe the
            same event, and make sure there is always a way to read it without hitting a paywall.
          </p>
          <button type="button" className="button button-ink" onClick={onAbout}>
            How Meridian works <ArrowUpRight size={15} />
          </button>
        </div>
        <div className="manifesto-stats">
          <div>
            <Globe2 size={17} />
            <strong>{stats?.feedsOk || 0}</strong>
            <span>newsrooms on the wire</span>
          </div>
          <div>
            <Clock3 size={17} />
            <strong>3 min</strong>
            <span>headline refresh cycle</span>
          </div>
          <div>
            <Unlock size={17} />
            <strong>{stats?.freeShare || 0}%</strong>
            <span>links free to read</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function SinceLastVisit({ since, onOpen, onDismiss, now }) {
  if (!since?.stories?.length) return null;
  return (
    <section className="since-visit shell" aria-label="Since your last visit">
      <div className="since-visit-head">
        <span className="eyebrow"><Sparkles size={11} /> Since your last visit</span>
        <span className="since-visit-count">{since.count} new {since.count === 1 ? 'story' : 'stories'}</span>
        <button type="button" className="icon-button since-dismiss" onClick={onDismiss} aria-label="Dismiss briefing">
          <X size={14} />
        </button>
      </div>
      <div className="since-visit-items">
        {since.stories.slice(0, 3).map((story) => (
          <button key={story.id} type="button" className="since-visit-item" onClick={() => onOpen(story)}>
            <span className="since-visit-time">{timeAgo(story.updatedAt, now)}</span>
            <span className="since-visit-title">{story.title}</span>
            <span className="since-visit-cat">{categoryLabel(story.category)}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function RegionBar({ onRegion, onBrief, onCoverage }) {
  return (
    <nav className="region-bar shell" aria-label="Explore by region">
      <span className="region-bar-label"><Globe2 size={12} /> Regions</span>
      {REGIONS.slice(1).map((region) => (
        <button key={region.id} type="button" className="region-chip" onClick={() => onRegion(region.id)}>
          {region.label}
        </button>
      ))}
      <span className="region-bar-spacer" />
      <button type="button" className="region-brief-link" onClick={onBrief}>The Brief <ArrowRight size={11} /></button>
      <button type="button" className="region-brief-link" onClick={onCoverage}>Coverage report <ArrowRight size={11} /></button>
    </nav>
  );
}

function CoverageGaps({ stories, onOpen, onCoverage }) {
  if (!stories?.length) return null;
  return (
    <section className="coverage-gaps shell">
      <header className="section-head">
        <div className="section-head-left">
          <span className="section-rule" aria-hidden="true" />
          <h2>Coverage gaps</h2>
          <span className="section-count">{stories.length} flagged</span>
        </div>
        <button type="button" className="text-link" onClick={onCoverage}>Full report <ArrowUpRight size={13} /></button>
      </header>
      <div className="gap-strip">
        {stories.slice(0, 3).map((story) => (
          <button key={story.id} type="button" className="gap-strip-item" onClick={() => onOpen(story)}>
            <span className="kicker-cat">{categoryLabel(story.category)}</span>
            <h3>{story.title}</h3>
            <div className="gap-strip-meta">
              <span className={`gap-side side-${story.gap?.side || 'center'}`}>{story.gap?.label}</span>
              <span>{story.sourceCount} outlets</span>
              <ArrowRight size={13} />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

export default function Home({ payload, onOpen, onCategory, onAbout, now, onRegion, onCoverage, onBrief, since, onDismissSince }) {
  const { sections, topStories, latest, mostCovered, stats, insights } = payload;
  return (
    <>
      <SinceLastVisit since={since} onOpen={onOpen} onDismiss={onDismissSince} now={now} />
      <RegionBar onRegion={onRegion} onBrief={onBrief} onCoverage={onCoverage} />
      <Hero topStories={topStories} latest={latest} stats={stats} onOpen={onOpen} onAbout={onCoverage} now={now} />
      <MostCovered stories={mostCovered} now={now} onOpen={onOpen} />
      {insights?.gapStories?.length > 0 && (
        <CoverageGaps stories={insights.gapStories} onOpen={onOpen} onCoverage={onCoverage} />
      )}
      <ManifestoBand stats={stats} onAbout={onAbout} />

      <div className="shell sections">
        {sections.map((section) => (
          <section className="news-section" key={section.id} aria-labelledby={`section-${section.id}`}>
            <SectionHeader
              category={section.id}
              label={<span id={`section-${section.id}`}>{CATEGORY_META[section.id]?.label}</span>}
              count={section.count}
              onViewAll={() => onCategory(section.id)}
            />
            <div className="grid-3">
              {section.stories.slice(0, 3).map((story) => (
                <StoryCard key={story.id} story={story} onOpen={onOpen} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
