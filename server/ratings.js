/**
 * Meridian's own outlet ratings.
 *
 * Every outlet carries a lean on a single five-point US scale (left, lean-left,
 * center, lean-right, right) so readers can compare outlets from different
 * countries on one meter, plus a one-line reason shown on the Sources page.
 * Ratings are Meridian's editorial judgment, cross-checked against public,
 * independent raters. They describe an outlet's overall news selection and
 * framing, not individual journalists or every article.
 *
 * `owner`:
 *   'public'   publicly funded broadcaster or agency with an editorial
 *              independence charter (BBC, NPR, DW …)
 *   'state'    owned or funded by a government without strong independence
 *              guarantees; coverage of that government should be read with care
 *   'official' a government or intergovernmental body's own news service
 *
 * Outlets not listed here are specialist desks (sports, fashion, markets,
 * science …) with little political coverage; they get a generated note.
 */

export const RATINGS = {
  // ——— Public and international broadcasters ———
  bbc: { country: 'UK', owner: 'public', note: 'UK public broadcaster bound by a due-impartiality charter; straight news framing.' },
  npr: { country: 'US', owner: 'public', note: 'US public radio; straight reporting with story selection and language that lean left.' },
  pbs: { country: 'US', owner: 'public', note: 'US public television news; measured, wire-style reporting.' },
  cbc: { bias: 'lean-left', country: 'Canada', owner: 'public', note: 'Canadian public broadcaster; story selection leans left of the US center.' },
  abcau: { country: 'Australia', owner: 'public', note: 'Australian public broadcaster under an impartiality charter.' },
  rnz: { country: 'New Zealand', owner: 'public', note: 'New Zealand public broadcaster; straight news framing.' },
  dw: { country: 'Germany', owner: 'public', note: 'German public international broadcaster; independent by law, government funded.' },
  france24: { country: 'France', owner: 'public', note: 'French public international broadcaster; wire-style world coverage.' },
  rfi: { country: 'France', owner: 'public', note: 'French public international radio; strong Africa coverage, neutral framing.' },
  yonhap: { country: 'South Korea', owner: 'public', note: 'South Korea\'s state-funded national news agency; factual wire copy.' },
  aljazeera: { country: 'Qatar', owner: 'state', note: 'Funded by the government of Qatar; framing leans left on Western politics and is soft on Qatar.' },
  cna: { country: 'Singapore', owner: 'state', note: 'Owned by Mediacorp, a Singapore state company; neutral regional reporting, cautious on Singapore politics.' },
  arabnews: { country: 'Saudi Arabia', owner: 'state', note: 'Close to the Saudi government; neutral on most world news, favourable to Riyadh.' },
  unnews: { country: 'International', owner: 'official', note: 'The United Nations\' own news service; reports the UN\'s activity and positions.' },
  who: { country: 'International', owner: 'official', note: 'The World Health Organization\'s own announcements.' },
  nasa: { country: 'US', owner: 'official', note: 'NASA\'s own announcements.' },

  // ——— US general news ———
  cbsnews: { country: 'US', note: 'Network news; mostly straight reporting, story selection leans left.' },
  abcnews: { country: 'US', note: 'Network news; mostly straight reporting, story selection leans left.' },
  nbcnews: { country: 'US', note: 'Network news; mostly straight reporting, story selection leans left.' },
  axios: { country: 'US', note: 'Short, factual briefings with little opinion.' },
  semafor: { country: 'US', note: 'Separates facts from analysis in every story; balanced sourcing.' },
  thehill: { country: 'US', note: 'Capitol Hill trade coverage with opinion from both parties.' },
  rollcall: { country: 'US', note: 'Congressional trade publication; procedural, nonpartisan reporting.' },
  politico: { country: 'US', note: 'Insider political reporting; framing and sourcing lean left.' },
  propublica: { country: 'US', note: 'Nonprofit investigative newsroom; story choices lean left.' },
  vox: { country: 'US', note: 'Explanatory journalism written from a progressive point of view.' },
  motherjones: { country: 'US', note: 'Progressive investigative magazine.' },
  thenation: { country: 'US', note: 'Progressive opinion and reporting magazine.' },
  jacobin: { country: 'US', note: 'Socialist opinion magazine.' },
  reason: { country: 'US', note: 'Libertarian magazine; right on economics, left on some social issues.' },
  nypost: { country: 'US', note: 'Tabloid with conservative editorial line and story selection.' },
  washingtontimes: { country: 'US', note: 'Conservative daily; straight reporting with right-leaning story selection.' },
  washingtonexaminer: { country: 'US', note: 'Conservative news and opinion.' },
  fox: { country: 'US', note: 'Cable news with conservative framing and opinion programming.' },
  dailycaller: { country: 'US', note: 'Conservative news site.' },
  freebeacon: { country: 'US', note: 'Conservative investigative and opinion site.' },
  federalist: { country: 'US', note: 'Conservative opinion and news site.' },
  americanconservative: { country: 'US', note: 'Paleoconservative magazine; right on culture, skeptical of foreign intervention.' },
  firstthings: { country: 'US', note: 'Religious conservative journal of ideas.' },
  spectator: { country: 'US', note: 'The American Spectator; conservative opinion magazine.' },
  dailywire: { country: 'US', note: 'Conservative news and commentary.' },
  theblaze: { country: 'US', note: 'Conservative news and commentary.' },
  dailysignal: { country: 'US', note: 'Conservative news site published by the Heritage Foundation.' },
  newsmax: { country: 'US', note: 'Conservative cable news and website.' },
  kff: { country: 'US', note: 'Nonprofit health policy newsroom; story choices lean left.' },
  cnbc: { country: 'US', note: 'Business news; neutral market and corporate coverage.' },
  forbes: { country: 'US', note: 'Business news; neutral news desk, contributor opinions vary widely.' },
  fortune: { country: 'US', note: 'Business magazine; neutral corporate coverage.' },
  marketwatch: { country: 'US', note: 'Markets and personal finance; neutral framing.' },

  // ——— UK and Europe ———
  guardian: { country: 'UK', note: 'Liberal UK daily; straight news desk with left-leaning story selection and opinion.' },
  independent: { bias: 'lean-left', country: 'UK', note: 'Liberal UK digital daily; framing leans left.' },
  sky: { country: 'UK', note: 'UK broadcaster under Ofcom impartiality rules.' },
  dailymail: { country: 'UK', note: 'Popular UK tabloid with a conservative editorial line.' },
  thesun: { country: 'UK', note: 'Popular UK tabloid with a conservative editorial line.' },
  express: { country: 'UK', note: 'UK tabloid with a conservative, pro-Brexit editorial line.' },
  gbnews: { country: 'UK', note: 'UK news channel with a conservative presenter line-up.' },
  euronews: { country: 'EU', note: 'Pan-European broadcaster; neutral wire-style reporting.' },
  politicoeu: { country: 'EU', note: 'Brussels policy reporting; procedural and neutral.' },
  euractiv: { country: 'EU', note: 'EU policy trade publication; neutral framing.' },
  euobserver: { country: 'EU', note: 'Independent EU affairs site; neutral to slightly pro-integration.' },
  elpais: { bias: 'lean-left', country: 'Spain', note: 'Spain\'s largest daily; centre-left editorial line.' },
  kyivpost: { country: 'Ukraine', note: 'Ukrainian English-language daily; neutral on Western politics, pro-Ukraine on the war.' },
  moscowtimes: { country: 'Russia', note: 'Independent Russian outlet in exile; critical of the Kremlin, neutral on Western politics.' },

  // ——— Middle East ———
  toi: { country: 'Israel', note: 'Israeli English-language site; broad range of Israeli views.' },
  jpost: { country: 'Israel', note: 'Israeli daily with a centre-right editorial line.' },
  israelhayom: { country: 'Israel', note: 'Israel\'s most-read free daily; right-of-centre editorial line.' },
  mee: { country: 'UK', note: 'London-based Middle East outlet; framing leans left and critical of Gulf governments and Israel.' },
  almonitor: { country: 'US', note: 'Middle East policy reporting with a mix of regional voices.' },
  iranintl: { country: 'UK', note: 'Persian-language opposition channel critical of Iran\'s government; reported Saudi-linked funding.' },

  // ——— Asia and Pacific ———
  timesofindia: { country: 'India', note: 'India\'s largest English daily; mainstream, broadly neutral.' },
  hindustantimes: { country: 'India', note: 'Major Indian English daily; mainstream, broadly neutral.' },
  thehindu: { bias: 'lean-left', country: 'India', note: 'Indian daily with a centre-left editorial line.' },
  dawn: { bias: 'lean-left', country: 'Pakistan', note: 'Pakistan\'s oldest English daily; liberal editorial line.' },
  japantimes: { country: 'Japan', note: 'Japan\'s main English-language daily; neutral framing.' },
  diplomat: { country: 'Asia-Pacific', note: 'Asia-Pacific policy magazine; analytical and neutral.' },
  rappler: { country: 'Philippines', note: 'Philippine digital newsroom; investigative, framing leans left.' },
  bangkokpost: { country: 'Thailand', note: 'Thailand\'s main English daily; neutral framing.' },
  stuff: { country: 'New Zealand', note: 'New Zealand\'s largest news site; mainstream, neutral.' },

  // ——— Africa ———
  africanews: { country: 'Pan-African', note: 'Owned by Euronews; neutral wire-style reporting.' },
  allafrica: { country: 'Pan-African', note: 'Aggregates African newspapers; reflects many outlets\' views.' },
  premiumtimes: { country: 'Nigeria', note: 'Nigerian investigative daily; neutral on Western politics.' },
  punch: { country: 'Nigeria', note: 'Nigeria\'s most-read daily; neutral on Western politics.' },
  myjoyonline: { country: 'Ghana', note: 'Ghana\'s leading news site; neutral on Western politics.' },
  mg: { country: 'South Africa', note: 'South African weekly with a liberal, investigative editorial line.' },

  // ——— Americas ———
  torontosun: { country: 'Canada', note: 'Canadian tabloid with a conservative editorial line.' },
  mercopress: { country: 'Uruguay', note: 'South Atlantic news agency; neutral regional reporting.' },
  batimes: { country: 'Argentina', note: 'Argentine English weekly; neutral regional reporting.' },
  mexiconewsdaily: { country: 'Mexico', note: 'English-language Mexico news; neutral framing.' },
  riotimes: { country: 'Brazil', note: 'English-language Brazil and Latin America news; neutral framing.' },
  ticotimes: { country: 'Costa Rica', note: 'English-language Central America news; neutral framing.' },
  globalvoices: { country: 'International', note: 'Volunteer citizen-media network; human-rights focus.' },
  restofworld: { country: 'International', note: 'Nonprofit tech newsroom covering the non-Western world.' },
  // ——— Wider world ———
  dailymaverick: { country: "South Africa", note: "South African investigative daily; liberal editorial line." },
  vanguardngr: { country: "Nigeria", note: "One of Nigeria's largest dailies; mainstream." },
  capitalfm: { country: "Kenya", note: "Nairobi broadcaster's news desk; mainstream." },
  egyptindependent: { country: "Egypt", note: "English edition of the private daily Al-Masry Al-Youm; works under tight Egyptian press limits." },
  hkfp: { country: "Hong Kong", note: "Independent nonprofit newsroom; critical of the national security law." },
  mainichi: { country: "Japan", note: "English edition of a major Japanese daily; mainstream, slightly left of centre in Japan." },
  taipeitimes: { country: "Taiwan", note: "Taiwan's main English daily; editorial line favours Taiwanese self-rule." },
  ndtv: { country: "India", note: "Major Indian broadcaster; mainstream since its 2022 takeover by the Adani Group." },
  indianexpress: { country: "India", note: "Respected Indian daily known for investigations; centrist." },
  scroll: { country: "India", note: "Digital daily; liberal, critical of Hindu nationalism." },
  opindia: { country: "India", note: "Right-wing site aligned with Hindu nationalism and the BJP." },
  tribunepk: { country: "Pakistan", note: "Major Pakistani English daily; liberal-leaning on social issues." },
  kathmandupost: { country: "Nepal", note: "Nepal's main English daily; independent." },
  malaymail: { country: "Malaysia", note: "Malaysian digital daily; mainstream." },
  fmt: { country: "Malaysia", note: "Independent Malaysian news site." },
  vnexpress: { country: "Vietnam", owner: 'state', note: "Vietnam's most-read news site; operates under Communist Party press controls." },
  timesca: { country: "Central Asia", note: "Independent English-language coverage of the five Central Asian states." },
  thenational: { country: "UAE", owner: 'state', note: "Abu Dhabi daily owned by a government-linked company; favourable to the UAE." },
  aawsat: { country: "Saudi Arabia", owner: 'state', note: "Pan-Arab daily owned by a Saudi group close to the government." },
  hurriyet: { country: "Turkey", note: "Turkey's oldest English daily; mainstream, cautious toward the government." },
  turkishminute: { country: "Turkey", note: "Exile-run outlet critical of the Erdoğan government." },
  colombiareports: { country: "Colombia", note: "Independent English-language Colombia news." },
  venezuelanalysis: { country: "Venezuela", note: "Left-wing site sympathetic to the Venezuelan government." },
  caracaschronicles: { country: "Venezuela", note: "Venezuelan site critical of the government; opposition-leaning." },
  havanatimes: { country: "Cuba", note: "Independent Cuban voices; critical of the government." },
  gleaner: { country: "Jamaica", note: "Jamaica's oldest daily; mainstream Caribbean coverage." },
  jamaicaobserver: { country: "Jamaica", note: "Major Jamaican daily; mainstream." },
  latinamericareports: { country: "Latin America", note: "Independent English-language regional news." },
  kyivindependent: { country: "Ukraine", note: "Reader-funded Ukrainian newsroom; pro-Ukraine on the war." },
  meduza: { country: "Russia", note: "Independent Russian newsroom in exile in Latvia; critical of the Kremlin." },
  notesfrompoland: { country: "Poland", note: "Independent English-language Poland news." },
  balkaninsight: { country: "Balkans", note: "Investigative network covering southeast Europe." },
  // ——— Government-run ———
  xinhua: { country: "China", owner: 'state', note: "China's state news agency; reports the government's positions." },
  cgtn: { country: "China", owner: 'state', note: "China's state international broadcaster." },
  globaltimes: { country: "China", owner: 'state', note: "Tabloid published by the People's Daily; nationalist tone on foreign affairs." },
  antara: { country: "Indonesia", owner: 'state', note: "Indonesia's state news agency." },
  tass: { country: "Russia", owner: 'state', note: "Russia's state news agency; reports the Kremlin's positions." },
  rt: { country: "Russia", owner: 'state', note: "Russian state-funded international channel; banned in the EU and UK." },
  tehrantimes: { country: "Iran", owner: 'state', note: "English daily close to Iran's government." },
  anadolu: { country: "Turkey", owner: 'state', note: "Turkey's state news agency." },
  prensalatina: { country: "Cuba", owner: 'state', note: "Cuba's state news agency, English service." },
  // ——— Section desks with a point of view (2026-11-19) ———
  longwarjournal: { country: 'US', note: 'Run by the Foundation for Defense of Democracies, a hawkish think tank; detailed conflict tracking.' },
  marshallproject: { country: 'US', note: 'Nonprofit newsroom on criminal justice; focuses on reform.' },
  collegefix: { country: 'US', note: 'Conservative student-written site covering campus politics.' },
  catholicnews: { country: 'US', note: 'Catholic news service owned by EWTN; traditional Catholic perspective.' },
  ncronline: { country: 'US', note: 'Independent progressive Catholic newspaper.' },
  vaticannews: { country: 'Vatican City', owner: 'official', note: "The Holy See's own news service." },
  cruxnow: { country: 'US', note: 'Independent Catholic news site; straight reporting on the Church.' },
  jta: { country: 'US', note: 'Jewish news agency; covers Jewish communities worldwide.' },
  religionnews: { country: 'US', note: 'Nonprofit wire covering all faiths.' },
  religionunplugged: { country: 'US', note: 'Nonprofit site covering religion worldwide.' },
  cleantechnica: { country: 'US', note: 'Clean-energy and EV site; openly favors the energy transition.' },
  civileats: { country: 'US', note: 'Nonprofit covering food policy and farming; favors sustainable agriculture.' },
  automaton: { country: 'Japan', note: 'Japanese games news site, English edition.' },
  carnewschina: { country: 'China', note: "Independent site covering China's car industry in English." },
};

