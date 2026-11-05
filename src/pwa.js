/**
 * Service-worker lifecycle.
 *
 * The default injected registration only checks for a new worker at page load.
 * On a home-screen PWA that can mean days of stale app shell. Here we check on
 * foreground, reconnect and a short interval, then reload once when a new worker
 * takes control. skipWaiting/clientsClaim are enabled in vite.config.js.
 */
export function setupPwa() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;
  let registration;

  const checkForUpdate = () => {
    registration?.update?.().catch(() => {});
  };

  const register = async () => {
    try {
      registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
        updateViaCache: 'none',
      });
      checkForUpdate();
      setInterval(checkForUpdate, 5 * 60 * 1000);
      window.addEventListener('online', checkForUpdate);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') checkForUpdate();
      });
    } catch {
      /* installation is optional; the site works online without it */
    }
  };

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    reloading = true;
    window.location.reload();
  });

  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}

/** Clear the app shell and reload — an in-app alternative to a hard refresh. */
export async function refreshApp() {
  try {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((registration) => registration.unregister()));
    }
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
  } catch {
    /* reload anyway */
  }
  window.location.reload();
}
