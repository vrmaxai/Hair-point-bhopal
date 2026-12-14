import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 480;          // 2 to 8 lines ke liye exact token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Hair Point — Hair Patch, Wigs & Replacement, Bhopal)
   Verified Address: 03 Sagar Homes 1, Above MG Jewellers, Opposite Hero Motors,
                     Near SarvDharam Bridge, Main Road, Kolar Six Lane,
                     Bhopal, Madhya Pradesh 462042
   Verified Phone: +91 98937 73785 | Place ID: ChIJ-103gWtFfDkRKj8VUTnyskg
   Rating: 4.8★ (24+ Reviews) | Timings: Mon–Sun 9:30 AM – 8:30 PM
   Complete Business & Services Analyzed from Google Profile & Photos:
   1. Men's Hair Patch & Non-Surgical Hair Replacement:
      - Ultra-thin skin-base, Swiss/French lace & monofilament hair patches
      - Painless non-surgical hair fixing (clipping, taping, bonding)
      - Undetectable front hairline and seamless side-hair blending
   2. Men's Hair Wigs:
      - Natural human hair wigs customized by colour, density & face shape
   3. Ladies Hair Wigs & Hair Toppers:
      - Realistic natural-parting ladies wigs, volume toppers & extensions
      - Lightweight, breathable and natural-looking scalp finish
   4. Custom Haircut, Styling & Blending:
      - Post-fitting haircut and styling so the patch blends naturally
   5. Patch Servicing, Refixing & Maintenance:
      - Hygienic cleaning, tape/glue servicing and periodic refixing care
   6. Privacy, Comfort & Honest Consultation:
      - Respectful, private consultation, breathable comfort for daily wear,
        honest quality guidance and fair pricing in Kolar Road, Bhopal
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Hair Point team';
const SHOP_WORD = 'hair replacement, hair patch and wig studio';
const PRODUCT_WORD = 'a men’s hair patch, non-surgical hair replacement, men’s wig, ladies wig or patch servicing';

// Product & Service Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'hair patch|patch|skin base|lace patch|monofilament|mirage|australia', w: 10, variants: [['Natural Hair Patch', 5], ['Ultra-Thin Skin / Lace Hair Patch', 4]] },
  { n: 'hair replacement|non surgical|non-surgical|hair fixing|bonding|clip', w: 10, variants: [['Non-Surgical Hair Replacement', 5], ['Painless Hair Fixing & Blending', 4]] },
  { n: 'mens wig|men wig|gents wig|human hair wig|wig',                       w: 9,  variants: [['Natural Men’s Hair Wig', 5], ['100% Human Hair Wig', 4]] },
  { n: 'ladies wig|women wig|topper|scalp parting|hair topper|extension',     w: 9,  variants: [['Natural-Parting Ladies Wig', 5], ['Ladies Hair Topper & Volume Wig', 3]] },
  { n: 'servicing|service|refixing|maintenance|cleaning|tape|glue',           w: 8,  variants: [['Hair Patch Servicing & Refixing', 4], ['Patch Maintenance & Cleaning', 3]] },
];

