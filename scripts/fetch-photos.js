/*
 Fetch Google Places photos for restaurants using place_id from data/restaurants/*.json
 Requires: GOOGLE_MAPS_API_KEY in env

 Usage:
   node scripts/fetch-photos.js
*/

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT = path.join(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data', 'restaurants');
const ASSETS_DIR = path.join(ROOT, 'assets', 'restaurants');
const OUTPUT_MAP_FILE = path.join(ROOT, 'services', 'restaurantImages.generated.js');

const API_KEY = process.env.GOOGLE_MAPS_API_KEY;
if (!API_KEY) {
  console.error('Missing GOOGLE_MAPS_API_KEY in environment.');
  process.exit(1);
}

function toSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return await res.json();
}

async function fetchPhoto(placeId, outPath) {
  // Get photo_reference via Place Details
  const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(placeId)}&fields=photos,name&key=${API_KEY}`;
  const details = await fetchJson(detailsUrl);
  const refs = details?.result?.photos || [];
  if (!refs.length) return false;
  const photoRef = refs[0].photo_reference;
  if (!photoRef) return false;

  // Download photo
  const photoUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=1200&photo_reference=${encodeURIComponent(photoRef)}&key=${API_KEY}`;
  const res = await fetch(photoUrl);
  if (!res.ok) throw new Error(`HTTP ${res.status} for photo`);
  const arrayBuffer = await res.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  fs.writeFileSync(outPath, buffer);
  return true;
}

function readRestaurantFiles() {
  if (!fs.existsSync(DATA_DIR)) return [];
  return fs.readdirSync(DATA_DIR)
    .filter(f => f.endsWith('.json'))
    .map(f => path.join(DATA_DIR, f));
}

async function main() {
  if (!fs.existsSync(ASSETS_DIR)) fs.mkdirSync(ASSETS_DIR, { recursive: true });

  const files = readRestaurantFiles();
  const mapEntries = [];
  let success = 0, skipped = 0;

  for (const filePath of files) {
    const json = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const placeId = json?.restaurant?.id;
    const name = json?.restaurant?.name || 'unknown';
    const id = toSlug(name);
    if (!placeId) { skipped++; continue; }

    const outFile = path.join(ASSETS_DIR, `${id}.jpg`);
    try {
      if (fs.existsSync(outFile)) {
        skipped++;
      } else {
        const ok = await fetchPhoto(placeId, outFile);
        if (!ok) {
          skipped++;
          continue;
        }
      }
      // Build require path relative to services file
      const rel = `../assets/restaurants/${id}.jpg`;
      mapEntries.push({ id, rel });
      success++;
      await new Promise(r => setTimeout(r, 250));
    } catch (e) {
      skipped++;
    }
  }

  // Write mapping JS file with static requires
  const lines = [];
  lines.push('// AUTO-GENERATED. Maps restaurant id to require() for local images');
  lines.push('export const restaurantImages = {');
  for (const e of mapEntries) {
    lines.push(`  "${e.id}": require('${e.rel}'),`);
  }
  lines.push('};');
  fs.writeFileSync(OUTPUT_MAP_FILE, lines.join('\n'), 'utf8');

  console.log(`Photos saved: ${success}. Skipped: ${skipped}. Map: ${OUTPUT_MAP_FILE}`);
}

main().catch(err => { console.error(err); process.exit(1); });


