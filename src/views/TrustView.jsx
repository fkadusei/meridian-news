import { useState } from 'react';
import { ArrowUpRight, Flag, Radio, Scale, ShieldCheck } from 'lucide-react';
import { BIAS_LABELS, allStories, biasBucket, initials } from '../lib.js';

const OWNER_LABELS = {
  public: 'Public broadcaster',
  state: 'State-owned',
  official: 'Official source',
};

const BIAS_ORDER = ['left', 'lean-left', 'center', 'lean-right', 'right'];
import ReportModal from '../components/ReportModal.jsx';

export default function TrustView({ payload, onHome }) {
  const [reportOpen, setReportOpen] = useState(false);
  const stories = allStories(payload);
  const sources = [];
  const seen = new Set();
  for (const story of stories) {
    for (const source of story.sources || []) {
      if (seen.has(source.id)) continue;
      seen.add(source.id);
      sources.push(source);
    }
  }
  const directory = payload.directory || sources;
  const [biasFilter, setBiasFilter] = useState('all');
  const shownDirectory = biasFilter === 'all' ? directory : directory.filter((source) => source.bias === biasFilter);
  const byBias = directory.reduce((accumulator, source) => {
    const bucket = biasBucket(source.bias);
    accumulator[bucket] = (accumulator[bucket] || 0) + 1;
    return accumulator;
  }, {});

  return (
    <div className="shell trust-page">
      <button type="button" className="back-link" onClick={onHome}>← Front page</button>
      <header className="trust-head">
        <span className="eyebrow">About Meridian</span>
        <h1>A reading layer for a very loud world.</h1>
        <p>
          Meridian collects public headlines from independent newsrooms, groups reports of the same
          event, and makes the shape of that coverage visible. Every outlet is free to read: no subscriptions, no paywalls.
        </p>
        <div className="trust-principles">
          <div><Radio size={17} /><strong>Aggregate, don&apos;t replace.</strong><span>We link to the original reporting. We don&apos;t republish articles.</span></div>
          <div><ShieldCheck size={17} /><strong>Open doors.</strong><span>We only list outlets you can read without a subscription.</span></div>
          <div><Scale size={17} /><strong>Spectrum, not verdict.</strong><span>The meter shows who is covering a story, not what is true.</span></div>
        </div>
      </header>

      <section className="trust-section" id="methodology">
        <span className="eyebrow">Methodology</span>
        <h2>How an edition is made.</h2>
        <ol className="trust-method-list">
          <li><strong>Collect.</strong> We poll {payload.stats.feedsTotal} public RSS feeds — public broadcasters, wires, national desks, specialist titles and regional outlets. Articles older than 72 hours are dropped.</li>
          <li><strong>Cluster.</strong> Headlines are normalised into meaning-bearing words. Reports describing the same event become one story with many sources, not fifteen near-duplicates.</li>
          <li><strong>Summarise.</strong> When two or more outlets cover a story, an AI model (Anthropic&apos;s Claude) reads all of their headlines and writes a short, neutral summary using only the facts they agree on. Disputed claims are attributed or left out.</li>
          <li><strong>Rank.</strong> Breadth of coverage, freshness and editorial priority decide what rises to the front page.</li>
          <li><strong>No paywalls.</strong> Meridian only reads outlets that are free to read. Paywalled and metered sites are left out entirely.</li>
          <li><strong>Refresh.</strong> The wire is rebuilt every few minutes. New editions arrive automatically.</li>
        </ol>
      </section>

      <section className="trust-section" id="spectrum">
        <span className="eyebrow">The spectrum</span>
        <h2>What the labels mean — and don&apos;t.</h2>
        <p>
          Every outlet gets one of five labels: left, lean left, centre, lean right or right. The
          labels are Meridian&apos;s own judgment of an outlet&apos;s overall story selection and framing,
          checked against public, independent media-bias ratings. Outlets outside the US are placed on
          the same US scale so they can be compared on one meter, and each one shows its home country.
          Labels describe outlets, not individual journalists or every article. The meter counts
          <em> outlets</em>, not articles, so one outlet cannot dominate a story.
        </p>
        <p>
          Ownership matters as much as lean. Outlets funded or run by a government are tagged
          <strong> public broadcaster</strong> (independent by charter, such as the BBC or NPR),
          <strong> state-owned</strong> (no strong independence guarantee, such as Al Jazeera) or
          <strong> official source</strong> (a government body&apos;s own news, such as UN News).
        </p>
        <div className="trust-spectrum">
          <span><i className="legend-dot bias-left" /> {byBias.left || 0} left/lean-left</span>
          <span><i className="legend-dot bias-center" /> {byBias.center || 0} centre</span>
          <span><i className="legend-dot bias-right" /> {byBias.right || 0} right/lean-right</span>
        </div>
      </section>

      <section className="trust-section" id="sources">
        <span className="eyebrow">Sources</span>
        <h2>{directory.length} free newsrooms, and why each is labelled the way it is.</h2>
        <p>Think a label is wrong? Use &ldquo;Report a problem&rdquo; below and choose &ldquo;Bias label&rdquo;.</p>
        <div className="trust-filter" role="group" aria-label="Filter outlets by lean">
          {['all', ...BIAS_ORDER].map((bias) => (
            <button
              key={bias}
              type="button"
              className={biasFilter === bias ? 'is-active' : ''}
              aria-pressed={biasFilter === bias}
              onClick={() => setBiasFilter(bias)}
            >
              {bias === 'all' ? 'All' : BIAS_LABELS[bias]}
              <span>{bias === 'all' ? directory.length : directory.filter((source) => source.bias === bias).length}</span>
            </button>
          ))}
        </div>
        <ul className="trust-directory">
          {shownDirectory.map((source) => (
            <li key={source.id} className="trust-outlet">
              <span className={`source-dot bias-${biasBucket(source.bias)}`}>{initials(source.name)}</span>
              <div>
                <div className="trust-outlet-head">
                  <a href={source.site} target="_blank" rel="noreferrer">{source.name}</a>
                  <span className={`trust-outlet-bias bias-text-${biasBucket(source.bias)}`}>{BIAS_LABELS[source.bias] || 'Center'}</span>
                  {source.owner && <span className="trust-outlet-owner">{OWNER_LABELS[source.owner]}</span>}
                </div>
                <p>{source.country ? `${source.country}. ` : ''}{source.note}</p>
              </div>
            </li>
          ))}
        </ul>
        <a className="text-link" href="/api/status" target="_blank" rel="noreferrer">Live source health <ArrowUpRight size={12} /></a>
      </section>

      <section className="trust-section" id="corrections">
        <span className="eyebrow">Corrections</span>
        <h2>Something wrong? Tell us.</h2>
        <p>
          Feeds break, paywalls move, and labels age. If a link is dead, a story is mis-clustered or an
          outlet label looks wrong, send a note. Reports are reviewed by the desk before the next edition.
        </p>
        <button type="button" className="button button-ink" onClick={() => setReportOpen(true)}>
          <Flag size={14} /> Report a problem
        </button>
      </section>

      <section className="trust-section trust-credits">
        <span className="eyebrow">Credits</span>
        <p>
          Headlines, summaries and images belong to their publishers and link to the original reporting.
          Meridian is an independent reading project, built with React, Cloudflare Workers and public RSS.
         
        </p>
      </section>

      <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  );
}
