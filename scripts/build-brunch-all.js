/*
 Build brunchAll.generated.json from scraped restaurant JSONs
 Usage:
   node scripts/build-brunch-all.js --input scripts/brunch-10.txt
 Output:
   services/brunchAll.generated.json (used by RestaurantService)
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

function pickReviews(reviews, count = 10) {
  if (!Array.isArray(reviews)) return [];
  return reviews.slice(0, count).map((r, idx) => ({
    id: r.id || `review_${idx + 1}`,
    author: r.author || 'Anonymous',
    rating: r.rating || 0,
    text: r.text || '',
    date: r.date || '',
    helpful: r.helpful || 0,
  }));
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
    specialties: ['meatballs','pancakes','avocado toast','eggs benedict','burrito','acai','risotto','salmon','calamari','tuna','cardamom bun'],
    diet_options: ['vegan','vegetarian','gluten free','gluten-free','dairy free','lactose free'],
  };

  const negativeMap = {
    pricey: ['expensive','overpriced','pricey','not worth'],
    slow_service: ['slow service','long wait','waited','queue','line','virtual queue'],
    noisy_crowded: ['noisy','crowded','packed','loud'],
    inconsistency: ['inconsistent','bland','cold','too sweet','too salty','overcooked','undercooked','dry'],
    seating_small: ['small space','tight seating','no table','dirty table','no seat'],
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
      k==='inconsistency' ? 'some inconsistency in dishes' :
      k==='seating_small' ? 'tight seating at rush hours' : null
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
  const avg = ratings.length ? ratings.reduce((a,b)=>a+b,0)/ratings.length : 0;
  const total = reviews.length;
  const { posCounts, negCounts } = aspectInfo;

  // Detect signatures
  const hasCoffee = posCounts.coffee_pastry > 0;
  const hasSpecialties = posCounts.specialties > 0;
  const cozy = posCounts.atmosphere_vibe > 0;
  const warmService = posCounts.service_warm > 0;
  const queues = negCounts.slow_service > 0;
  const pricey = negCounts.pricey > 0;
  const noisy = negCounts.noisy_crowded > 0;

  // Extract top dishes for specificity
  const dishKeywords = {
    meatballs: ['meatball','meatballs','köttbulle','kottbulle'],
    pancakes: ['pancake','pancakes'],
    benedict: ['eggs benedict','benedict'],
    burrito: ['burrito'],
    acai: ['acai','açaí'],
    toast: ['avocado toast','egg toast','toast'],
    cardamom_bun: ['cardamom bun','kardemumma'],
    risotto: ['risotto'],
  };
  const dishCounts = {};
  for (const [k] of Object.entries(dishKeywords)) dishCounts[k] = 0;
  for (const r of reviews) {
    const t = (r.text || '').toLowerCase();
    for (const [k, list] of Object.entries(dishKeywords)) {
      if (list.some(w => t.includes(w))) dishCounts[k]++;
    }
  }
  const topDishes = Object.entries(dishCounts)
    .filter(([,c])=>c>0)
    .sort((a,b)=>b[1]-a[1])
    .slice(0,3)
    .map(([k,c])=>({ key:k, count:c }));
  const dishLabels = {
    meatballs: 'meatballs', pancakes: 'pancakes', benedict: 'eggs Benedict',
    burrito: 'breakfast burrito', acai: 'açaí bowls', toast: 'avocado/egg toasts',
    cardamom_bun: 'cardamom buns', risotto: 'risotto'
  };

  const lines = [];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  if (topDishes.length > 0) {
    const dishText = topDishes.map(d => dishLabels[d.key] || d.key).join(', ');
    lines.push(`${restaurantName} keeps getting singled out for ${dishText} in recent brunch write‑ups.`);
  } else if (hasSpecialties) {
    lines.push(`${restaurantName} has the kind of signatures people return for.`);
  } else if (hasCoffee) {
    lines.push(`${restaurantName} draws coffee‑minded brunchers for serious cups and fresh bakes.`);
  } else if (cozy) {
    lines.push(`${restaurantName} leans into a cozy, light‑filled room where people linger and chat.`);
  } else {
    lines.push(`${restaurantName} shows up as a dependable brunch stop with food and service guests praise.`);
  }

  // Middle sentence: what defines the experience
  const flavorBit = posCounts.food_quality > 0 ? 'flavor-forward dishes' : 'well-executed plates';
  const serviceBit = warmService ? 'warm, attentive staff' : 'steady service';
  const vibeBit = cozy ? 'a relaxed, stylish setting' : 'a lively room';
  lines.push(`Expect ${flavorBit}, ${serviceBit}, and ${vibeBit} that suits lazy weekends and meetups.`);

  // Nuance: trade-offs
  const tradeoffs = [];
  if (queues) tradeoffs.push('queues or slower pacing at peak hours');
  if (noisy) tradeoffs.push('a busier, noisier room at times');
  if (pricey) tradeoffs.push('prices that can feel high');
  if (posCounts.value_portion > 0) tradeoffs.push('generous portions that help value');

  if (tradeoffs.length) {
    const intros = ['Worth noting:', 'Heads‑up:', 'Guests often mention:', 'If there’s a quibble:', 'Minor gripes:'];
    lines.push(`${pick(intros)} ${tradeoffs.join('; ')}.`);
  }

  // Closing: who it's for
  if (hasCoffee) {
    lines.push(`Best for coffee lovers and pastry fans who still want real brunch plates, not just a fika.`);
  } else if (hasSpecialties) {
    lines.push(`Best for groups who like sharing a few standout dishes and trying the house favorites.`);
  } else {
    lines.push(`A solid pick if you want an easy brunch that still feels a bit special.`);
  }

  return lines.join(' ');
}

function buildEntry(json) {
  const name = json.restaurant?.name || 'Unknown';
  const address = json.restaurant?.address || 'Stockholm, Sweden';
  const googleRating = Number(json.restaurant?.rating) || 4.2;
  const reviews = Array.isArray(json.reviews) ? json.reviews : [];
  const ratings = reviews.map(r => Number(r.rating)||0).filter(Boolean);
  const avgFromReviews = ratings.length ? ratings.reduce((a,b)=>a+b,0)/ratings.length : googleRating;

  const aspectInfo = extractAspectKeywords(reviews);
  const aiSummary = craftDistinctiveSummary(name, reviews, aspectInfo);

  return {
    id: toSlug(name),
    name,
    cuisine: 'Brunch',
    location: address.includes('Stockholm') ? address : `${address}, Stockholm`,
    aiRating: Math.max(0, Math.min(10, (avgFromReviews || googleRating) * 2)),
    userRating: googleRating,
    priceRange: '$$-$$$',
    reviews: reviews.length,
    description: aiSummary.slice(0, 180),
    aiDataLoaded: true,
    aiSummary,
    positiveKeywords: aspectInfo.positiveKeywords,
    negativeKeywords: aspectInfo.negativeKeywords,
    negativeDetails: extractNegativeDetails(reviews),
    googleMapsReviews: pickReviews(reviews, 10),
  };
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
    console.error('Missing --input path to list of restaurants');
    process.exit(1);
  }

  const inputPath = path.isAbsolute(input) ? input : path.join(__dirname, '..', input);
  const names = readLines(inputPath);
  const out = [];

  for (const name of names) {
    // Try slug as-is first
    const primarySlug = toSlug(name);
    let filePath = path.join(__dirname, '..', 'data', 'restaurants', `${primarySlug}.json`);
    if (!fs.existsSync(filePath)) {
      // Fallback: append "stockholm" if not present
      const fallbackSlug = primarySlug.includes('stockholm') ? primarySlug : `${primarySlug}-stockholm`;
      const fallbackPath = path.join(__dirname, '..', 'data', 'restaurants', `${fallbackSlug}.json`);
      if (fs.existsSync(fallbackPath)) {
        filePath = fallbackPath;
      } else {
        console.warn(`Missing JSON for: ${name} -> ${filePath}`);
        continue;
      }
    }
    const json = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    out.push(buildEntry(json));
  }

  const outPath = path.join(__dirname, '..', 'services', 'brunchAll.generated.json');
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2), 'utf8');
  console.log(`Wrote ${out.length} entries to ${outPath}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});