// Dedicated Local SEO Keywords covering Kolar Road, Sarvdharam, Shahpura & Bhopal
const SEO_KEYWORDS = [
  'best hair patch in Bhopal',
  'Hair Point Kolar Road Bhopal',
  'hair wig in Bhopal Madhya Pradesh',
  'best hair replacement in Bhopal',
  'mens wig in Bhopal',
  'ladies wig in Bhopal',
  'non surgical hair replacement in Kolar Road Bhopal',
  'natural looking hair patch in Bhopal',
  'hair patch center near Sarvdharam Bridge Bhopal',
  'human hair wig shop on Kolar Six Lane Bhopal',
  'painless hair fixing service in Bhopal',
  'hair patch servicing and maintenance in Bhopal',
  'best ladies hair topper and wig in Bhopal',
  'undetectable hairline hair patch in Bhopal',
  'hair studio near Shahpura and Kolar Road Bhopal',
  'affordable hair patch in Bhopal 462042',
  'trusted hair replacement studio in Bhopal',
  'natural scalp parting wig in Bhopal',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — covering 100% of Hair Patch, Wigs & Replacement Services
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient Bhopal location: easy to find at Sagar Homes 1 above MG Jewellers opposite Hero Motors near Sarvdharam Bridge on Kolar Six Lane Main Road, Bhopal',
    must: /bhopal|kolar|kolar road|sarvdharam|sarv dharam|sagar homes|mg jewellers|hero motors|shahpura|six lane|location|easy to find|studio/i,
  },
  hair_patch_natural: {
    id: 'hair_patch_natural',
    text: 'natural-looking hair patch and hairline: ultra-thin breathable base with realistic hairline and density so nobody can even tell it is a hair patch',
    must: /patch|hair patch|natural|hairline|real|original|undetectable|blend|blended|thin|lace|skin base|density|look/i,
  },
  non_surgical_replacement: {
    id: 'non_surgical_replacement',
    text: 'painless non-surgical hair replacement: quick, comfortable hair fixing process (clipping, taping or bonding) with zero pain and instant transformation',
    must: /replacement|non-surgical|non surgical|fixing|painless|quick|instant|bonding|taping|clip|clipping|transformation|confidence/i,
  },
  mens_wig: {
    id: 'mens_wig',
    text: 'natural men’s hair wigs: soft human-hair men’s wigs matched properly to natural hair colour, texture and face cut for everyday confidence',
    must: /men|mens|men's|gents|wig|wigs|human hair|texture|colour|color|soft|natural|confidence|hair/i,
  },
  ladies_wig_topper: {
    id: 'ladies_wig_topper',
    text: 'ladies wigs and natural scalp-parting toppers: realistic scalp parting, lightweight feel and natural volume that looks graceful and comfortable all day',
    must: /ladies|women|female|wig|wigs|topper|parting|scalp|volume|lightweight|comfortable|natural|hair/i,
  },
  custom_styling: {
    id: 'custom_styling',
    text: 'custom haircut, styling and side-hair blending: skilled stylist cuts and shapes the hair patch right on your head so it matches your side hair and face shape cleanly',
    must: /cut|haircut|styling|styled|stylist|blend|blending|shape|face|setting|finish|look|looks/i,
  },
  servicing_maintenance: {
    id: 'servicing_maintenance',
    text: 'neat hair patch servicing and refixing: hygienic cleaning, secure refixing and proper aftercare advice so the patch stays fresh and long-lasting',
    must: /servic|refix|re-fix|maintenance|maintain|clean|cleaning|hygien|glue|tape|aftercare|care|long/i,
  },
  privacy_comfort: {
    id: 'privacy_comfort',
    text: 'privacy, hygiene and breathable daily comfort: respectful private fitting experience and lightweight breathable patch that feels comfortable even in Bhopal heat',
    must: /privacy|private|comfortable|comfort|breathable|lightweight|light|heat|sweat|hygien|clean|easy|wear/i,
  },
  honest_consultation: {
    id: 'honest_consultation',
    text: 'honest consultation and supportive staff: patient team that explains patch types, clipping vs bonding options and maintenance clearly without any pushy sales talk',
    must: /staff|team|consult|consultation|explain|guide|guidance|polite|friendly|helpful|honest|patient|behaviour|behav/i,
  },
  fair_pricing: {
    id: 'fair_pricing',
    text: 'genuine quality and fair pricing: good human hair quality at honest, reasonable rates compared to big clinics (do not mention exact rupee amounts)',
    must: /price|pricing|rate|rates|affordable|reasonable|fair|budget|value|worth|quality|genuine|cost/i,
  },
  confidence_boost: {
    id: 'confidence_boost',
    text: 'huge confidence boost: walked in hesitant about hair thinning/baldness and walked out looking years younger with natural, full hair',
    must: /confidence|confident|young|younger|happy|satisfied|bald|thinning|hair fall|hair loss|change|transform|new look/i,
  },
  repeat: {
    id: 'repeat',
    text: 'trusted regular studio in Bhopal: now come regularly to Hair Point on Kolar Road for servicing and gladly recommend them to anyone looking for hair solutions in Bhopal',
    must: /again|regular|always|recommend|friends|family|trust|trusted|dependable|months|service/i,
  },
};

