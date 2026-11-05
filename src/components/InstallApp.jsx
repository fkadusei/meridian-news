import { useEffect, useRef, useState } from 'react';
import { MonitorDown, Share, Smartphone, X } from 'lucide-react';
import { MeridianMark } from './Bits.jsx';

function PhoneDownloadIcon({ size = 19 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="6.2" y="2.4" width="11.6" height="19.2" rx="2.8" />
      <path d="M12 6.8v5.6" />
      <path d="m9.7 10.3 2.3 2.3 2.3-2.3" />
      <path d="M9.3 18.4h5.4" />
    </svg>
  );
}

function isStandalone() {
  return window.matchMedia?.('(display-mode: standalone)').matches
    || window.matchMedia?.('(display-mode: window-controls-overlay)').matches
    || window.navigator.standalone === true;
}

export default function InstallApp() {
  const [prompt, setPrompt] = useState(null);
  const [installed, setInstalled] = useState(() => isStandalone());
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const closeRef = useRef(null);
  const panelRef = useRef(null);
  const returnFocus = useRef(null);

  useEffect(() => {
    const onPrompt = (event) => {
      event.preventDefault();
      setPrompt(event);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPrompt(null);
      setOpen(false);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    returnFocus.current = document.activeElement;
    document.body.classList.add('modal-open');
    const timer = setTimeout(() => closeRef.current?.focus(), 40);
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        return;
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
  }, [open]);

  if (installed) return null;

  const install = async () => {
    if (!prompt) {
      setOpen(true);
      return;
    }
    setBusy(true);
    try {
      prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice?.outcome === 'accepted') setInstalled(true);
    } catch {
      setOpen(true);
    } finally {
      setPrompt(null);
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="icon-button install-button"
        onClick={install}
        disabled={busy}
        aria-label="Install Meridian app"
        title="Install Meridian app"
      >
        <PhoneDownloadIcon />
        <span className="install-dot" aria-hidden="true" />
      </button>

      {open && (
        <div className="modal-root">
          <div className="modal-scrim" onClick={() => setOpen(false)} aria-hidden="true" />
          <div
            className="info-modal install-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-title"
            ref={panelRef}
          >
            <div className="modal-toolbar">
              <span className="eyebrow">Meridian app</span>
              <button
                type="button"
                className="icon-button close-button"
                onClick={() => setOpen(false)}
                ref={closeRef}
                aria-label="Close install instructions"
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-scroll install-scroll">
              <div className="install-hero">
                <MeridianMark size={54} />
                <div>
                  <h1 id="install-title">Meridian, one tap away.</h1>
                  <p>Install the reader on your home screen. It opens full-screen, remembers your saved stories, and keeps the last edition available offline.</p>
                </div>
              </div>

              <div className="install-steps">
                <div className="install-step">
                  <span className="install-step-icon"><Smartphone size={17} /></span>
                  <div>
                    <h3>iPhone or iPad</h3>
                    <p>In Safari, tap <Share size={12} /> Share, then choose <strong>Add to Home Screen</strong>.</p>
                  </div>
                </div>
                <div className="install-step">
                  <span className="install-step-icon"><Smartphone size={17} /></span>
                  <div>
                    <h3>Android</h3>
                    <p>Open the browser menu and choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</p>
                  </div>
                </div>
                <div className="install-step">
                  <span className="install-step-icon"><MonitorDown size={17} /></span>
                  <div>
                    <h3>Desktop</h3>
                    <p>Chrome or Edge: use the install icon in the address bar, or choose <strong>Install Meridian</strong> from the browser menu. Safari on macOS: <strong>File → Add to Dock</strong>.</p>
                  </div>
                </div>
              </div>

              <p className="install-note">
                Installation works best in Chrome, Edge or Safari. On iPhone and iPad it is always the Share menu — Apple does not expose a programmatic install prompt.
              </p>

              <div className="install-actions">
                <button type="button" className="button button-ink" onClick={() => setOpen(false)}>
                  Got it
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
