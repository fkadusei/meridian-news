import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

// "Get the app" button and dialog, matching the Current Law install flow.
// Where the browser offers its own install prompt (Chrome, Edge, Samsung
// Internet), the dialog shows a one-tap Install button. Everywhere else it
// shows the steps for this device and browser, with other devices one tap away.
// Any element with [data-install] (e.g. the footer link) also opens it.

const ShareIcon = () => (
  <svg className="ico" viewBox="0 0 24 24" aria-label="Share"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
);
const DotsIcon = () => (
  <svg className="ico" viewBox="0 0 24 24" aria-label="menu"><g fill="currentColor"><circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" /></g></svg>
);
const PlusBoxIcon = () => (
  <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 8.5v7M8.5 12h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
);
const MonitorIcon = () => (
  <svg className="ico" viewBox="0 0 24 24" aria-label="install icon"><rect x="3" y="4" width="18" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M8 20h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><path d="M12 7v5.5M9.5 10 12 12.5 14.5 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const DownloadIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5v11M7.5 10 12 14.5 16.5 10" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /><path d="M4.5 15.5v3a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
);

const SITE = 'meridian210.com';

const DEVICES = [
  { id: 'ios', label: 'iPhone / iPad' },
  { id: 'android', label: 'Android' },
  { id: 'desktop', label: 'Computer' },
];

const WAYS = {
  ios: [
    {
      browser: 'safari',
      title: 'In Safari',
      steps: [
        <>Tap the <b>Share</b> button <ShareIcon /> at the bottom of the screen (on iPad, it&apos;s at the top right). If you don&apos;t see it, tap <b>•••</b> first.</>,
        <>Scroll down the list and tap <b>Add to Home Screen</b> <PlusBoxIcon />.</>,
        <>Make sure <b>Open as Web App</b> is switched on if you see it, then tap <b>Add</b>.</>,
      ],
    },
    {
      browser: 'ios-other',
      title: 'In Chrome, Edge or Firefox',
      steps: [
        <>Tap the <b>Share</b> button <ShareIcon /> in the address bar (in Firefox, open the <b>☰</b> menu and tap <b>Share</b>).</>,
        <>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</>,
      ],
      tip: <>Don&apos;t see it? Open {SITE} in Safari and follow the steps above.</>,
    },
  ],
  android: [
    {
      browser: 'chrome',
      title: 'In Chrome',
      steps: [
        <>Tap the menu button <DotsIcon /> at the top right.</>,
        <>Tap <b>Add to Home screen</b> (it may say <b>Install app</b>).</>,
        <>Tap <b>Install</b>.</>,
      ],
    },
    {
      browser: 'samsung',
      title: 'In Samsung Internet',
      steps: [
        <>Tap the menu button <b>☰</b> at the bottom right.</>,
        <>Tap <b>Add page to</b>, then <b>Home screen</b>.</>,
      ],
    },
    {
      browser: 'firefox',
      title: 'In Firefox',
      steps: [
        <>Tap the menu button <DotsIcon />.</>,
        <>Tap <b>Add app to Home screen</b> (or <b>Install</b>), then <b>Add</b>.</>,
      ],
    },
  ],
  desktop: [
    {
      browser: 'chrome',
      title: 'In Chrome',
      steps: [
        <>Click the install icon <MonitorIcon /> at the right end of the address bar.</>,
        <>Click <b>Install</b>.</>,
      ],
      tip: <>No icon? Open the <DotsIcon /> menu, then <b>Cast, save and share</b> › <b>Install page as app</b>.</>,
    },
    {
      browser: 'edge',
      title: 'In Microsoft Edge',
      steps: [
        <>Click the app icon <MonitorIcon /> in the address bar, or open the <b>…</b> menu › <b>Apps</b> › <b>Install this site as an app</b>.</>,
        <>Click <b>Install</b>.</>,
      ],
    },
    {
      browser: 'safari',
      title: 'In Safari on a Mac',
      steps: [
        <>Click <b>File</b> in the menu bar (or the Share button <ShareIcon />).</>,
        <>Click <b>Add to Dock</b>, then <b>Add</b>.</>,
      ],
    },
    {
      browser: 'firefox',
      title: 'In Firefox',
      text: <>Firefox on a computer can&apos;t install sites as apps. Open {SITE} in Chrome, Edge or Safari and follow the steps above, or press <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>D</kbd> to bookmark it.</>,
    },
  ],
};

function detect() {
  if (typeof navigator === 'undefined') return { device: 'desktop', browser: '' };
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const device = ios ? 'ios' : android ? 'android' : 'desktop';
  const browser = ios
    ? (/CriOS|EdgiOS|FxiOS/.test(ua) ? 'ios-other' : 'safari')
    : /SamsungBrowser/.test(ua) ? 'samsung'
      : /Edg\//.test(ua) ? 'edge'
        : /Firefox/.test(ua) ? 'firefox'
          : /Chrome/.test(ua) ? 'chrome'
            : /Safari/.test(ua) ? 'safari' : '';
  return { device, browser };
}