// Frontend hair-point-bhopal/app/page.js ke exact chip labels (bilkul same rahenge)
const CHIPS = {
  'Natural Hair Patch': {
    id: 'chip_hair_patch',
    text: 'natural-looking, undetectable hair patch with ultra-thin breathable base and realistic hairline',
    must: /patch|hair patch|natural|hairline|undetectable|thin|lace|skin|blend|look/i,
  },
  'Non-Surgical Replacement': {
    id: 'chip_replacement',
    text: 'painless non-surgical hair replacement and secure hair fixing with instant results',
    must: /replacement|non-surgical|non surgical|fixing|painless|bonding|taping|clip|instant/i,
  },
  'Mens Hair Wigs': {
    id: 'chip_mens_wig',
    text: 'soft, natural human-hair men’s wigs matched properly to hair colour and texture',
    must: /men|mens|men's|gents|wig|wigs|human hair|texture|natural|hair/i,
  },
  'Ladies Wigs & Toppers': {
    id: 'chip_ladies_wig',
    text: 'natural scalp-parting ladies wigs and lightweight hair toppers for volume and grace',
    must: /ladies|women|female|wig|wigs|topper|parting|scalp|volume|lightweight/i,
  },
  'Custom Styling & Blending': {
    id: 'chip_styling',
    text: 'custom haircut and seamless blending of the patch with existing side hair and face shape',
    must: /cut|haircut|styling|styled|stylist|blend|blending|shape|face|finish/i,
  },
  'Patch Servicing & Care': {
    id: 'chip_servicing',
    text: 'hygienic hair patch servicing, cleaning, refixing and helpful maintenance guidance',
    must: /servic|refix|re-fix|maintenance|maintain|clean|cleaning|hygien|care|tape|glue/i,
  },
  'Privacy & Comfort': {
    id: 'chip_comfort',
    text: 'private, respectful consultation and lightweight breathable comfort for daily wear',
    must: /privacy|private|comfortable|comfort|breathable|lightweight|light|hygien|wear/i,
  },
  'Helpful Consultation': {
    id: 'chip_staff',
    text: 'polite, patient staff who explain patch options honestly without any pressure',
    must: /staff|team|consult|consultation|explain|guide|polite|friendly|helpful|honest/i,
  },
  'Fair Pricing': {
    id: 'chip_pricing',
    text: 'genuine human-hair quality at reasonable, transparent pricing in Bhopal',
    must: /price|pricing|rate|rates|affordable|reasonable|fair|budget|value|worth|quality/i,
  },
  'Kolar Road Bhopal': {
    id: 'chip_location',
    text: 'conveniently located near Sarvdharam Bridge on Kolar Six Lane Main Road, Bhopal',
    must: /bhopal|kolar|kolar road|sarvdharam|sagar homes|mg jewellers|hero motors|location/i,
  },
};

const ALL_TOPICS = [
  'location', 'hair_patch_natural', 'non_surgical_replacement', 'mens_wig',
  'ladies_wig_topper', 'custom_styling', 'servicing_maintenance',
  'privacy_comfort', 'honest_consultation', 'fair_pricing',
  'confidence_boost', 'repeat',
];

