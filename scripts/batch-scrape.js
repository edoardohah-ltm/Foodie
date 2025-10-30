/*
 Batch scraper for Stockholm restaurants
 - Reads a list of restaurant names (one per line) from an input file
 - Uses botasaurus-desktop-api Google Maps scraper to fetch reviews
 - Analyzes reviews to produce an AI-like summary and aspect keywords
 - Saves per-restaurant JSON files under data/restaurants/<slug>.json

 Usage:
   node scripts/batch-scrape.js --input scripts/restaurants-stockholm.txt --maxReviews 80 --location "Stockholm" --concurrency 2
*/

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Api from 'botasaurus-desktop-api';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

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

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function chunk(array, size) {
  const out = [];
  for (let i = 0; i < array.length; i += size) out.push(array.slice(i, i + size));
  return out;
}

function sleep(ms) {
  return new Promise(res => setTimeout(res, ms));
}

// --- Review analysis (distinctive) ---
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
  const avg = ratings.length ? ratings.reduce((a,b)=>a+b,0)/ratings.length : 0;
  const total = reviews.length;
  const { posCounts, negCounts } = aspectInfo;

  const hasCoffee = posCounts.coffee_pastry > 0;
  const hasSpecialties = posCounts.specialties > 0;
  const cozy = posCounts.atmosphere_vibe > 0;
  const warmService = posCounts.service_warm > 0;
  const queues = negCounts.slow_service > 0;
  const pricey = negCounts.pricey > 0;
  const noisy = negCounts.noisy_crowded > 0;

  // Extract signature dishes and motifs from the restaurant's own reviews
  const dishKeywords = {
    meatballs: ['meatball','meatballs','köttbulle','kottbulle'],
    ox_cheeks: ['ox cheek','ox cheeks','oxkind','oxkinder'],
    chantarelle: ['chantarelle','kantarell','chanterelle'],
    oysters: ['oyster','oysters'],
    risotto: ['risotto'],
    steak: ['steak','entrecote','tenderloin'],
    fish: ['cod','char','salmon','turbot','hake'],
    pancakes: ['pancake','pancakes'],
    benedict: ['eggs benedict','benedict'],
    burrito: ['burrito'],
    acai: ['acai'],
    cardamom_bun: ['cardamom bun','kardemumma'],
  };
  const dishCounts = {};
  for (const [key, words] of Object.entries(dishKeywords)) dishCounts[key] = 0;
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
    .map(([k,c])=> ({ key:k, count:c }));
  const dishLabels = {
    meatballs: 'meatballs', ox_cheeks: 'ox cheeks', chantarelle: 'chanterelle toast',
    oysters: 'oysters', risotto: 'risotto', steak: 'steak', fish: 'fish dishes',
    pancakes: 'pancakes', benedict: 'eggs Benedict', burrito: 'breakfast burrito',
    acai: 'açaí bowls', cardamom_bun: 'cardamom buns',
  };

  const lines = [];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  if (topDishes.length > 0) {
    const dishText = topDishes
      .map(d => dishLabels[d.key] || d.key.replace('_',' '))
      .join(', ');
    lines.push(`${restaurantName} keeps getting called out for ${dishText} in recent reviews.`);
  } else if (hasSpecialties) {
    lines.push(`${restaurantName} wins repeat mentions for the kind of signature plates people return for.`);
  } else if (hasCoffee) {
    lines.push(`${restaurantName} draws guests for serious coffee and pastries alongside satisfying plates.`);
  } else if (cozy) {
    lines.push(`${restaurantName} leans into a cozy, design‑forward room where people linger over conversation.`);
  } else {
    lines.push(`${restaurantName} shows up as a reliable pick with food and service guests actually praise.`);
  }

  const flavorBit = posCounts.food_quality > 0 ? 'flavor‑forward dishes' : 'well‑executed plates';
  const serviceBit = warmService ? 'warm, attentive staff' : 'steady service';
  const vibeBit = cozy ? 'a relaxed, stylish setting' : 'a lively room';
  lines.push(`Expect ${flavorBit}, ${serviceBit}, and ${vibeBit}.`);

  const tradeoffs = [];
  if (queues) tradeoffs.push('queues or slower pacing at peak hours');
  if (noisy) tradeoffs.push('a busier, noisier room at times');
  if (pricey) tradeoffs.push('prices that can feel high');
  if (posCounts.value_portion > 0) tradeoffs.push('generous portions that help value');
  if (tradeoffs.length) {
    const intros = [
      'Worth noting:',
      'Small caveats:',
      'What guests flag:',
      'On the flip side:',
      'Keep in mind:'
    ];
    lines.push(`${pick(intros)} ${tradeoffs.join('; ')}.`);
  }

  const negDetails = extractNegativeDetails(reviews);
  if (negDetails.length > 0) {
    const starters = ['Some reviews specifically mention', 'Guests sometimes note', 'Occasional feedback calls out'];
    const spec = negDetails.length === 1 ? negDetails[0] : `${negDetails[0]}${negDetails[1] ? ` and ${negDetails[1]}` : ''}`;
    lines.push(`${pick(starters)} ${spec}.`);
  }

  const closers = hasCoffee
    ? [
        'Ideal for coffee‑first brunchers who still want real plates.',
        'Great when you want café‑level coffee with a proper meal.'
      ]
    : (topDishes.length > 0 || hasSpecialties)
    ? [
        'Best with friends: share a few house favorites and compare notes.',
        'A share‑friendly menu that rewards trying a couple of signatures.'
      ]
    : [
        'Easy to recommend when you want a meal that still feels a bit special.',
        'A safe bet for a relaxed meal without compromising on flavor.'
      ];
  lines.push(pick(closers));

  return lines.join(' ');
}

