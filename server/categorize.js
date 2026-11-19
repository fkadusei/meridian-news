const CATEGORY_TERMS = {
  markets: [
    'stock market', 'stocks', 'shares', 'equities', 'bond market', 'bonds', 'treasuries',
    'treasury yields', 'yields', 's&p', 's&p 500', 'nasdaq', 'dow jones', 'wall street',
    'federal reserve', 'the fed', 'rate cut', 'rate hike', 'interest rates', 'cpi',
    'inflation', 'jobs report', 'oil prices', 'gold prices', 'commodities', 'futures',
    'hedge funds', 'bitcoin', 'crypto', 'cryptocurrency', 'ethereum', 'forex', 'dollar',
    'euro', 'bull market', 'bear market', 'selloff', 'sell-off', 'market rally',
    'market volatility', 'bond yields', 'stock futures',
  ],
  realestate: [
    'real estate', 'housing market', 'housing', 'mortgage', 'mortgages', 'mortgage rates',
    'home prices', 'house prices', 'home sales', 'property market', 'property prices',
    'commercial real estate', 'office space', 'apartments', 'apartment', 'condo', 'condos',
    'rent', 'rents', 'rental', 'renters', 'landlord', 'tenants', 'foreclosure', 'zoning',
    'realtor', 'brokers', 'reit', 'reits', 'affordable housing', 'housing crisis',
    'evictions', 'warehouse', 'industrial property', 'construction', 'developer',
  ],
  entertainment: [
    'film', 'films', 'movie', 'movies', 'cinema', 'box office', 'trailer', 'tv',
    'television', 'series', 'streaming', 'netflix', 'hbo', 'disney', 'hulu', 'actor',
    'actress', 'director', 'hollywood', 'celebrity', 'celebrities', 'music', 'album',
    'song', 'singer', 'band', 'concert', 'tour', 'grammy', 'grammys', 'oscars',
    'academy awards', 'emmy', 'emmys', 'golden globes', 'cannes', 'sundance', 'premiere',
    'finale', 'reality tv', 'sitcom', 'podcast', 'influencer',
  ],
  business: [
    'economy', 'economic', 'recession', 'gdp', 'earnings', 'revenue', 'profit', 'company',
    'companies', 'business', 'trade', 'tariff', 'tariffs', 'bank', 'banking', 'investors',
    'investment', 'startup funding', 'ipo', 'merger', 'acquisition', 'layoffs',
    'unemployment', 'retail', 'supply chain', 'manufacturing', 'deal', 'venture capital',
    'private equity', 'corporate', 'ceo', 'industry',
  ],
  politics: [
    'election', 'elections', 'vote', 'voters', 'parliament', 'congress', 'senate', 'president',
    'prime minister', 'minister', 'government', 'policy', 'lawmakers', 'legislation', 'campaign',
    'diplomat', 'diplomacy', 'sanctions', 'referendum', 'coalition', 'opposition', 'senator',
    'governor', 'white house', 'kremlin', 'eu summit', 'nato', 'immigration', 'border policy',
    'supreme court', 'court ruling', 'impeachment', 'cabinet', 'political', 'politics', 'mps',
  ],
  technology: [
    'artificial intelligence', 'openai', 'chatgpt', 'google', 'apple', 'microsoft',
    'meta', 'amazon', 'nvidia', 'chip', 'chips', 'semiconductor', 'software', 'app', 'apps',
    'iphone', 'android', 'cybersecurity', 'hacker', 'hacking', 'data breach', 'startup', 'tech',
    'technology', 'robot', 'robotics', 'algorithm', 'social media', 'tiktok', 'twitter', 'spacex',
    'smartphone', 'gadget', 'internet', 'cloud computing', 'quantum computing',
    'blockchain', 'privacy', 'surveillance',
  ],
  science: [
    'scientists', 'researchers', 'study', 'studies', 'research', 'discovery', 'astronomers',
    'astronomy', 'spacecraft', 'nasa', 'telescope', 'mars', 'moon mission', 'physics', 'biology',
    'genome', 'dna', 'species', 'fossil', 'dinosaur', 'quantum', 'particle', 'chemistry',
    'experiment', 'scientific', 'science', 'galaxy', 'exoplanet', 'neuroscience', 'evolution',
  ],
  health: [
    'health', 'disease', 'virus', 'covid', 'cancer', 'hospital', 'doctors', 'patients', 'vaccine',
    'vaccination', 'medicine', 'medical', 'mental health', 'obesity', 'diabetes', 'who warns',
    'outbreak', 'epidemic', 'pandemic', 'drug', 'drugs', 'treatment', 'surgery', 'pregnancy',
    'public health', 'healthcare', 'medicare', 'medicaid', 'fda',
  ],
  sports: [
    'match', 'matches', 'game', 'games', 'league', 'cup', 'tournament', 'coach', 'manager',
    'football', 'soccer', 'basketball', 'nba', 'nfl', 'mlb', 'cricket', 'tennis', 'golf', 'rugby',
    'formula 1', 'f1', 'grand prix', 'olympic', 'olympics', 'medal', 'goal', 'goals', 'striker',
    'quarterback', 'playoffs', 'championship', 'world cup', 'premier league', 'la liga', 'serie a',
    'sport', 'sports', 'athlete', 'athletics', 'boxing', 'ufc', 'cycling', 'skiing', 'skating',
  ],
  fashion: [
    'fashion', 'designer', 'runway', 'collection', 'couture', 'style', 'beauty', 'makeup',
    'skincare', 'model', 'models', 'vogue', 'luxury', 'clothing', 'apparel', 'accessories',
    'jewelry', 'watches', 'handbag', 'shoes', 'sneakers', 'red carpet', 'met gala', 'fashion week',
    'stylist', 'couturier', 'wardrobe', 'fragrance', 'perfume', 'hairstyle', 'trend',
  ],
  culture: [
    'art', 'arts', 'artist', 'museum', 'gallery', 'exhibition', 'book', 'books', 'novel',
    'author', 'poetry', 'poet', 'theater', 'theatre', 'broadway', 'dance', 'opera',
    'classical music', 'architecture', 'sculpture', 'photography', 'literature', 'publishing',
    'auction', 'collector', 'biennale', 'culture', 'cultural',
  ],
  environment: [
    'climate', 'climate change', 'global warming', 'emissions', 'carbon', 'fossil fuels', 'coal',
    'renewable', 'solar', 'wind power', 'biodiversity', 'wildlife', 'conservation', 'pollution',
    'deforestation', 'rainforest', 'drought', 'flood', 'wildfire', 'heatwave', 'hurricane',
    'typhoon', 'environment', 'environmental', 'sustainability', 'green energy', 'oil spill',
    'extreme weather', 'sea level', 'plastic waste', 'ecosystem', 'endangered',
  ],
  conflict: [
    'war', 'warfare', 'military', 'troops', 'soldiers', 'army', 'navy', 'air force', 'airstrike',
    'airstrikes', 'drone strike', 'missile', 'missiles', 'artillery', 'ceasefire', 'invasion',
    'insurgents', 'militants', 'rebels', 'terrorism', 'terrorist', 'jihadist', 'pentagon',
    'defense ministry', 'defence ministry', 'nato', 'arms deal', 'weapons', 'shelling',
    'frontline', 'front line', 'offensive', 'battlefield', 'warship', 'fighter jets', 'nuclear weapons',
  ],
  law: [
    'court', 'courts', 'trial', 'judge', 'judges', 'jury', 'lawsuit', 'sued', 'verdict',
    'sentenced', 'convicted', 'acquitted', 'prosecutors', 'prosecutor', 'indicted', 'indictment',
    'charged with', 'police', 'arrested', 'murder', 'homicide', 'crime', 'criminal', 'prison',
    'supreme court', 'attorney general', 'appeals court', 'lawyers', 'legal', 'justice department',
    'human rights', 'death penalty', 'fraud',
  ],
  energy: [
    'oil', 'crude', 'opec', 'natural gas', 'lng', 'pipeline', 'refinery', 'oil prices',
    'gas prices', 'electricity', 'power grid', 'power plant',
    'nuclear power', 'nuclear plant', 'reactor', 'solar farm', 'wind farm', 'offshore wind',
    'energy prices', 'energy', 'barrels', 'drilling', 'fracking', 'battery storage',
  ],
  education: [
    'school', 'schools', 'students', 'student', 'teachers', 'teacher', 'classroom', 'university',
    'universities', 'college', 'colleges', 'campus', 'student loans', 'student debt', 'tuition',
    'curriculum', 'exam', 'exams', 'education', 'school board', 'kindergarten', 'graduates',
  ],
  religion: [
    'pope', 'vatican', 'church', 'churches', 'mosque', 'temple', 'synagogue', 'religion',
    'religious', 'faith', 'christian', 'christians', 'catholic', 'evangelical', 'muslim', 'muslims',
    'islam', 'islamic', 'hindu', 'buddhist', 'sikh', 'bishop', 'archbishop', 'imam', 'rabbi',
    'clergy', 'ramadan', 'diwali', 'pilgrimage', 'hajj', 'worship', 'theology',
  ],
  food: [
    'food', 'recipe', 'recipes', 'restaurant', 'restaurants', 'chef', 'chefs', 'cooking',
    'cuisine', 'dining', 'menu', 'michelin', 'wine', 'beer', 'coffee', 'baking', 'grocery',
    'groceries', 'fast food', 'food prices', 'meal', 'meals', 'dish', 'snack',
  ],
  travel: [
    'travel', 'travelers', 'travellers', 'tourism', 'tourist', 'tourists', 'airline', 'airlines',
    'airport', 'airports', 'flight', 'flights', 'hotel', 'hotels', 'cruise', 'vacation',
    'passport', 'destination', 'resort', 'frequent flyer',
  ],
  autos: [
    'cars', 'automaker', 'automakers', 'carmaker', 'carmakers',
    'electric vehicle', 'electric vehicles', 'ev', 'evs', 'suv', 'pickup truck', 'sedan',
    'tesla', 'toyota', 'ford', 'gm', 'volkswagen', 'bmw', 'byd', 'hyundai', 'honda',
    'dealership', 'horsepower', 'self-driving', 'autonomous driving',
  ],
  gaming: [
    'gaming', 'video game', 'video games', 'gamers', 'console', 'playstation', 'xbox',
    'nintendo', 'switch 2', 'steam', 'esports', 'game studio', 'game developer', 'gameplay',
    'dlc', 'rpg', 'multiplayer', 'twitch',
  ],
  world: [
    'war', 'conflict', 'military', 'troops', 'ceasefire', 'invasion', 'missile', 'attack', 'protest',
    'earthquake', 'disaster', 'refugees', 'humanitarian', 'coup', 'united nations', 'summit',
    'international', 'border', 'hostage', 'explosion', 'strike', 'killed', 'dead', 'rescue',
  ],
};