// Socio-Economic Class Matrix (Bhopal / Kolar Road / Shahpura / MP clients)
const PERSONAS = [
  { id: 'working_man_patch', cls: 'upper', text: 'a working professional in Bhopal who got a non-surgical hair patch after years of hair thinning, relieved by the natural hairline and huge confidence boost' },
  { id: 'groom_family', cls: 'upper', text: 'someone preparing for a wedding or family function in Bhopal who wanted an instant, natural hair transformation, warm and genuinely happy' },
  { id: 'ladies_wig_client', cls: 'upper', text: 'a woman from Bhopal who bought a natural scalp-parting ladies wig / hair topper here and appreciated the respectful privacy, lightweight feel and neat parting' },
  { id: 'local_kolar', cls: 'mass', text: 'a local customer from Kolar Road / Shahpura Bhopal, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'regular_servicing', cls: 'middle', text: 'a regular hair patch wearer who visits Hair Point on Kolar Road for monthly patch servicing, cleaning and refixing, practical and trusting tone' },
  { id: 'first_timer', cls: 'middle', text: 'someone who was nervous before trying a hair patch for the first time and was reassured by the patient, honest consultation and natural blending' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense client, few words, says only what mattered about natural look, comfort and fair rate' },
  { id: 'outstation_mp', cls: 'middle', text: 'a visitor who came to Bhopal from a nearby MP town after checking reviews for Hair Point, impressed by the human hair quality and quick fitting' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like hair patch, wig, natural, hairline, fitting, servicing, staff',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with what you visited for (men’s hair patch, non-surgical hair replacement, ladies wig or patch servicing)',
  'start with visiting Hair Point near Sarvdharam Bridge on Kolar Road in Bhopal',
  'start with how natural and undetectable the hairline and scalp parting looked after fitting',
  'start with being hesitant at first and feeling relieved after the honest consultation',
  'start with how lightweight and comfortable the hair patch or wig feels in daily wear',
  'start in the middle of a thought, casually',
  'start with the neat custom haircut and seamless blending with side hair',
  'start with your plain verdict in your own words',
];

// Middle-Part Story Diversity: beech ka flow har review me alag rahe
const MIDDLE_FLOWS = [
  'mention how cleanly the stylist matched the hair colour, density and cut so it blended seamlessly with your real hair',
  'highlight how breathable, soft and lightweight the ultra-thin patch or ladies wig feels even during long days',
  'describe how patiently the team explained clipping, taping and bonding options in a private, respectful setup',
  'talk about the hygienic servicing, secure refixing and practical maintenance tips shared after fitting',
  'focus on the genuine human-hair quality and fair, reasonable pricing compared to expensive hair clinics',
];

const ENDINGS = [
  'end with a small heartfelt thanks to the Hair Point team',
  'end by saying you would recommend Hair Point to anyone looking for a hair patch or wig in Bhopal',
  'end by saying getting this done brought back a lot of self-confidence',
  'end with a short plain remark about being completely happy with the natural look',
  'end with one line about it being a dependable hair replacement studio on Kolar Road',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You got a natural men’s hair patch fitted and styled here.',
  'You went for non-surgical hair replacement with front hairline blending.',
  'You purchased a natural scalp-parting ladies wig / hair topper here.',
  'You visited for hair patch servicing, cleaning and refixing.',
  'You tried a customized 100% human hair wig matched to your natural shade.',
];

// 2 crisp tone samples per language (input tokens bachane ke liye concise rakha hai)
const EXAMPLES = {
  ENGLISH: [
    'Visited Hair Point near Sarvdharam Bridge on Kolar Road for a hair patch, the hairline and side blending look so natural that even close friends could not tell.',
    'Got a natural scalp-parting ladies wig here, very lightweight and comfortable to wear, respectful privacy and honest guidance from the team',
  ],
  HINGLISH: [
    'kolar road bhopal me hair patch lagwane gaya tha, hairline aur side blending itni natural aayi ki bilkul asli baal lagte hain aur staff ne achhe se guide kiya.',
    'ladies wig aur hair patch servicing dono ke liye bahut achhi jagah hai bhopal me, quality genuine hai aur rate bhi reasonable laga',
  ],
};

/* =====================================================================
   ENGINE  (Locked Core Engine — English & Hinglish)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- 60-20-20 Weighted Random Length System (2 to 8 Lines) ---- */
const LENGTHS = [
  { w: 10, lines: 2, min: 13, max: 21, rule: 'TWO lines, about 14 to 20 words' },
  { w: 10, lines: 3, min: 21, max: 31, rule: 'THREE lines, about 22 to 30 words' },
  { w: 32, lines: 4, min: 30, max: 42, rule: 'FOUR lines, about 32 to 40 words' },
  { w: 28, lines: 5, min: 40, max: 54, rule: 'FIVE lines, about 42 to 52 words' },
  { w: 9,  lines: 6, min: 50, max: 66, rule: 'SIX lines, about 52 to 64 words' },
  { w: 7,  lines: 7, min: 58, max: 78, rule: 'SEVEN lines, about 60 to 75 words' },
  { w: 4,  lines: 8, min: 66, max: 90, rule: 'EIGHT lines, about 68 to 86 words' },
];

function chooseLength(recent, minLines = 2) {
  const lastTwo = recent.map((r) => r.lines).filter(Boolean).slice(-2);
  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  const fresh = pool.filter((x) => !lastTwo.includes(x.lines));
  if (fresh.length) pool = fresh;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Customer ne jo single chip chuna sirf wahi 1 keyword lo
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = SEO_KEYWORDS.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : SEO_KEYWORDS);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'baal', 'asli', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'hair', 'point', 'patch', 'wig', 'wigs', 'replacement', 'bhopal', 'kolar', 'road',
  'sarvdharam', 'madhya', 'pradesh', 'mens', 'ladies', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 50-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true; // Strict 36% similarity limit across last 120 reviews
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35; // 5 minute me 35 requests allowed
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (English & Hinglish) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || '').slice(0, 120);
  const category = String(body.category || '').slice(0, 200);
  const description = String(body.description || '').slice(0, 600);
  const city = String(body.city || '').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const hasServiceChip = chips.some((c) =>
    ['chip_hair_patch', 'chip_replacement', 'chip_mens_wig', 'chip_ladies_wig', 'chip_servicing'].includes(c.id)
  );
  const picked = !hasServiceChip && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const minLines = 2;
  const length = chooseLength(recent, minLines);
  const persona = choosePersona(recent);

  const primaryTopic = chips.length
    ? { id: chips[0].id, text: chips[0].text, must: chips[0].must }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  if (length.lines >= 4 && chance(0.65)) {
    const candidate = chooseTopic([...recent, { topic: primaryTopic.id }]);
    if (candidate.id !== primaryTopic.id) bonusTopic = candidate;
  }

  const opener = chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real customers typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = length.lines >= 3 && chance(0.5) ? pick(BUYER_LINES) + ' ' : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionStaff = false;
  const useEmoji = chance(0.08);

  const seo = chooseKeyword(recent);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Bhopal / MP customer on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Hair patch/wig/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You visited this ${SHOP_WORD} for ${PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- Main topic: ${primaryTopic.text}.
${extraChips.length ? `- ALSO cover these selected points: ${extraChips.map((c) => c.text).join('; ')}.` : bonusTopic ? `- Also weave in a short natural mention of ${bonusTopic.text}.` : '- Keep it focused on the main topic.'}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : ''}
- Length: ${length.rule}. Stay strictly inside this word count.
- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.
${mentionName ? `- Mention "Hair Point" once naturally.` : '- Do not repeat the full studio name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionStaff ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human customer praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- No fake facts: no other hair studio or clinic names, no exact rupee patch/wig prices or servicing charges, no fake discount percentages, no medical/surgical transplant claims.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 5) {
      review = trimToLimit(review, length.max + 3, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxAllowed = length.max + (strict ? 8 : 16);
    const minAllowed = Math.floor(length.min * (strict ? 0.72 : 0.60));

    if (words > maxAllowed) return { ok: false, error: 'Review too long.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