function analyzeReviews(restaurantName, reviews) {
  if (!reviews || reviews.length === 0) {
    return { summary: '', positiveKeywords: [], negativeKeywords: [], avgRating: 0 };
  }

  const ratings = reviews.map(r => Number(r.rating)||0).filter(Boolean);
  const avgRating = ratings.length ? ratings.reduce((a,b)=>a+b,0)/ratings.length : 0;
  const aspectInfo = extractAspectKeywords(reviews);
  const summary = craftDistinctiveSummary(restaurantName, reviews, aspectInfo);

  const negativeDetails = extractNegativeDetails(reviews);
  return { summary, positiveKeywords: aspectInfo.positiveKeywords, negativeKeywords: aspectInfo.negativeKeywords, avgRating: avgRating, negativeDetails };
}

async function scrapeRestaurantOnce(restaurantName, { location, maxReviews }) {
  const api = new Api({ createResponseFiles: false });
  const data = {
    queries: [`${restaurantName} ${location}`],
    country: null,
    business_type: 'restaurant',
    max_cities: null,
    randomize_cities: false,
    api_key: '',
    enable_reviews_extraction: true,
    max_reviews: maxReviews,
    reviews_sort: 'newest',
    reviews_query: '',
    lang: 'en',
    max_results: 1,
    coordinates: '',
    zoom_level: 14,
  };

  const taskResponse = await api.createSyncTask({ data, scraperName: 'google_maps_scraper' });
  const task = taskResponse[0];
  const results = await api.getTaskResults({ taskId: task.id });

  if (!results || !results.results || results.results.length === 0) {
    return null;
  }

  const r = results.results[0];

  const featuredReviews = (r.featured_reviews || []).map(review => ({
    id: review.review_id || Math.random().toString(),
    author: review.name,
    rating: review.rating,
    text: review.review_text || '',
    date: review.published_at,
    helpful: review.total_number_of_reviews_by_reviewer || 0,
  }));

  const detailedReviews = (r.detailed_reviews || []).map(review => ({
    id: review.review_id || Math.random().toString(),
    author: review.name,
    rating: review.rating,
    text: review.review_text || '',
    date: review.published_at,
    helpful: review.total_number_of_reviews_by_reviewer || 0,
  }));

  const allReviews = [...featuredReviews, ...detailedReviews];
  const cleaned = allReviews
    .filter(rv => typeof rv.text === 'string' && rv.text.trim().length > 0)
    .map(rv => ({ ...rv, rating: Number(rv.rating) || 0 }));

  return {
    placeId: r.place_id,
    name: r.name,
    rating: r.rating,
    totalReviews: r.reviews,
    address: r.address,
    mainCategory: r.main_category,
    categories: r.categories,
    coordinates: r.coordinates,
    reviews: cleaned,
  };
}