const CATEGORY_PRIORITY = [
  'politics', 'conflict', 'law', 'markets', 'energy', 'realestate', 'business', 'technology',
  'gaming', 'autos', 'sports', 'entertainment', 'fashion', 'culture', 'food', 'travel',
  'education', 'religion', 'science', 'health', 'environment', 'world',
];
const PRIORITY = Object.fromEntries(CATEGORY_PRIORITY.map((category, index) => [category, index]));

const ITEM_CATEGORY_MAP = {
  sport: 'sports', sports: 'sports', football: 'sports', soccer: 'sports', basketball: 'sports',
  tennis: 'sports', cricket: 'sports', nba: 'sports', nfl: 'sports', motorsport: 'sports',
  politics: 'politics', political: 'politics', election: 'politics', elections: 'politics',
  business: 'business', economy: 'business', finance: 'business', markets: 'markets',
  market: 'markets', stocks: 'markets', 'real estate': 'realestate', property: 'realestate',
  housing: 'realestate', mortgage: 'realestate', technology: 'technology', tech: 'technology',
  gadgets: 'technology', science: 'science', health: 'health', medicine: 'health',
  entertainment: 'entertainment', music: 'entertainment', film: 'entertainment',
  movies: 'entertainment', television: 'entertainment', tv: 'entertainment',
  celebrity: 'entertainment', hollywood: 'entertainment', arts: 'culture', art: 'culture',
  books: 'culture', literature: 'culture', culture: 'culture', fashion: 'fashion',
  style: 'fashion', beauty: 'fashion', environment: 'environment', climate: 'environment',
  'climate change': 'environment', world: 'world', international: 'world', news: 'world',
  opinion: 'opinion', commentary: 'opinion', 'op-ed': 'opinion', 'op-eds': 'opinion',
  editorial: 'opinion', editorials: 'opinion', columns: 'opinion', columnists: 'opinion',
  comment: 'opinion', voices: 'opinion',
  defense: 'conflict', defence: 'conflict', military: 'conflict',
  'national security': 'conflict', war: 'conflict', conflict: 'conflict', terrorism: 'conflict',
  law: 'law', crime: 'law', courts: 'law', justice: 'law', legal: 'law', 'law & justice': 'law',
  energy: 'energy', oil: 'energy', 'oil and gas': 'energy', 'oil & gas': 'energy',
  education: 'education', schools: 'education', universities: 'education',
  'higher education': 'education', religion: 'religion', faith: 'religion',
  'religion and belief': 'religion', food: 'food', 'food & drink': 'food',
  'food and drink': 'food', recipes: 'food', restaurants: 'food', travel: 'travel',
  tourism: 'travel', aviation: 'travel', autos: 'autos', cars: 'autos', motoring: 'autos',
  automotive: 'autos', 'electric vehicles': 'autos', gaming: 'gaming', 'video games': 'gaming',
  esports: 'gaming',
};

