/*
 Build exploreAll.generated.json from scraped restaurant JSONs
 Usage:
   node scripts/build-explore-all.js --input scripts/stockholm-batch-1.txt
 Output:
   services/exploreAll.generated.json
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

function buildEntry(json) {
  const name = json.restaurant?.name || 'Unknown';
  const address = json.restaurant?.address || 'Stockholm, Sweden';
  const userRating = Number(json.restaurant?.rating) || 4.2;
  const reviews = Array.isArray(json.reviews) ? json.reviews : [];
  const ratings = reviews.map(r => Number(r.rating)||0).filter(Boolean);
  const avgFromReviews = ratings.length ? ratings.reduce((a,b)=>a+b,0)/ratings.length : userRating;

  return {
    id: toSlug(name),
    name,
    cuisine: json.restaurant?.mainCategory || json.restaurant?.category || 'Restaurant',
    location: address.includes('Stockholm') ? address : `${address}, Stockholm`,
    aiRating: Math.max(0, Math.min(10, (avgFromReviews || userRating) * 2)),
    userRating,
    priceRange: '$$-$$$',
    reviews: reviews.length,
    description: (json.ai?.summary || '').slice(0, 180),
    aiDataLoaded: true,
    aiSummary: json.ai?.summary || '',
    positiveKeywords: json.ai?.positiveKeywords || [],
    negativeKeywords: json.ai?.negativeKeywords || [],
    negativeDetails: json.ai?.negativeDetails || [],
    reviewHighlights: Array.isArray(json.ai?.keyLines) ? json.ai.keyLines.slice(0,8) : [],
    googleMapsReviews: pickReviews(reviews, 10),
  };
}

function parseArgs() {
  const args = process.argv.slice(2);
  const out = { input: null, output: null };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--input') out.input = args[++i];
    else if (a === '--output') out.output = args[++i];
  }
  return out;
}

async function main() {
  const { input, output } = parseArgs();
  if (!input) {
    console.error('Missing --input path to list of restaurants');
    process.exit(1);
  }

  const inputPath = path.isAbsolute(input) ? input : path.join(__dirname, '..', input);
  const names = readLines(inputPath);
  const out = [];

  for (const name of names) {
    const primarySlug = toSlug(name);
    // try with "stockholm" suffix too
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
    out.push(buildEntry(json));
  }

  let outPath = path.join(__dirname, '..', 'services', 'exploreAll.generated.json');
  if (output) {
    outPath = path.isAbsolute(output) ? output : path.join(__dirname, '..', output);
    const outDir = path.dirname(outPath);
    if (!fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
    }
  }
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2), 'utf8');
  console.log(`Wrote ${out.length} entries to ${outPath}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});


