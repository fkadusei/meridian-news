export const REGIONS = [
  { id: 'global', label: 'Global' },
  { id: 'africa', label: 'Africa' },
  { id: 'americas', label: 'Americas' },
  { id: 'asia', label: 'Asia' },
  { id: 'europe', label: 'Europe' },
  { id: 'middle-east', label: 'Middle East' },
  { id: 'oceania', label: 'Oceania' },
];

export const REGION_BLURBS = {
  global: 'The stories moving across borders, from every desk on the wire.',
  africa: 'Reporting from across the continent — politics, business, climate and culture.',
  americas: 'From Canada to Patagonia, the forces shaping the western hemisphere.',
  asia: 'The world’s fastest-moving region, from the Pacific to the Himalayas.',
  europe: 'Brussels, London, Kyiv and every capital in between.',
  'middle-east': 'Power, conflict and change across the Middle East.',
  oceania: 'Australia, New Zealand and the Pacific islands.',
};

export function readRoute(location = window.location) {
  const path = location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return { type: 'home' };
  if (path === '/brief') return { type: 'brief' };
  if (path === '/coverage') return { type: 'coverage' };
  if (path === '/about') return { type: 'about' };
  if (path === '/saved') return { type: 'saved' };
  if (path === '/following') return { type: 'following' };
  const parts = path.split('/').filter(Boolean);
  if (parts[0] === 'story' && parts[1]) return { type: 'story', id: parts[1] };
  if (parts[0] === 'section' && parts[1]) return { type: 'section', id: parts[1] };
  if (parts[0] === 'region' && parts[1]) return { type: 'region', id: parts[1] };
  return { type: 'home' };
}

export function pathFor(route) {
  switch (route.type) {
    case 'brief': return '/brief';
    case 'coverage': return '/coverage';
    case 'about': return '/about';
    case 'saved': return '/saved';
    case 'following': return '/following';
    case 'story': return `/story/${route.id}`;
    case 'section': return `/section/${route.id}`;
    case 'region': return `/region/${route.id}`;
    default: return '/';
  }
}

export function navigate(path, { replace = false } = {}) {
  const url = new URL(path, window.location.origin);
  if (replace) window.history.replaceState({ path }, '', url);
  else window.history.pushState({ path }, '', url);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo(0, 0);
}

export function navigateTo(route, options) {
  navigate(pathFor(route), options);
}
