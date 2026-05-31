import fs from 'node:fs/promises';
import path from 'node:path';

const urls = [
  'https://geojson.cn/api/tiandi/100000.json',
  'https://geojson.cn/api/china/100000.json',
];

const outDir = path.resolve('public/maps');
const outFile = path.join(outDir, 'china.json');

await fs.mkdir(outDir, { recursive: true });

for (const url of urls) {
  try {
    console.log(`Trying ${url}`);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);

    const geoJson = await res.json();

    if (
      geoJson?.type === 'FeatureCollection' &&
      Array.isArray(geoJson.features) &&
      geoJson.features.length > 0
    ) {
      await fs.writeFile(outFile, JSON.stringify(geoJson, null, 2), 'utf-8');
      console.log(`China map downloaded: ${geoJson.features.length} features`);
      process.exit(0);
    }

    console.warn('Downloaded file is empty or invalid.');
  } catch (error) {
    console.warn(`Failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

console.error('Failed to download valid china.json. Please download manually.');
process.exit(1);
