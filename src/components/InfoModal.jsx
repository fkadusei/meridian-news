import { useEffect, useRef } from 'react';
import { ArrowUpRight, Clock3, Globe2, Lock, Scale, Unlock, X } from 'lucide-react';

export default function InfoModal({ open, onClose, stats }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const returnFocus = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    returnFocus.current = document.activeElement;
    document.body.classList.add('modal-open');
    const timer = setTimeout(() => closeRef.current?.focus(), 40);
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = [...panelRef.current.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )].filter((element) => element.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(timer);
      document.body.classList.remove('modal-open');
      document.removeEventListener('keydown', onKeyDown);
      returnFocus.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-root">
      <div className="modal-scrim" onClick={onClose} aria-hidden="true" />
      <div className="info-modal" role="dialog" aria-modal="true" aria-labelledby="info-title" ref={panelRef}>
        <div className="modal-toolbar">
          <span className="eyebrow">About &amp; method</span>
          <button type="button" className="icon-button close-button" onClick={onClose} ref={closeRef} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="modal-scroll">
          <h1 id="info-title">One story. <em>Many newsrooms.</em></h1>
          <p className="modal-lede">
            Meridian is a reading layer over the world&apos;s news. We collect headlines from free and
            paid newsrooms, group the reports that describe the same event, and always surface a
            route that doesn&apos;t end at a paywall.
          </p>

          <div className="modal-feature-grid">
            <div>
              <span className="feature-icon"><Globe2 size={18} /></span>
              <h3>{stats?.feedsOk || 0} newsrooms</h3>
              <p>Across {stats?.articles || 0} recent articles from every inhabited continent, refreshed roughly every three minutes.</p>
            </div>
            <div>
              <span className="feature-icon"><Unlock size={18} /></span>
              <h3>Paywall-aware</h3>
              <p>We never lead with a locked link. Every story in the edition has at least one free source; paid outlets are listed for context.</p>
            </div>
            <div>
              <span className="feature-icon"><Scale size={18} /></span>
              <h3>Spectrum, not verdict</h3>
              <p>The coverage meter counts distinct outlets by approximate editorial lean — it is a map of who is talking, not a truth score.</p>
            </div>
            <div>
              <span className="feature-icon"><Clock3 size={18} /></span>
              <h3>Always current</h3>
              <p>The page listens for new editions and refreshes itself. Relative times update every thirty seconds.</p>
            </div>
          </div>

          <section className="modal-section">
            <h2>How a story gets here</h2>
            <ol className="method-list">
              <li><strong>Collect.</strong> We poll public RSS feeds from newsrooms such as the BBC, The Guardian, Al Jazeera, NPR, Reuters-alternatives, regional desks and specialist fashion titles.</li>
              <li><strong>Cluster.</strong> Headlines are compared by meaning-bearing words. Reports on the same event become one story with many sources — one story, not fifteen near-duplicates.</li>
              <li><strong>Rank.</strong> Stories rise by breadth of coverage, freshness and editorial weight. A story covered by ten independent newsrooms outranks a single report.</li>
              <li><strong>Open the door.</strong> The primary link always points to a free outlet. The coverage list shows paywalled versions too, labelled honestly.</li>
            </ol>
          </section>

          <section className="modal-section">
            <h2>About the spectrum</h2>
            <p>
              Left / lean left / center / lean right / right labels are approximate, adapted from
              publicly documented ratings such as AllSides and Ad Fontes, and applied at the outlet
              level. They are illustrative, not authoritative, and do not apply to individual
              journalists. A story&apos;s meter counts <em>outlets</em>, not articles, so a single
              outlet syndicating a piece cannot skew the picture.
            </p>
          </section>

          <section className="modal-section">
            <h2>About paywalls</h2>
            <p>
              Where a story is reported only by subscription outlets, we look for a comparable free
              report before featuring it. If no free report exists, the story is left out rather than
              offered as a dead end. Some free outlets still show a registration prompt; that is the
              publisher&apos;s call, not a Meridian paywall.
            </p>
          </section>

          <section className="modal-section">
            <h2>Credits &amp; limits</h2>
            <p>
              Headlines, summaries and images belong to their publishers and link back to the original
              reporting. Meridian is an independent project, not affiliated with Google News, Ground
              News or any listed outlet. Feeds change and can be blocked; if a source fails, the rest
              of the edition keeps publishing. Bias ratings are a rough orientation, not a substitute
              for reading widely.
            </p>
          </section>

          <footer className="modal-footer">
            <span>Built for readers, not subscribers.</span>
            <a className="button button-ink" href="/api/status" target="_blank" rel="noreferrer">
              View live source health <ArrowUpRight size={14} />
            </a>
          </footer>
        </div>
      </div>
    </div>
  );
}