const REGION_HINTS = [
  ['africa', ['africa', 'nigeria', 'kenya', 'south africa', 'ghana', 'ethiopia', 'sudan', 'congo', 'uganda', 'tanzania', 'zimbabwe', 'somalia', 'libya', 'egypt', 'morocco', 'sahel', 'rwanda', 'cameroon', 'senegal', 'ivory coast']],
  ['asia', ['china', 'chinese', 'india', 'indian', 'japan', 'japanese', 'korea', 'indonesia', 'pakistan', 'bangladesh', 'vietnam', 'philippines', 'thailand', 'singapore', 'malaysia', 'sri lanka', 'nepal', 'myanmar', 'taiwan', 'hong kong', 'asia']],
  ['middle-east', ['israel', 'israeli', 'gaza', 'palestinian', 'iran', 'iranian', 'iraq', 'syria', 'lebanon', 'saudi', 'yemen', 'qatar', 'uae', 'turkey', 'türkiye', 'jordan', 'middle east']],
  ['europe', ['uk', 'britain', 'british', 'england', 'france', 'french', 'germany', 'german', 'italy', 'italian', 'spain', 'spanish', 'ukraine', 'ukrainian', 'russia', 'russian', 'poland', 'polish', 'netherlands', 'belgium', 'sweden', 'norway', 'denmark', 'finland', 'greece', 'portugal', 'ireland', 'switzerland', 'austria', 'hungary', 'romania', 'serbia', 'europe', 'eu']],
  ['americas', ['us', 'united states', 'america', 'american', 'canada', 'canadian', 'mexico', 'mexican', 'brazil', 'brazilian', 'argentina', 'chile', 'colombia', 'venezuela', 'peru', 'ecuador', 'bolivia', 'cuba', 'haiti', 'latin america', 'south america']],
  ['oceania', ['australia', 'australian', 'new zealand', 'pacific islands', 'fiji', 'papua new guinea', 'oceania']],
];

