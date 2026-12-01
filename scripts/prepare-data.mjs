import { mkdir, copyFile, readFile, writeFile, readdir } from 'node:fs/promises';

const versionsRoot = new URL('../data/versions/', import.meta.url);
const outputDir = new URL('../public/data/', import.meta.url);
await mkdir(outputDir, { recursive: true });
const rowsOf = (payload, key) => Array.isArray(payload) ? payload : payload?.[key] || [];
async function readJson(path) { return JSON.parse(await readFile(path, 'utf8')); }
async function writeJson(name, payload) {
  await writeFile(new URL(name, outputDir), JSON.stringify(payload, null, 2) + '\n', 'utf8');
}
function versionNumber(value) {
  const match = String(value).match(/^v(\d+)$/i);
  return match ? Number(match[1]) : -1;
}
const entries = await readdir(versionsRoot, { withFileTypes: true });
const versionNames = entries.filter(x => x.isDirectory() && versionNumber(x.name) >= 1)
  .map(x => x.name).sort((a, b) => versionNumber(a) - versionNumber(b));
if (!versionNames.length) throw new Error('No versioned data snapshots found. Refusing to build an empty catalogue.');
const snapshots = [];
for (const version of versionNames) {
  const folder = new URL(version + '/', versionsRoot);
  const manifest = await readJson(new URL('manifest.json', folder));
  let programmes, universities, scholarships, countries;
  if (manifest.snapshotMode === 'overlay') {
    const parent = snapshots.find(x => x.version === manifest.parentVersion);
    if (!parent) throw new Error('Missing parent snapshot for ' + version + ': ' + manifest.parentVersion);
    const updates = rowsOf(await readJson(new URL('programme-updates.json', folder)), 'programmes');
    programmes = [...parent.programmes, ...updates];
    universities = parent.universities; scholarships = parent.scholarships; countries = parent.countries;
  } else {
    programmes = rowsOf(await readJson(new URL('programmes.json', folder)), 'programmes');
    universities = rowsOf(await readJson(new URL('universities.json', folder)), 'universities');
    scholarships = rowsOf(await readJson(new URL('scholarships.json', folder)), 'scholarships');
    countries = rowsOf(await readJson(new URL('countries.json', folder)), 'countries');
  }
  if (manifest.version !== version) throw new Error('Version manifest mismatch: ' + version);
  snapshots.push({ version, folder, manifest, snapshotMode: manifest.snapshotMode, programmes, universities, scholarships, countries });
}
const latest = snapshots[snapshots.length - 1];
function activeRecords(records) {
  const superseded = new Set(records.map(x => x.supersedesId).filter(Boolean));
  return records.filter(x => !superseded.has(x.id));
}
const programmes = activeRecords(latest.programmes);
const universities = activeRecords(latest.universities);
const scholarships = activeRecords(latest.scholarships);
const countries = latest.countries;
if (!programmes.length) throw new Error('Latest snapshot contains no programme records.');
for (const snapshot of snapshots) {
  const publicDir = new URL('versions/' + snapshot.version + '/', outputDir);
  await mkdir(publicDir, { recursive: true });
  if (snapshot.snapshotMode === 'overlay') {
    await writeFile(new URL('manifest.json', publicDir), JSON.stringify(snapshot.manifest, null, 2) + '\n', 'utf8');
    for (const [key, rows] of Object.entries({ programmes: snapshot.programmes, universities: snapshot.universities, scholarships: snapshot.scholarships, countries: snapshot.countries })) {
      await writeFile(new URL(key + '.json', publicDir), JSON.stringify({ version: snapshot.version, generatedAt: snapshot.manifest.createdAt, count: rows.length, [key]: rows }, null, 2) + '\n', 'utf8');
    }
  } else {
    for (const file of ['manifest.json', 'programmes.json', 'universities.json', 'scholarships.json', 'countries.json']) {
      await copyFile(new URL(file, snapshot.folder), new URL(file, publicDir));
    }
  }
}
const sourceDir = new URL('source/', new URL('v1/', versionsRoot));
for (const file of ['global-bachelor-programmes.json', 'additional-programmes.json', 'daad-programmes.json', 'legacy-master-programmes.csv']) {
  await copyFile(new URL(file, sourceDir), new URL(file, outputDir));
}
const legacyMasters = latest.programmes.filter(x => x.sourceDataset === 'legacy-master-csv');
await writeJson('legacy-masters.json', {
  version: latest.version, count: legacyMasters.length,
  note: 'Historical legacy Master records retained from the v1 baseline; verify current details before applying.',
  programmes: legacyMasters
});
await writeJson('programme-catalogue.json', {
  generatedAt: new Date().toISOString(), version: latest.version, count: programmes.length,
  historicalRecordCount: latest.programmes.length,
  sources: ['Immutable versioned snapshots; see data/versions/ and data/UPDATE_TRACKER.md'],
  note: 'No automatic deduplication or deletion is performed. Records marked duplicate_review remain visible for manual review.',
  programmes
});
await writeJson('courses.json', { generatedAt: new Date().toISOString(), version: latest.version, count: programmes.length, courses: programmes });
await writeJson('countries.json', { generatedAt: new Date().toISOString(), version: latest.version, count: countries.length, countries });
await writeJson('universities.json', { generatedAt: new Date().toISOString(), version: latest.version, count: universities.length, universities });
await writeJson('scholarships.json', { generatedAt: new Date().toISOString(), version: latest.version, count: scholarships.length, scholarships });
const versionHistory = snapshots.map(s => ({
  version: s.version, label: s.manifest.label || s.version, createdAt: s.manifest.createdAt || '',
  status: s.manifest.status || 'review', snapshotMode: s.manifest.snapshotMode || 'full',
  parentVersion: s.manifest.parentVersion || '', addedRecordCounts: s.manifest.addedRecordCounts || {},
  counts: s.manifest.counts || {}, sourceRecordCounts: s.manifest.sourceRecordCounts || {},
  sourceUrlCount: s.manifest.sourceUrlCount || 0, duplicateReview: s.manifest.duplicateReview || {},
  changes: s.manifest.changes || [], limitations: s.manifest.limitations || []
}));
await writeJson('version-history.json', { generatedAt: new Date().toISOString(), latestVersion: latest.version, versions: versionHistory });
console.log('Loaded immutable snapshot:', latest.version);
console.log('Active programmes:', programmes.length, 'Historical programme records:', latest.programmes.length);
console.log('Universities:', universities.length, 'Funding references:', scholarships.length, 'Countries:', countries.length);
