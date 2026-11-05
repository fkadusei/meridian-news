import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';

export default function ReportModal({ open, onClose, storyId = '', storyUrl = '' }) {
  const [type, setType] = useState('broken-link');
  const [message, setMessage] = useState('');
  const [state, setState] = useState('idle');

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    document.body.classList.add('modal-open');
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('modal-open');
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const submit = async (event) => {
    event.preventDefault();
    if (message.trim().length < 5) return;
    setState('sending');
    try {
      const response = await fetch('/api/report', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type, message, storyId, url: storyUrl }),
      });
      if (!response.ok) throw new Error('Report failed');
      setState('sent');
      setMessage('');
    } catch {
      setState('error');
    }
  };

  return (
    <div className="modal-root">
      <div className="modal-scrim" onClick={onClose} aria-hidden="true" />
      <div className="info-modal report-modal" role="dialog" aria-modal="true" aria-labelledby="report-title">
        <div className="modal-toolbar">
          <span className="eyebrow">Corrections</span>
          <button type="button" className="icon-button close-button" onClick={onClose} aria-label="Close report form">
            <X size={20} />
          </button>
        </div>
        <div className="modal-scroll report-scroll">
          {state === 'sent' ? (
            <div className="report-success">
              <Check size={26} />
              <h1 id="report-title">Report received.</h1>
              <p>Thank you — the Meridian desk reviews source, link and label reports before the next edition.</p>
              <button type="button" className="button button-ink" onClick={onClose}>Close</button>
            </div>
          ) : (
            <form onSubmit={submit}>
              <span className="eyebrow">Help keep the record accurate</span>
              <h1 id="report-title">Report a problem.</h1>
              <p className="report-lede">Broken link, wrong outlet, or a bias label that looks off? Tell us what you see.</p>
              <label className="report-field">
                <span>What is wrong?</span>
                <select value={type} onChange={(event) => setType(event.target.value)}>
                  <option value="broken-link">Broken or paywalled link</option>
                  <option value="wrong-source">Wrong source or duplicated story</option>
                  <option value="bias-label">Bias label looks wrong</option>
                  <option value="other">Something else</option>
                </select>
              </label>
              {storyId && <p className="report-context">Story reference: <code>{storyId}</code></p>}
              <label className="report-field">
                <span>Details</span>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="What should we check?"
                  required
                  minLength={5}
                  maxLength={2000}
                />
              </label>
              {state === 'error' && <p className="report-error">Could not send the report. Please try again.</p>}
              <div className="report-actions">
                <button type="button" className="button button-ghost" onClick={onClose}>Cancel</button>
                <button type="submit" className="button button-ink" disabled={state === 'sending' || message.trim().length < 5}>
                  {state === 'sending' ? 'Sending…' : 'Send report'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
