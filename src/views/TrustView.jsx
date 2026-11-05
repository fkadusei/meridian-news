import { useState } from 'react';
import { ArrowUpRight, Flag, Radio, Scale, ShieldCheck } from 'lucide-react';
import { allStories, biasBucket, initials } from '../lib.js';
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
  const byBias = sources.reduce((accumulator, source) => {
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
          event, and makes the shape of that coverage visible. Every story has a paywall-free way in.
        </p>
        <div className="trust-principles">
          <div><Radio size={17} /><strong>Aggregate, don&apos;t replace.</strong><span>We link to the original reporting. We don&apos;t republish articles.</span></div>
          <div><ShieldCheck size={17} /><strong>Open doors.</strong><span>Every story in the edition has at least one free source.</span></div>
          <div><Scale size={17} /><strong>Spectrum, not verdict.</strong><span>The meter shows who is covering a story, not what is true.</span></div>
        </div>
      </header>

      <section className="trust-section" id="methodology">
        <span className="eyebrow">Methodology</span>
        <h2>How an edition is made.</h2>
        <ol className="trust-method-list">
          <li><strong>Collect.</strong> We poll {payload.stats.feedsTotal} public RSS feeds — public broadcasters, wires, national desks, specialist titles and regional outlets. Articles older than 72 hours are dropped.</li>
          <li><strong>Cluster.</strong> Headlines are normalised into meaning-bearing words. Reports describing the same event become one story with many sources, not fifteen near-duplicates.</li>
          <li><strong>Rank.</strong> Breadth of coverage, freshness and editorial priority decide what rises to the front page.</li>
          <li><strong>Open the door.</strong> The lead link for every story points to a free outlet. Subscription sources are shown but never lead.</li>
          <li><strong>Refresh.</strong> The wire is rebuilt every few minutes. New editions arrive automatically.</li>
        </ol>
      </section>

      <section className="trust-section" id="spectrum">
        <span className="eyebrow">The spectrum</span>
        <h2>What the labels mean — and don&apos;t.</h2>
        <p>
          Left, lean left, centre, lean right and right are approximate outlet-level characterisations,
          adapted from publicly documented ratings such as AllSides and Ad Fontes. They are illustrative,
          not authoritative, and they do not describe individual journalists or every article an outlet
          publishes. The meter counts <em>outlets</em>, not articles, so one outlet cannot dominate a story.
        </p>
        <div className="trust-spectrum">
          <span><i className="legend-dot bias-left" /> {byBias.left || 0} left/lean-left</span>
          <span><i className="legend-dot bias-center" /> {byBias.center || 0} centre</span>
          <span><i className="legend-dot bias-right" /> {byBias.right || 0} right/lean-right</span>
        </div>
      </section>

      <section className="trust-section" id="sources">
        <span className="eyebrow">Sources</span>
        <h2>{sources.length} newsrooms in this edition.</h2>
        <p>Coverage is only as good as the room it comes from. Follow any desk or outlet from a story page to shape your own feed.</p>
        <div className="trust-source-grid">
          {sources.slice(0, 36).map((source) => (
            <div key={source.id} className="trust-source">
              <span className={`source-dot bias-${biasBucket(source.bias)}`}>{initials(source.name)}</span>
              <span>{source.name}</span>
              <span className={`trust-source-pay ${source.paywall === 'free' ? 'free' : ''}`}>{source.paywall === 'free' ? 'Free' : source.paywall}</span>
            </div>
          ))}
        </div>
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
