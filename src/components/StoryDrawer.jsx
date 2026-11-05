import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight, Bookmark, BookmarkCheck, Check, Info, Link2, Lock, Share2, Unlock, X,
} from 'lucide-react';
import {
  categoryLabel, getBestFreeLink, regionLabel, spectrum, timeAgo,
} from '../lib.js';
import { CoverageMeter, SourceRow, StoryImage } from './Bits.jsx';

export default function StoryDrawer({ story, onClose, onSave, isSaved, now }) {
  const drawerRef = useRef(null);
  const closeRef = useRef(null);
  const returnFocus = useRef(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!story) return undefined;
    returnFocus.current = document.activeElement;
    document.body.classList.add('drawer-open');
    const timer = setTimeout(() => closeRef.current?.focus(), 40);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !drawerRef.current) return;
      const focusable = [...drawerRef.current.querySelectorAll(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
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
      document.body.classList.remove('drawer-open');
      document.removeEventListener('keydown', onKeyDown);
      returnFocus.current?.focus?.();
    };
  }, [story?.id, onClose]);

  useEffect(() => {
    setCopied(false);
  }, [story?.id]);

  if (!story) return null;

  const freeArticles = story.articles.filter((article) => article.free);
  const lockedArticles = story.articles.filter((article) => !article.free);
  const lockedSourceCount = Math.max(0, story.sourceCount - story.freeCount);
  const best = freeArticles[0];
  const spectrumData = spectrum(story);
  const saved = isSaved(story.id);

  const share = async () => {
    const url = getBestFreeLink(story);
    if (!url) return;
    try {
      if (navigator.share) {
        await navigator.share({ title: story.title, url });
      } else {
        await navigator.clipboard.writeText(url);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* sharing cancelled */
    }
  };

  return (
    <div className="drawer-root">
      <div className="drawer-scrim" onClick={onClose} aria-hidden="true" />
      <aside
        className="drawer"
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-headline"
      >
        <div className="drawer-toolbar">
          <span className="drawer-toolbar-label">
            Coverage dossier <i>·</i> {story.sourceCount} outlets
          </span>
          <div className="drawer-tools">
            <button
              type="button"
              className="icon-button"
              onClick={() => onSave(story)}
              aria-pressed={saved}
              aria-label={saved ? 'Remove from saved stories' : 'Save story'}
              title={saved ? 'Saved' : 'Save for later'}
            >
              {saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
            </button>
            <button type="button" className="icon-button" onClick={share} aria-label="Share story" title="Share">
              {copied ? <Check size={18} /> : <Share2 size={18} />}
            </button>
            <button type="button" className="icon-button close-button" onClick={onClose} ref={closeRef} aria-label="Close coverage">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="drawer-scroll">
          <div className="drawer-media">
            <StoryImage key={story.id} story={story} eager />
          </div>

          <div className="drawer-content">
            <div className="kicker-row">
              <span className="kicker-cat">{categoryLabel(story.category)}</span>
              <span className="kicker-sep">/</span>
              <span>{regionLabel(story.region)}</span>
              <span className="kicker-sep">/</span>
              <span>{timeAgo(story.publishedAt, now)}</span>
            </div>

            <h2 id="drawer-headline" className="drawer-headline">{story.title}</h2>
            {story.summary && <p className="drawer-dek">{story.summary}</p>}

            <div className="spectrum-panel">
              <div className="spectrum-head">
                <h3><Info size={14} /> Coverage spectrum</h3>
                <span>{story.sourceCount} {story.sourceCount === 1 ? 'outlet' : 'outlets'}</span>
              </div>
              <div className="spectrum-meter">
                <CoverageMeter story={story} showLabels />
              </div>
              <p className="spectrum-note">
                {story.sourceCount > 1
                  ? `${spectrumData.counts.left} from the left, ${spectrumData.counts.center} center, ${spectrumData.counts.right} from the right. Labels are illustrative estimates, not a verdict.`
                  : 'One outlet is reporting this so far. We will group more coverage as it lands.'}
              </p>
            </div>

            <div className="free-read-box">
              <div className="free-read-copy">
                <span className="eyebrow"><Unlock size={11} /> Paywall-free route</span>
                <h3>Read this story without a subscription</h3>
                <p>
                  {story.freeCount} of {story.sourceCount} outlets covering this story are free to read.
                  {lockedSourceCount > 0 ? ` We also list ${lockedSourceCount} paywalled ${lockedSourceCount === 1 ? 'outlet' : 'outlets'} so you can see the full picture.` : ''}
                </p>
              </div>
              {best && (
                <a className="button button-primary" href={best.link} target="_blank" rel="noreferrer noopener">
                  Read free at {best.sourceName} <ArrowUpRight size={15} />
                </a>
              )}
            </div>

            <section className="coverage-list" aria-labelledby="coverage-list-title">
              <div className="coverage-list-head">
                <h3 id="coverage-list-title">All coverage</h3>
                <span>{story.freeCount} free · {lockedSourceCount} paywalled</span>
              </div>
              <p className="coverage-list-note">Free sources appear first. Every story on Meridian has at least one.</p>

              <h4 className="coverage-group-title"><Unlock size={12} /> Free to read</h4>
              <div className="coverage-rows">
                {freeArticles.map((article) => <SourceRow key={article.id} article={article} />)}
              </div>

              {lockedArticles.length > 0 && (
                <>
                  <h4 className="coverage-group-title locked"><Lock size={12} /> Also covering · subscription</h4>
                  <div className="coverage-rows">
                    {lockedArticles.map((article) => <SourceRow key={article.id} article={article} />)}
                  </div>
                </>
              )}
            </section>

            <footer className="drawer-foot">
              <p>
                Meridian groups reports on the same event from independent newsrooms. Links open the
                original publisher; we never republish full articles.
              </p>
              <button type="button" className="text-link" onClick={onClose}>
                <Link2 size={13} /> Back to the front page
              </button>
            </footer>
          </div>
        </div>

        {best && (
          <div className="drawer-sticky">
            <span>{story.freeCount} free {story.freeCount === 1 ? 'source' : 'sources'}</span>
            <a className="button button-primary" href={best.link} target="_blank" rel="noreferrer noopener">
              Read free <ArrowUpRight size={14} />
            </a>
          </div>
        )}
      </aside>
    </div>
  );
}
