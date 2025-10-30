/*
 Recompute AI summaries/keywords for existing scraped JSONs (no new scraping)
 Usage:
   node scripts/reanalyze-ai.js --input scripts/stockholm-batch-1.txt
   node scripts/reanalyze-ai.js --input scripts/brunch-10.txt
 Overwrites ai fields in data/restaurants/<slug>.json
*/

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function toSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function readLines(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  return raw
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(Boolean);
}

function countMentions(reviews, patterns) {
  const counts = {};
  for (const key of Object.keys(patterns)) counts[key] = 0;
  for (const r of reviews) {
    const t = (r.text || '').toLowerCase();
    for (const [key, list] of Object.entries(patterns)) {
      for (const p of list) {
        if (t.includes(p)) { counts[key]++; break; }
      }
    }
  }
  return counts;
}

function extractAspectKeywords(reviews) {
  const positiveMap = {
    food_quality: ['delicious','tasty','flavorful','well-cooked','fresh','perfectly cooked','crispy','tender','juicy','amazing'],
    coffee_pastry: ['coffee','espresso','flat white','cappuccino','pastry','bun','croissant','cardamom','cinnamon','princess cake'],
    service_warm: ['friendly','attentive','welcoming','helpful','professional','kind','nice staff','great service'],
    atmosphere_vibe: ['cozy','vibe','ambiance','atmosphere','beautiful','stylish','elegant','interior','design','decor'],
    value_portion: ['worth it','good value','generous portion','big portion','portion size'],
    specialties: ['meatballs','pancakes','avocado toast','eggs benedict','burrito','acai','risotto','salmon','calamari','tuna','cardamom bun','ox cheek','chanterelle','oyster','steak'],
    diet_options: ['vegan','vegetarian','gluten free','gluten-free','dairy free','lactose free'],
  };

  const negativeMap = {
    pricey: ['expensive','overpriced','pricey','not worth'],
    slow_service: ['slow service','long wait','waited','queue','line','virtual queue'],
    noisy_crowded: ['noisy','crowded','packed','loud','acoustics'],
    inconsistency: ['inconsistent','bland','cold','too sweet','too salty','overcooked','undercooked','dry','burnt','watery','soggy'],
  };

  const posCounts = countMentions(reviews, positiveMap);
  const negCounts = countMentions(reviews, negativeMap);

  const positiveKeywords = Object.entries(posCounts)
    .sort((a,b)=>b[1]-a[1])
    .flatMap(([k,c])=> c>0 ? [
      k==='food_quality' ? 'great food' :
      k==='coffee_pastry' ? 'excellent coffee & pastries' :
      k==='service_warm' ? 'warm, attentive service' :
      k==='atmosphere_vibe' ? 'cozy, stylish atmosphere' :
      k==='value_portion' ? 'generous portions, good value' :
      k==='specialties' ? 'standout signature dishes' :
      k==='diet_options' ? 'good vegan/veggie options' : null
    ] : [])
    .filter(Boolean)
    .slice(0, 6);

  const negativeKeywords = Object.entries(negCounts)
    .sort((a,b)=>b[1]-a[1])
    .flatMap(([k,c])=> c>0 ? [
      k==='pricey' ? 'can feel pricey' :
      k==='slow_service' ? 'queues / slower service at peak' :
      k==='noisy_crowded' ? 'busy and noisy at times' :
      k==='inconsistency' ? 'some inconsistency in dishes' : null
    ] : [])
    .filter(Boolean)
    .slice(0, 5);

  return { positiveKeywords, negativeKeywords, posCounts, negCounts };
}

function extractNegativeDetails(reviews) {
  const patterns = [
    { match: ['too salty','very salty','saltiness'], label: 'some dishes too salty' },
    { match: ['overcooked','undercooked','raw inside','dry'], label: 'doneness issues on some dishes' },
    { match: ['cold','lukewarm'], label: 'food arrived cold' },
    { match: ['small portion','tiny portion','portion too small'], label: 'smaller portions than expected' },
    { match: ['crowded','cramped','tight seating','tables close','elbows'], label: 'tight seating when busy' },
    { match: ['noisy','loud','acoustics','echo'], label: 'loud room/acoustics' },
    { match: ['long wait','queue','queued','waiting list','virtual queue','45 minutes','1 hour'], label: 'long waits at peak times' },
    { match: ['slow service','slow between','time between courses','rushed out','pacing'], label: 'service pacing issues' },
    { match: ['rude','cold service','attitude','unfriendly','arrogant'], label: 'service can feel unfriendly' },
    { match: ['expensive','overpriced','pricey','not worth'], label: 'price can feel high for what you get' },
    { match: ['sauce','heavy','mayonnaise','drowned'], label: 'sauces can feel heavy' },
  ];
  const score = {};
  for (const p of patterns) score[p.label] = 0;
  for (const r of reviews) {
    const t = (r.text || '').toLowerCase();
    for (const p of patterns) {
      if (p.match.some(m => t.includes(m))) score[p.label]++;
    }
  }
  return Object.entries(score)
    .filter(([,c]) => c > 0)
    .sort((a,b)=>b[1]-a[1])
    .slice(0, 3)
    .map(([label]) => label);
}

