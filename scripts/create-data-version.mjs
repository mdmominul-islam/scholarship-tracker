import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises';

const root = new URL('../data/versions/', import.meta.url);
const trackerPath = new URL('../data/UPDATE_TRACKER.md', import.meta.url);
const changelogPath = new URL('../data/CHANGELOG.md', import.meta.url);
const args = process.argv.slice(2);
function arg(name, fallback) { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback; }
const inputPath = arg('--input', 'data/incoming/approved-additions.json');
const input = JSON.parse(await readFile(new URL('../' + inputPath.replace(/^\.\//, ''), import.meta.url), 'utf8'));
const entries = await readdir(root, { withFileTypes: true });
const versions = entries.filter(x => x.isDirectory() && /^v\d+$/.test(x.name)).map(x => Number(x.name.slice(1))).sort((a,b)=>a-b);
if (!versions.length) throw new Error('No previous version exists.');
const previousVersion = 'v' + versions[versions.length - 1];
const nextVersion = 'v' + (versions[versions.length - 1] + 1);
const sourceDir = new URL(previousVersion + '/', root);
const targetDir = new URL(nextVersion + '/', root);
await mkdir(targetDir, { recursive: true });
const categories = ['programmes','universities','scholarships','countries'];
const data = {};
const previousManifest = JSON.parse(await readFile(new URL('manifest.json', sourceDir), 'utf8'));
if (previousManifest.snapshotMode === 'overlay') {
  const parentDir = new URL(previousManifest.parentVersion + '/', root);
  for (const category of categories) {
    const payload = JSON.parse(await readFile(new URL(category + '.json', parentDir), 'utf8'));
    data[category] = payload[category] || [];
  }
  const delta = JSON.parse(await readFile(new URL('programme-updates.json', sourceDir), 'utf8'));
  data.programmes.push(...(delta.programmes || []));
} else {
  for (const category of categories) {
    const payload = JSON.parse(await readFile(new URL(category + '.json', sourceDir), 'utf8'));
    data[category] = payload[category] || [];
  }
}
const manifest = JSON.parse(await readFile(new URL('manifest.json', sourceDir), 'utf8'));
const incoming = Object.fromEntries(categories.map(k => [k, Array.isArray(input[k]) ? input[k] : []]));
const allowed = new Set(['new','updated','duplicate_review','verified']);
const normalize = value => String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
const programmeKey = r => [r.degreeType,r.country,r.university,r.programme].map(normalize).join('|');
const existingIds = Object.fromEntries(categories.map(k => [k, new Set(data[k].map(r => r.id).filter(Boolean))]));
const addedCounts = {};
for (const category of ['programmes','universities','scholarships']) {
  addedCounts[category] = 0;
  for (const [i, raw] of incoming[category].entries()) {
    const row = { ...raw };
    row.id = row.id || nextVersion + '-' + category.slice(0,-1) + '-' + String(i + 1).padStart(4,'0');
    if (existingIds[category].has(row.id)) throw new Error('Record ID already exists: ' + row.id);
    const sourceMatch = category === 'programmes' && row.sourceDataset && row.sourceRecordId
      ? data.programmes.find(old => old.sourceDataset === row.sourceDataset && String(old.sourceRecordId) === String(row.sourceRecordId))
      : null;
    if (sourceMatch && row.recordStatus !== 'updated') { row.recordStatus = 'updated'; row.supersedesId = row.supersedesId || sourceMatch.id; }
    row.version = nextVersion;
    row.recordStatus = row.recordStatus || 'new';
    if (!allowed.has(row.recordStatus)) throw new Error('Invalid status for ' + row.id);
    if (row.recordStatus === 'updated' && !row.supersedesId) throw new Error('Updated record must include supersedesId: ' + row.id);
    if (row.recordStatus === 'updated' && !existingIds[category].has(row.supersedesId)) throw new Error('supersedesId must reference a record in the previous snapshot: ' + row.id);
    if (category === 'programmes' && data.programmes.some(old => programmeKey(old) === programmeKey(row)) && row.recordStatus !== 'updated') {
      row.recordStatus = 'duplicate_review';
    }
    data[category].push(row);
    existingIds[category].add(row.id);
    addedCounts[category]++;
  }
}
const countryNames = new Set(data.countries.map(x => normalize(x.name)));
for (const programme of incoming.programmes) {
  if (programme.country && !countryNames.has(normalize(programme.country))) {
    data.countries.push({ name: programme.country, programmeCount: 0, degrees: [], sourceUrls: [], version: nextVersion, recordStatus: 'new' });
    countryNames.add(normalize(programme.country));
  }
}
for (const row of incoming.countries) {
  if (!row.name) throw new Error('Each country addition must include a name.');
  if (!countryNames.has(normalize(row.name))) {
    data.countries.push({ ...row, version: nextVersion, recordStatus: row.recordStatus || 'new' });
    countryNames.add(normalize(row.name));
  }
}
const sourceUrls = [...new Set([
  ...data.programmes.map(x => x.sourceUrl),
  ...data.universities.flatMap(x => x.officialLinks || []),
  ...data.scholarships.map(x => x.officialUrl)
].filter(x => /^https?:\/\//i.test(x)))].sort();
const date = new Date().toISOString().slice(0,10);
manifest.version = nextVersion;
manifest.label = input.label || ('Cumulative update ' + nextVersion);
manifest.versionType = 'cumulative';
manifest.status = 'review';
manifest.snapshotMode = 'full';
manifest.parentVersion = previousVersion;
manifest.createdAt = date;
manifest.counts = {
  programmes: data.programmes.length, universities: data.universities.length,
  scholarships: data.scholarships.length, countries: data.countries.length
};
manifest.sourceUrlCount = sourceUrls.length;
manifest.recordIndex = {
  universityNames: data.universities.map(x => x.name + ' — ' + x.country),
  programmeNames: data.programmes.map(x => x.programme + ' — ' + x.university + ' — ' + x.country),
  scholarshipNames: data.scholarships.map(x => x.name + ' — ' + x.provider + ' — ' + x.country),
  sourceUrls
};
manifest.addedRecordCounts = addedCounts;
manifest.changes = [...(manifest.changes || []), 'Created cumulative ' + nextVersion + ' from ' + previousVersion + '.', ...Object.keys(addedCounts).filter(k => addedCounts[k]).map(k => 'Added ' + addedCounts[k] + ' ' + k + ' record(s).')];
manifest.limitations = [...(manifest.limitations || []), 'New records in this version require manual official-source verification unless explicitly marked verified.'];
for (const category of categories) {
  const payload = { version: nextVersion, generatedAt: new Date().toISOString(), count: data[category].length, [category]: data[category] };
  await writeFile(new URL(category + '.json', targetDir), JSON.stringify(payload, null, 2) + '\n');
}
await writeFile(new URL('manifest.json', targetDir), JSON.stringify(manifest, null, 2) + '\n');
await writeFile(new URL('README.md', targetDir), '# ' + nextVersion + ' — Cumulative data update\n\nCopied from ' + previousVersion + ' without removing or changing previous records. Review additions and verification status in manifest.json.\n');
const tracker = await readFile(trackerPath, 'utf8');
const row = '| ' + nextVersion + ' | ' + date + ' | Programmes, universities, scholarships/funding, countries | ' + addedCounts.programmes + ' | ' + addedCounts.universities + ' | ' + addedCounts.scholarships + ' | ' + data.countries.length + ' total | ' + sourceUrls.length + ' | Review required |';
await writeFile(trackerPath, tracker + '\n' + row + '\n');
const log = await readFile(changelogPath, 'utf8');
await writeFile(changelogPath, log + '\n## ' + nextVersion + ' — ' + date + '\n\nCreated cumulative snapshot from ' + previousVersion + '. Added ' + addedCounts.programmes + ' programmes, ' + addedCounts.universities + ' universities and ' + addedCounts.scholarships + ' scholarship/funding records. Previous records were retained. Verify sources before marking new records as verified.\n');
console.log('Created ' + nextVersion + ' from ' + previousVersion, JSON.stringify(addedCounts));
