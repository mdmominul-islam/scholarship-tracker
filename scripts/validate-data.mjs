import { readFile, readdir } from 'node:fs/promises';

const versionsRoot = new URL('../data/versions/', import.meta.url);
const publicDir = new URL('../public/data/', import.meta.url);
const statuses = new Set(['original', 'new', 'updated', 'duplicate_review', 'verified']);
const rowsOf = (payload, key) => Array.isArray(payload) ? payload : payload?.[key] || [];
async function readJson(path) { return JSON.parse(await readFile(path, 'utf8')); }
function versionNumber(value) { const m = String(value).match(/^v(\d+)$/i); return m ? Number(m[1]) : -1; }
function assert(ok, message) { if (!ok) throw new Error(message); }
function validateUrl(value, label) {
  if (value) assert(/^https?:\/\//i.test(value), label + ' is not an HTTP(S) URL: ' + value);
}
const entries = await readdir(versionsRoot, { withFileTypes: true });
const versions = entries.filter(x => x.isDirectory() && versionNumber(x.name) >= 1)
  .map(x => x.name).sort((a, b) => versionNumber(a) - versionNumber(b));
assert(versions.length > 0, 'No version snapshots found.');
let previous = null;
for (const version of versions) {
  const folder = new URL(version + '/', versionsRoot);
  const manifest = await readJson(new URL('manifest.json', folder));
  const snapshotMode = manifest.snapshotMode || 'full';
  assert(snapshotMode === 'full' || snapshotMode === 'overlay', version + ' has unsupported snapshotMode: ' + snapshotMode + '.');
  const sets = {};
  const rawRows = {};
  if (snapshotMode === 'overlay') {
    assert(previous, version + ' overlay has no parent snapshot.');
    assert(versionNumber(manifest.parentVersion) === versionNumber(version) - 1, version + ' parentVersion does not match the previous snapshot.');
    rawRows.programmes = [...previous.programmes.rows, ...rowsOf(await readJson(new URL('programme-updates.json', folder)), 'programmes')];
    rawRows.universities = previous.universities.rows; rawRows.scholarships = previous.scholarships.rows; rawRows.countries = previous.countries.rows;
  }
  for (const [file, key] of [['programmes.json','programmes'],['universities.json','universities'],['scholarships.json','scholarships'],['countries.json','countries']]) {
    const rows = snapshotMode === 'overlay' ? rawRows[key] : rowsOf(await readJson(new URL(file, folder)), key);
    assert(Array.isArray(rows), version + '/' + file + ' must contain an array.');
    const ids = new Map(), names = new Set();
    for (const [i, row] of rows.entries()) {
      if (key === 'countries') {
        assert(String(row.name || '').trim(), version + ' country row ' + (i + 1) + ' has no name.');
        names.add(row.name); continue;
      }
      assert(String(row.id || '').trim(), version + '/' + file + ' row ' + (i + 1) + ' has no stable ID.');
      assert(!ids.has(row.id), version + '/' + file + ' has duplicate ID ' + row.id + '.');
      ids.set(row.id, row);
      assert(statuses.has(row.recordStatus), version + '/' + file + ' row ' + row.id + ' has invalid recordStatus.');
      assert(row.version === version || (snapshotMode === 'overlay' && previous?.[key]?.ids.has(row.id)), version + '/' + file + ' row ' + row.id + ' has incorrect version metadata.');
      if (key === 'programmes') {
        for (const field of ['degreeType','country','university','programme']) assert(String(row[field] || '').trim(), version + ' programme ' + row.id + ' missing ' + field + '.');
        validateUrl(row.sourceUrl, version + ' programme ' + row.id + ' sourceUrl');
      }
      if (key === 'universities') {
        assert(String(row.name || '').trim() && String(row.country || '').trim(), version + ' university ' + row.id + ' missing name/country.');
        for (const url of row.officialLinks || []) validateUrl(url, version + ' university ' + row.id + ' official link');
      }
      if (key === 'scholarships') {
        assert(String(row.name || '').trim() && String(row.provider || '').trim(), version + ' funding record ' + row.id + ' missing name/provider.');
        validateUrl(row.officialUrl, version + ' funding record ' + row.id + ' officialUrl');
      }
    }
    sets[key] = { rows, ids, names };
    if (manifest.counts?.[key] !== undefined) assert(manifest.counts[key] === rows.length, version + ' manifest count mismatch for ' + key + '.');
  }
  assert(manifest.version === version, version + ' manifest version mismatch.');
  if (previous) {
    for (const key of ['programmes','universities','scholarships']) {
      for (const oldRow of previous[key].rows) {
        assert(sets[key].ids.has(oldRow.id), version + ' removed prior ' + key + ' record ' + oldRow.id + '. Deletion is blocked.');
        assert(JSON.stringify(sets[key].ids.get(oldRow.id)) === JSON.stringify(oldRow), version + ' modified historical record ' + oldRow.id + '. Add a new version instead.');
      }
      for (const row of sets[key].rows) {
        if (previous[key].ids.has(row.id)) continue;
        assert(row.version === version, version + ' new record ' + row.id + ' must carry this version number.');
        if (row.recordStatus === 'updated') assert(row.supersedesId && previous[key].ids.has(row.supersedesId), version + ' updated record ' + row.id + ' must reference an earlier record using supersedesId.');
      }
    }
    for (const oldCountry of previous.countries.rows) assert(sets.countries.names.has(oldCountry.name), version + ' removed country ' + oldCountry.name + '.');
  }
  previous = sets;
  console.log('✓ ' + version + ': ' + sets.programmes.rows.length + ' programmes, ' + sets.universities.rows.length + ' universities, ' + sets.scholarships.rows.length + ' funding references, ' + sets.countries.rows.length + ' countries');
}
const catalogue = await readJson(new URL('programme-catalogue.json', publicDir));
assert(catalogue.version === versions[versions.length - 1], 'Combined catalogue does not use the latest version.');
const supersededProgrammeIds = new Set(previous.programmes.rows.map(x => x.supersedesId).filter(Boolean));
const expectedActiveProgrammeCount = previous.programmes.rows.filter(x => !supersededProgrammeIds.has(x.id)).length;
assert(catalogue.programmes.length === expectedActiveProgrammeCount, 'Combined catalogue active programme count mismatch.');
const duplicateRows = previous.programmes.rows.filter(x => x.recordStatus === 'duplicate_review');
console.log('✓ Duplicate review records retained:', duplicateRows.length);
console.log('✓ Version history is cumulative; no old records were deleted or overwritten.');
