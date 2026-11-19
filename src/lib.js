import { REGIONS } from './router.js';

export const CATEGORY_META = {
  world: {
    label: 'World',
    blurb: 'Dispatches from every continent — conflict, diplomacy, disaster and daily life.',
  },
  politics: {
    label: 'Politics',
    blurb: 'Power, policy and the people who wield them.',
  },
  business: {
    label: 'Business',
    blurb: 'Companies, trade and the forces moving the global economy.',
  },
  markets: {
    label: 'Markets',
    blurb: 'Stocks, bonds, currencies and the money in motion.',
  },
  realestate: {
    label: 'Real Estate',
    blurb: 'Housing, mortgages, commercial property and the cities we build.',
  },
  technology: {
    label: 'Technology',
    blurb: 'The machines, platforms and ideas reshaping how we live.',
  },
  science: {
    label: 'Science',
    blurb: 'Discoveries, missions and the long questions.',
  },
  health: {
    label: 'Health',
    blurb: 'Medicine, public health and the science of wellbeing.',
  },
  sports: {
    label: 'Sports',
    blurb: "The world's games, from the pitch to the podium.",
  },
  entertainment: {
    label: 'Entertainment',
    blurb: 'Film, television, music and the celebrity machine.',
  },
  culture: {
    label: 'Culture',
    blurb: 'Art, books, theatre and the life of ideas.',
  },
  fashion: {
    label: 'Fashion',
    blurb: 'Design, style and the business of looking good.',
  },
  environment: {
    label: 'Environment',
    blurb: 'The climate crisis, the energy transition and the living planet.',
  },
  opinion: {
    label: 'Opinion',
    blurb: 'Columns and op-eds from left, center and right, side by side. Read them all.',
  },
  conflict: {
    label: 'Conflict & Security',
    blurb: 'Wars, defense and terrorism, reported from every side of the front line.',
  },
  energy: {
    label: 'Energy',
    blurb: 'Oil, gas, power and the prices that land on your bills.',
  },
  law: {
    label: 'Law & Justice',
    blurb: 'Courts, crime, trials and human rights.',
  },
  education: {
    label: 'Education',
    blurb: 'Schools, universities, teachers and the cost of learning.',
  },
  religion: {
    label: 'Faith & Religion',
    blurb: 'Belief, worship and religious life around the world.',
  },
  gaming: {
    label: 'Gaming',
    blurb: 'Video games, consoles, studios and esports.',
  },
  food: {
    label: 'Food',
    blurb: 'What the world cooks, eats, grows and pays for.',
  },
  travel: {
    label: 'Travel',
    blurb: 'Airlines, destinations and the business of getting away.',
  },
  autos: {
    label: 'Autos',
    blurb: 'Cars, electric vehicles and the companies that build them.',
  },
};

export const CATEGORY_ORDER = [
  'world', 'politics', 'opinion', 'conflict', 'business', 'markets', 'energy', 'realestate',
  'technology', 'science', 'health', 'law', 'education', 'religion', 'environment', 'sports',
  'entertainment', 'gaming', 'culture', 'food', 'travel', 'autos', 'fashion',
];

export const REGION_LABELS = {
  global: 'Global',
  us: 'United States',
  uk: 'United Kingdom',
  europe: 'Europe',
  asia: 'Asia',
  africa: 'Africa',
  'middle-east': 'Middle East',
  americas: 'Americas',
  oceania: 'Oceania',
};

export function categoryLabel(id) {
  return CATEGORY_META[id]?.label || 'News';
}

const REGION_GROUPS = {
  us: 'americas',
  uk: 'europe',
};

export function regionGroup(id) {
  return REGION_GROUPS[id] || id;
}

export function regionMatches(region, group) {
  if (region === group) return true;
  return regionGroup(region) === group;
}

export function regionLabel(id) {
  return REGIONS.find((region) => region.id === id)?.label || REGION_LABELS[id] || 'Global';
}



export function timeAgo(iso, now = Date.now()) {
  if (!iso) return '';
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const seconds = Math.max(0, Math.round((now - then) / 1000));
  if (seconds < 45) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(then));
}

export function longDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  }).format(date);
}

export function clockFor(timeZone) {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit', minute: '2-digit', hour12: false, timeZone,
  }).format(new Date());
}

export function biasBucket(bias) {
  if (bias === 'left' || bias === 'lean-left') return 'left';
  if (bias === 'right' || bias === 'lean-right') return 'right';
  return 'center';
}

export const BIAS_LABELS = {
  left: 'Left',
  'lean-left': 'Lean left',
  center: 'Center',
  'lean-right': 'Lean right',
  right: 'Right',
};

export function spectrum(story) {
  const counts = story?.biasCounts || { left: 0, center: 0, right: 0 };
  const total = counts.left + counts.center + counts.right || 1;
  const pct = {
    left: Math.round((counts.left / total) * 100),
    center: Math.round((counts.center / total) * 100),
    right: Math.round((counts.right / total) * 100),
  };
  // Make sure rounding always adds up to 100.
  const diff = 100 - (pct.left + pct.center + pct.right);
  pct.center += diff;
  return { counts, total, pct };
}

export function initials(name = '') {
  return name
    .replace(/^The\s+/i, '')
    .split(/[\s.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function getFreeArticles(story) {
  return (story?.articles || []).filter((article) => article.free);
}

export function getBestFreeArticle(story) {
  return getFreeArticles(story)[0] || null;
}

export function getBestFreeLink(story) {
  return getBestFreeArticle(story)?.link || story?.primary?.link || null;
}

export function dedupeStories(stories = []) {
  const seen = new Set();
  return stories.filter((story) => {
    if (!story || seen.has(story.id)) return false;
    seen.add(story.id);
    return true;
  });
}

export function allStories(payload) {
  if (!payload) return [];
  return dedupeStories([
    ...(payload.topStories || []),
    ...(payload.latest || []),
    ...(payload.mostCovered || []),
    ...(payload.sections || []).flatMap((section) => section.stories || []),
  ]);
}

export function searchStories(stories, query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  return stories
    .map((story) => {
      const haystack = [
        story.title,
        story.summary,
        categoryLabel(story.category),
        regionLabel(story.region),
        ...(story.sources || []).map((source) => source.name),
      ].join(' ').toLowerCase();
      const matches = terms.every((term) => haystack.includes(term));
      let score = 0;
      if (matches) {
        score = terms.filter((term) => story.title.toLowerCase().includes(term)).length * 3;
        score += story.sourceCount || 0;
      }
      return { story, matches, score };
    })
    .filter((entry) => entry.matches)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.story);
}

export function storyPlainText(story) {
  return `${story.title}\n\n${story.summary || ''}\n\n${getBestFreeLink(story) || ''}`;
}

export function safeHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}
