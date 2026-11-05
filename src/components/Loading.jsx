import { MeridianMark } from './Bits.jsx';

export function BootScreen({ feeds = 0, error = null, onRetry }) {
  return (
    <div className="boot-screen">
      <div className="boot-inner">
        <div className="boot-mark"><MeridianMark size={56} /></div>
        <span className="eyebrow">Meridian</span>
        <h1>{error ? 'The wire is quiet.' : 'Assembling today’s edition'}</h1>
        {error ? (
          <>
            <p>{error}</p>
            <button type="button" className="button button-ink" onClick={onRetry}>Try again</button>
          </>
        ) : (
          <>
            <p>Polling {feeds || 'the world’s'} newsrooms, grouping the day’s stories, checking every paywall.</p>
            <div className="boot-bar" role="progressbar" aria-label="Loading the edition"><span /></div>
            <span className="boot-note">This usually takes 20–50 seconds on a cold start.</span>
          </>
        )}
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="skeleton-page" aria-hidden="true">
      <div className="skeleton-topbar" />
      <div className="shell skeleton-masthead">
        <div className="skeleton-line w-220 h-42" />
        <div className="skeleton-line w-320 h-36" />
      </div>
      <div className="shell skeleton-hero">
        <div className="skeleton-media" />
        <div className="skeleton-copy">
          <div className="skeleton-line w-90 h-12" />
          <div className="skeleton-line w-full h-54" />
          <div className="skeleton-line w-80 h-54" />
          <div className="skeleton-line w-full h-18" />
          <div className="skeleton-line w-70 h-18" />
          <div className="skeleton-line w-180 h-34" />
        </div>
      </div>
      <div className="shell skeleton-grid">
        {Array.from({ length: 3 }).map((_, index) => (
          <div className="skeleton-card" key={index}>
            <div className="skeleton-media small" />
            <div className="skeleton-line w-40 h-10" />
            <div className="skeleton-line w-full h-22" />
            <div className="skeleton-line w-80 h-22" />
          </div>
        ))}
      </div>
    </div>
  );
}