function isStandalone() {
  return window.matchMedia?.('(display-mode: standalone)').matches
    || window.matchMedia?.('(display-mode: minimal-ui)').matches
    || window.matchMedia?.('(display-mode: window-controls-overlay)').matches
    || window.navigator.standalone === true;
}

export default function InstallApp() {
  const [prompt, setPrompt] = useState(null);
  const [installed, setInstalled] = useState(() => isStandalone());
  const [justInstalled, setJustInstalled] = useState(false);
  const [open, setOpen] = useState(false);
  const [{ device, browser }] = useState(detect);
  const [tab, setTab] = useState(device);
  const dialogRef = useRef(null);
  const tabRefs = useRef([]);

  useEffect(() => {
    const onPrompt = (event) => {
      event.preventDefault();
      setPrompt(event);
    };
    const onInstalled = () => {
      setInstalled(true);
      setJustInstalled(true);
      setPrompt(null);
    };
    const onClick = (event) => {
      const trigger = event.target.closest?.('[data-install]');
      if (!trigger) return;
      event.preventDefault();
      setOpen(true);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
      document.removeEventListener('click', onClick);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('is-app', installed && !justInstalled);
  }, [installed, justInstalled]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setTab(device);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, device]);

  const installNow = async () => {
    if (!prompt) return;
    try {
      prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice?.outcome === 'accepted') {
        setInstalled(true);
        setJustInstalled(true);
      }
    } catch {
      // Fall back to the manual steps below.
    } finally {
      setPrompt(null);
    }
  };

  const onTabKey = (event, index) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const next = (index + (event.key === 'ArrowRight' ? 1 : DEVICES.length - 1)) % DEVICES.length;
    setTab(DEVICES[next].id);
    tabRefs.current[next]?.focus();
  };

  const ways = WAYS[tab] || [];
  const mine = tab === device && browser ? ways.find((way) => way.browser === browser) : null;
  const ordered = mine ? [mine, ...ways.filter((way) => way !== mine)] : ways;

  return (
    <>
      <button
        type="button"
        className="get-app"
        data-install
        aria-haspopup="dialog"
        title="Install Meridian as an app"
      >
        <DownloadIcon />
        <span>Get the app</span>
      </button>

      <dialog
        className="install-dlg"
        ref={dialogRef}
        aria-labelledby="install-title"
        onClose={() => setOpen(false)}
        onClick={(event) => { if (event.target === dialogRef.current) setOpen(false); }}
      >
        <div className="install-head">
          <img src="/icons/icon-192.png" alt="" width="56" height="56" />
          <div>
            <h2 id="install-title">Get the Meridian app</h2>
            <p>Free, no app store needed. It opens full screen from your home screen or dock, and the latest edition and your saved stories stay available offline.</p>
          </div>
          <button type="button" className="install-x" onClick={() => setOpen(false)} aria-label="Close">✕</button>
        </div>

        {prompt && !installed && (
          <div className="install-now">
            <button type="button" className="install-go" onClick={installNow}>
              <DownloadIcon />
              Install now
            </button>
            <p>Your browser will ask you to confirm. Prefer to do it by hand? The steps are below.</p>
          </div>
        )}

        {installed && (
          <div className="install-done">
            <p><strong>You&apos;re all set.</strong> Meridian is installed on this device. Look for its icon on your home screen, dock or app list.</p>
          </div>
        )}

        <div className="install-tabs" role="tablist" aria-label="Your device">
          {DEVICES.map((entry, index) => (
            <button
              key={entry.id}
              type="button"
              role="tab"
              id={`itab-${entry.id}`}
              aria-controls={`ipanel-${entry.id}`}
              aria-selected={tab === entry.id}
              tabIndex={tab === entry.id ? 0 : -1}
              ref={(element) => { tabRefs.current[index] = element; }}
              onClick={() => setTab(entry.id)}
              onKeyDown={(event) => onTabKey(event, index)}
            >
              {entry.label}
            </button>
          ))}
        </div>

        <section className="install-panel" role="tabpanel" id={`ipanel-${tab}`} aria-labelledby={`itab-${tab}`}>
          {ordered.map((way) => (
            <div key={way.browser} className={`install-way ${way === mine ? 'mine' : ''}`}>
              <h3>{way.title}{way === mine && <span className="install-mine">Your browser</span>}</h3>
              {way.steps && (
                <ol>
                  {way.steps.map((step, index) => <li key={index}>{step}</li>)}
                </ol>
              )}
              {way.text && <p>{way.text}</p>}
              {way.tip && <p className="install-tip">{way.tip}</p>}
            </div>
          ))}
        </section>
      </dialog>
    </>
  );
}