const DESK_LABELS = {
  world: 'world news', politics: 'politics', business: 'business', markets: 'markets',
  realestate: 'real estate', technology: 'technology', science: 'science', health: 'health',
  sports: 'sports', entertainment: 'entertainment', culture: 'arts and culture',
  fashion: 'fashion', environment: 'climate and environment', opinion: 'opinion',
  conflict: 'defense and security', energy: 'energy', law: 'legal and courts',
  education: 'education', religion: 'religion', food: 'food', travel: 'travel',
  autos: 'autos', gaming: 'video game',
};

const REGION_COUNTRIES = {
  us: 'US', uk: 'UK', europe: 'Europe', asia: 'Asia', africa: 'Africa',
  americas: 'Americas', oceania: 'Oceania', 'middle-east': 'Middle East', global: 'International',
};

/**
 * Merge RATINGS into the source directory. Unlisted outlets get a generated
 * note from the desk their feeds belong to.
 */
export function applyRatings(sources, feeds) {
  const feedsBySource = new Map();
  for (const feed of feeds) {
    if (!feedsBySource.has(feed.source)) feedsBySource.set(feed.source, feed);
  }
  for (const [id, source] of Object.entries(sources)) {
    const rating = RATINGS[id] || {};
    const feed = feedsBySource.get(id);
    if (rating.bias) source.bias = rating.bias;
    source.owner = rating.owner || null;
    source.country = rating.country || REGION_COUNTRIES[feed?.region] || 'International';
    source.note = rating.note
      || `Specialist ${DESK_LABELS[feed?.category] || 'news'} outlet with little political coverage.`;
  }
  return sources;
}