function craftDistinctiveSummary(restaurantName, reviews, aspectInfo) {
  const ratings = reviews.map(r => Number(r.rating)||0).filter(Boolean);
  const { posCounts, negCounts } = aspectInfo;

  const hasCoffee = posCounts.coffee_pastry > 0;
  const hasSpecialties = posCounts.specialties > 0;
  const cozy = posCounts.atmosphere_vibe > 0;
  const warmService = posCounts.service_warm > 0;
  const queues = negCounts.slow_service > 0;
  const pricey = negCounts.pricey > 0;
  const noisy = negCounts.noisy_crowded > 0;

  const dishKeywords = {
    meatballs: ['meatball','meatballs','köttbulle','kottbulle'],
    ox_cheeks: ['ox cheek','ox cheeks','oxkind'],
    chanterelle: ['chanterelle','kantarell'],
    oysters: ['oyster','oysters'],
    risotto: ['risotto'],
    steak: ['steak','entrecote','tenderloin'],
    fish: ['cod','char','salmon','turbot','hake','trout'],
    pancakes: ['pancake','pancakes'],
    benedict: ['eggs benedict','benedict'],
    burrito: ['burrito'],
    acai: ['acai','açaí'],
    cardamom_bun: ['cardamom bun','kardemumma']
  };
  const dishCounts = {};
  for (const [key] of Object.entries(dishKeywords)) dishCounts[key] = 0;
  for (const r of reviews) {
    const t = (r.text || '').toLowerCase();
    for (const [key, words] of Object.entries(dishKeywords)) {
      if (words.some(w => t.includes(w))) dishCounts[key]++;
    }
  }
  const topDishes = Object.entries(dishCounts)
    .filter(([,c]) => c > 0)
    .sort((a,b)=>b[1]-a[1])
    .slice(0, 3)
    .map(([k,c])=>k);
  const dishLabels = {
    meatballs: 'meatballs', ox_cheeks: 'ox cheeks', chanterelle: 'chanterelle toast',
    oysters: 'oysters', risotto: 'risotto', steak: 'steak', fish: 'fish dishes',
    pancakes: 'pancakes', benedict: 'eggs Benedict', burrito: 'breakfast burrito',
    acai: 'açaí bowls', cardamom_bun: 'cardamom buns'
  };

  // Environment extraction (room/vibe specifics)
  const envTerms = [
    { words: ['rooftop','terrace','skybar','view','panorama'], label: 'rooftop views' },
    { words: ['cozy','candlelit','intimate','snug','warm lighting'], label: 'cozy, intimate room' },
    { words: ['bustling','busy','lively','vibrant'], label: 'bustling energy' },
    { words: ['loud','noisy','acoustics','echo'], label: 'loud acoustics' },
    { words: ['design','stylish','elegant','beautiful interior','art deco','cinema'], label: 'design‑forward interior' },
    { words: ['historic','classic','old‑school','traditional'], label: 'classic, historic feel' },
    { words: ['bar seating','counter','chef’s counter','open kitchen'], label: 'bar/counter by the open kitchen' },
    { words: ['queue','line','walk‑in','no reservation','virtual queue'], label: 'expect a queue at peak' },
  ];
  const envHits = new Set();
  for (const r of reviews) {
    const t = (r.text || '').toLowerCase();
    for (const e of envTerms) {
      if (e.words.some(w => t.includes(w))) envHits.add(e.label);
    }
  }

  const lines = [];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  if (topDishes.length > 0) {
    const dishText = topDishes.map(k => dishLabels[k] || k.replace('_',' ')).join(', ');
    lines.push(`${restaurantName} keeps getting praised for ${dishText} in recent reviews.`);
  } else if (hasSpecialties) {
    lines.push(`${restaurantName} earns repeat shout‑outs for signature plates regulars recommend.`);
  } else if (hasCoffee) {
    lines.push(`${restaurantName} pulls in guests for serious coffee and fresh bakes alongside satisfying plates.`);
  } else if (cozy) {
    lines.push(`${restaurantName} leans into a cozy, design‑forward space where people linger.`);
  } else {
    lines.push(`${restaurantName} shows up as a steady pick with food and service people actually praise.`);
  }

  const flavorBit = posCounts.food_quality > 0 ? 'flavor‑forward dishes' : 'well‑executed plates';
  const serviceBit = warmService ? 'warm, attentive staff' : 'steady service';
  const vibeBit = cozy ? 'a relaxed, stylish setting' : 'a lively room';
  lines.push(`Expect ${flavorBit}, ${serviceBit}, and ${vibeBit}.`);

  // Add explicit environment line if found
  if (envHits.size > 0) {
    const envList = Array.from(envHits).slice(0, 3).join(' · ');
    lines.push(`Room feel: ${envList}.`);
  }

  const tradeoffs = [];
  if (queues) tradeoffs.push('queues or slower pacing at peak hours');
  if (noisy) tradeoffs.push('a busier, noisier room at times');
  if (pricey) tradeoffs.push('prices that can feel high');
  if (posCounts.value_portion > 0) tradeoffs.push('generous portions that help value');
  if (tradeoffs.length) {
    const intros = ['Worth noting:', 'Heads‑up:', 'Guests point out:', 'If there’s a rub:', 'Minor drawbacks:'];
    lines.push(`${pick(intros)} ${tradeoffs.join('; ')}.`);
  }

  // Add one extra sentence with a specific complaint if present
  const negDetails = extractNegativeDetails(reviews);
  if (negDetails.length > 0) {
    const starters = ['A few reviews specifically mention', 'Some diners note', 'Occasional feedback calls out'];
    const joiner = negDetails.length === 1 ? negDetails[0] : `${negDetails[0]}${negDetails[1] ? ` and ${negDetails[1]}` : ''}`;
    lines.push(`${pick(starters)} ${joiner}.`);
  }

  const closers = hasCoffee
    ? [
        'Ideal for caffeine die‑hards who still want a proper meal.',
        'Great when coffee quality matters as much as brunch.'
      ]
    : (topDishes.length > 0 || hasSpecialties)
    ? [
        'Best for sharing: order a couple of signatures and pass plates.',
        'Gather a few friends and lean into the house favorites.'
      ]
    : [
        'Easy to recommend when you want relaxed but considered cooking.',
        'A confident choice for a no‑drama, flavorful meal.'
      ];
  lines.push(pick(closers));

  return lines.join(' ');
}
function extractKeyLines(reviews, maxLines = 8) {
  const sentences = [];
  for (const r of reviews) {
    const text = (r.text || '').trim();
    if (!text) continue;
    // Split into sentences and filter by length
    const parts = text
      .replace(/\n+/g,' ')
      .split(/(?<=[.!?])\s+/)
      .map(s => s.trim())
      .filter(s => s.length >= 40 && s.length <= 220);
    // Prefer sentences that mention food, service, atmosphere, price
    const priority = parts.filter(s => /food|dish|menu|service|staff|atmos|vibe|cozy|noisy|price|expensive|value|queue|wait|view|rooftop|wine|coffee/i.test(s));
    const chosen = priority.length ? priority[0] : (parts[0] || null);
    if (chosen) sentences.push(chosen);
    if (sentences.length >= maxLines) break;
  }
  // Remove near duplicates
  const unique = [];
  for (const s of sentences) {
    if (!unique.some(u => s.toLowerCase() === u.toLowerCase())) unique.push(s);
  }
  return unique.slice(0, maxLines);
}