const TERM_WEIGHTS = {
  politics: ['president', 'prime minister', 'election', 'parliament', 'congress', 'senate'],
  conflict: ['war', 'ceasefire', 'airstrike', 'troops', 'missile', 'military'],
  law: ['trial', 'sentenced', 'convicted', 'lawsuit', 'supreme court', 'indicted'],
  energy: ['oil prices', 'opec', 'natural gas', 'power grid', 'nuclear power'],
  education: ['school', 'students', 'university', 'teachers', 'student loans'],
  religion: ['pope', 'church', 'mosque', 'religious', 'vatican'],
  food: ['recipe', 'restaurant', 'chef', 'cooking'],
  travel: ['airline', 'tourism', 'flights', 'hotel', 'travel'],
  autos: ['automaker', 'carmaker', 'electric vehicle', 'tesla'],
  gaming: ['video game', 'playstation', 'xbox', 'nintendo', 'gaming'],
  markets: ['stock market', 'stocks', 's&p 500', 'nasdaq', 'federal reserve', 'rate cut', 'bond yields', 'bitcoin'],
  realestate: ['real estate', 'housing', 'mortgage', 'home prices', 'commercial real estate'],
  business: ['earnings', 'economy', 'tariff', 'ipo', 'merger', 'layoffs'],
  technology: ['artificial intelligence', 'openai', 'apple', 'google', 'nvidia', 'chip'],
  sports: ['match', 'football', 'soccer', 'nba', 'nfl', 'olympic'],
  entertainment: ['film', 'movie', 'trailer', 'box office', 'album', 'tour', 'netflix', 'oscars'],
  fashion: ['fashion', 'designer', 'runway', 'beauty', 'met gala'],
  culture: ['museum', 'exhibition', 'novel', 'theater', 'poetry', 'architecture'],
  environment: ['climate', 'emissions', 'wildfire', 'flood', 'drought'],
  health: ['health', 'disease', 'vaccine', 'cancer', 'hospital'],
  science: ['scientists', 'study', 'nasa', 'spacecraft', 'research'],
};

