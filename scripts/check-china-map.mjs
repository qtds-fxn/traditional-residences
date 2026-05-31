import fs from 'node:fs/promises';
import path from 'node:path';

const file = path.resolve('public/maps/china.json');

function invalid(reason) {
  console.error(`China map invalid: ${reason}`);
  process.exit(1);
}

let geoJson;
try {
  geoJson = JSON.parse(await fs.readFile(file, 'utf-8'));
} catch {
  invalid('FETCH_FAILED');
}

if (!geoJson || geoJson.type !== 'FeatureCollection' || !Array.isArray(geoJson.features)) {
  invalid('INVALID_GEOJSON');
}

if (geoJson.features.length === 0) {
  invalid('EMPTY_GEOJSON');
}

const hasName = geoJson.features.some((feature) => feature?.properties?.name || feature?.properties?.fullname);
if (!hasName) {
  invalid('INVALID_GEOJSON');
}

console.log('China map OK');
console.log(`features: ${geoJson.features.length}`);
console.log('sample names:');
for (const feature of geoJson.features.slice(0, 5)) {
  const name = feature.properties?.name ?? '';
  const fullname = feature.properties?.fullname ?? '';
  console.log(`- ${name} / ${fullname}`);
}
