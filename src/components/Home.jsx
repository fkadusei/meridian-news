import { ArrowUpRight, Clock3, Globe2, Unlock } from 'lucide-react';
import { CATEGORY_META } from '../lib.js';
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

export default function Home({ payload, onOpen, onCategory, onAbout, now }) {
  const { sections, topStories, latest, mostCovered, stats } = payload;
  return (
    <>
      <Hero topStories={topStories} latest={latest} stats={stats} onOpen={onOpen} onAbout={onAbout} now={now} />
      <MostCovered stories={mostCovered} now={now} onOpen={onOpen} />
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