function countTerm(text, term) {
  if (term.includes(' ')) return text.includes(term) ? 2 : 0;
  const re = new RegExp(`(^|[^a-z])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`, 'i');
  return re.test(text) ? 1 : 0;
}

const OPINION_TITLE = /^\s*(opinion|op-ed|editorial|commentary|column|analysis and opinion)\s*[:|\-–—]/i;

export function classifyArticle(article) {
  const text = ` ${article.title} ${article.summary} `.toLowerCase();

  // Op-eds are labeled as such in many headlines ("Opinion: …", "OPINION | …").
  if (OPINION_TITLE.test(article.title || '')) {
    return { category: 'opinion', region: classifyRegion(article, text) };
  }

  // A section feed already tells us its editorial category.
  if (article.feedCategory && article.feedCategory !== 'world') {
    return { category: article.feedCategory, region: classifyRegion(article, text) };
  }

  // Item-level taxonomy (e.g. RSS <category>Markets</category>).
  for (const raw of article.feedCategories || []) {
    const mapped = ITEM_CATEGORY_MAP[raw.toLowerCase().trim()];
    if (mapped && mapped !== 'world') {
      return { category: mapped, region: classifyRegion(article, text) };
    }
  }

  const scores = {};
  for (const [category, terms] of Object.entries(CATEGORY_TERMS)) {
    let score = 0;
    for (const term of terms) score += countTerm(text, term);
    if (TERM_WEIGHTS[category]) {
      for (const term of TERM_WEIGHTS[category]) if (countTerm(text, term)) score += 1.4;
    }
    if (score) scores[category] = score;
  }

  // Title matches count double — a headline is the strongest signal.
  const titleText = ` ${article.title} `.toLowerCase();
  for (const [category, terms] of Object.entries(CATEGORY_TERMS)) {
    if (!scores[category]) continue;
    for (const term of terms) if (countTerm(titleText, term)) scores[category] += 1;
  }

  let best = 'world';
  let bestScore = 0;
  for (const [category, score] of Object.entries(scores)) {
    if (category === 'world') continue;
    if (score > bestScore || (score === bestScore && (PRIORITY[category] ?? 99) < (PRIORITY[best] ?? 99))) {
      best = category;
      bestScore = score;
    }
  }
  // Weak signals stay "World".
  if (bestScore < 2.4) best = 'world';
  return { category: best, region: classifyRegion(article, text) };
}

export function classifyRegion(article, text = '') {
  if (article.feedRegion && article.feedRegion !== 'global') return article.feedRegion;
  const lower = text || ` ${article.title} ${article.summary} `.toLowerCase();
  for (const [region, hints] of REGION_HINTS) {
    for (const hint of hints) {
      if (countTerm(lower, hint)) return region;
    }
  }
  return 'global';
}