async function runBatch({ inputPath, location, maxReviews, concurrency, outDir }) {
  ensureDir(outDir);

  const names = readLines(inputPath);
  console.log(`Found ${names.length} restaurant names in ${inputPath}`);

  const todo = names.map(name => ({ name, slug: toSlug(name) }));
  const groups = chunk(todo, concurrency);

  for (const [gIndex, group] of groups.entries()) {
    console.log(`\nBatch ${gIndex + 1}/${groups.length} — ${group.map(g => g.name).join(', ')}`);

    const promises = group.map(async ({ name, slug }) => {
      const outFile = path.join(outDir, `${slug}.json`);
      if (fs.existsSync(outFile)) {
        console.log(`↷ Skipping existing: ${name}`);
        return { name, slug, skipped: true };
      }

      try {
        console.log(`🔎 Scraping: ${name}`);
        const scraped = await scrapeRestaurantOnce(name, { location, maxReviews });
        if (!scraped) {
          console.log(`❌ Not found: ${name}`);
          return { name, slug, ok: false };
        }

        const analysis = analyzeReviews(scraped.name, scraped.reviews);
        const payload = {
          restaurant: {
            id: scraped.placeId,
            name: scraped.name,
            rating: scraped.rating,
            totalReviews: scraped.totalReviews,
            address: scraped.address,
            category: scraped.mainCategory,
            coordinates: scraped.coordinates,
          },
          ai: {
            summary: analysis.summary,
            positiveKeywords: analysis.positiveKeywords,
            negativeKeywords: analysis.negativeKeywords,
            avgRatingFromReviews: analysis.avgRating,
          },
          reviews: scraped.reviews,
          scrapedAt: new Date().toISOString(),
          source: 'google_maps_scraper',
        };

        writeJSON(outFile, payload);
        console.log(`✅ Saved: ${outFile}`);
        return { name, slug, ok: true };
      } catch (err) {
        console.error(`✖ Error for ${name}:`, err.message);
        return { name, slug, ok: false, error: err.message };
      }
    });

    await Promise.all(promises);
    await sleep(1500); // small pause between batches
  }
}

function parseArgs() {
  const args = process.argv.slice(2);
  const out = {
    input: null,
    location: 'Stockholm',
    maxReviews: 80,
    concurrency: 2,
  };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--input') out.input = args[++i];
    else if (a === '--location') out.location = args[++i];
    else if (a === '--maxReviews') out.maxReviews = Number(args[++i]) || out.maxReviews;
    else if (a === '--concurrency') out.concurrency = Number(args[++i]) || out.concurrency;
  }
  return out;
}

async function main() {
  const { input, location, maxReviews, concurrency } = parseArgs();
  if (!input) {
    console.error('Missing --input path. Example: --input scripts/restaurants-stockholm.txt');
    process.exit(1);
  }

  const inputPath = path.isAbsolute(input) ? input : path.join(__dirname, '..', input);
  const outDir = path.join(__dirname, '..', 'data', 'restaurants');
  ensureDir(path.dirname(outDir));
  ensureDir(outDir);

  console.log('Starting batch scrape with settings:');
  console.log(`- Input: ${inputPath}`);
  console.log(`- Location: ${location}`);
  console.log(`- Max Reviews: ${maxReviews}`);
  console.log(`- Concurrency: ${concurrency}`);

  await runBatch({ inputPath, location, maxReviews, concurrency, outDir });
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});