function analyzeReviews(restaurantName, reviews) {
  const ratings = reviews.map(r => Number(r.rating)||0).filter(Boolean);
  const avgRating = ratings.length ? ratings.reduce((a,b)=>a+b,0)/ratings.length : 0;
  const aspectInfo = extractAspectKeywords(reviews);
  const summary = craftDistinctiveSummary(restaurantName, reviews, aspectInfo);
  const negativeDetails = extractNegativeDetails(reviews);
  const keyLines = extractKeyLines(reviews, 8);
  return { summary, positiveKeywords: aspectInfo.positiveKeywords, negativeKeywords: aspectInfo.negativeKeywords, negativeDetails, keyLines, avgRating };
}

function parseArgs() {
  const args = process.argv.slice(2);
  const out = { input: null };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--input') out.input = args[++i];
  }
  return out;
}

async function main() {
  const { input } = parseArgs();
  if (!input) {
    console.error('Missing --input path');
    process.exit(1);
  }
  const inputPath = path.isAbsolute(input) ? input : path.join(__dirname, '..', input);
  const names = readLines(inputPath);

  for (const name of names) {
    const primarySlug = toSlug(name);
    const candidates = [primarySlug, primarySlug.includes('stockholm') ? primarySlug : `${primarySlug}-stockholm`];
    let filePath = null;
    for (const cand of candidates) {
      const p = path.join(__dirname, '..', 'data', 'restaurants', `${cand}.json`);
      if (fs.existsSync(p)) { filePath = p; break; }
    }
    if (!filePath) {
      console.warn(`Missing JSON for: ${name}`);
      continue;
    }
    const json = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const reviews = Array.isArray(json.reviews) ? json.reviews : [];
    // Ensure we analyze at least 30 reviews if available
    const sample = reviews.slice(0, Math.max(30, Math.min(50, reviews.length)));
    const analysis = analyzeReviews(json.restaurant?.name || name, sample);
    json.ai = {
      summary: analysis.summary,
      positiveKeywords: analysis.positiveKeywords,
      negativeKeywords: analysis.negativeKeywords,
      negativeDetails: analysis.negativeDetails,
      keyLines: analysis.keyLines,
      avgRatingFromReviews: analysis.avgRating,
    };
    fs.writeFileSync(filePath, JSON.stringify(json, null, 2), 'utf8');
    console.log(`Updated AI summary: ${path.basename(filePath)}`);
  }
}

main().catch(err => { console.error(err); process.exit(1); });


