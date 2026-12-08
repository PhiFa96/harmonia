import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { authoredSpecs, sampleExercise } from './fingerprint.ts';
import { packOptions, prepareDirectory, writeAsset } from './pack-io.mjs';
import { readJson } from './repository.mjs';
import { rhythmSource } from './stage-two-oracle.mjs';

const units = [
  'notation.l2.clefs-registers',
  'notation.l2.spelling',
  'rhythm.l2.dotted-tied',
  'rhythm.l2.subdivision',
  'aural.l2.rhythm-detail',
];
const { catalogue, root, packFolder, soundFolder } = packOptions('sound-pack', [
  '--level',
  '2',
  '--all-seeds',
]);
const reports = join(root, 'docs/quality/m5/stufe-2');
const output = prepareDirectory(root, [...packFolder.slice(0, -1), 'k2']);
const scope = (id) => units.some((unit) => id.startsWith(unit + '.'));
const identity = (e) => [e.recordId, e.example, e.role].join('\t');
const flags = (entries) => entries.map(({ kind, ...value }) => ({ kind, value }));
const lines = readFileSync(join(reports, 'klangbefunde.tsv'), 'utf8')
  .trimEnd()
  .split('\n')
  .slice(1);
const old = new Map();
for (const line of lines) {
  const [, recordId, recordKind, seed, example, role, kind, value, analysis] = line.split('\t');
  if (!scope(recordId)) continue;
  const entry = { recordId, recordKind, seed, example, role, analysis, flags: [] };
  const key = identity(entry);
  if (!old.has(key)) old.set(key, entry);
  old.get(key).flags.push({ kind, value: JSON.parse(value) });
}

const syncId = 'rhythm.l2.dotted-tied.apply.exercises';
const set = catalogue.exerciseSets.find(({ id }) => id === syncId);
const syncSpec = authoredSpecs(catalogue, set).find(({ spec }) =>
  spec.params.topics?.includes('syncopation'),
);
const syncBySeed = new Map();
function sourceFor(entry) {
  if (entry.recordId !== syncId || !entry.example.startsWith(`s${syncSpec.index + 1}-`)) return '';
  if (!syncBySeed.has(entry.seed))
    syncBySeed.set(entry.seed, sampleExercise(syncSpec.spec, entry.seed));
  const evidence = syncBySeed.get(entry.seed)[
    entry.example.endsWith('-erst') ? 'initial' : 'retry'
  ];
  return rhythmSource(evidence.item.source.score);
}

const summary = {};
const byRecord = new Map();
const comparison = [];
const syncope = new Map();
const header = [
  'Stufe',
  'Datensatz',
  'Datensatzart',
  'Seed',
  'Beispiel',
  'Wiedergabe',
  'Messklasse',
  'Befundart',
  'Messwert (JSON)',
  'Synkopenquelle',
  'Analysedatei',
];
const tsv = [header];
const classes = [header];
function stats(recordId) {
  if (!byRecord.has(recordId))
    byRecord.set(recordId, {
      ok: 0,
      befund: 0,
      'nicht prüfbar': 0,
      unverändert: 0,
      neu: 0,
      entfallen: 0,
      geändert: 0,
    });
  return byRecord.get(recordId);
}
function append(delta, entry, previous, current) {
  stats(entry.recordId)[delta]++;
  if (delta !== 'unverändert')
    comparison.push({
      delta,
      recordId: entry.recordId,
      seed: entry.seed,
      example: entry.example,
      role: entry.role,
      kind: (current ?? previous).kind,
      previous: previous?.value ?? null,
      current: current?.value ?? null,
      analysis: entry.analysis,
    });
}
function compare(entry) {
  const key = identity(entry);
  const previous = [...(old.get(key)?.flags ?? [])];
  const pending = [];
  for (const flag of flags(entry.issues)) {
    const index = previous.findIndex(
      ({ kind, value }) =>
        kind === flag.kind && JSON.stringify(value) === JSON.stringify(flag.value),
    );
    if (index < 0) pending.push(flag);
    else append('unverändert', entry, previous.splice(index, 1)[0], flag);
  }
  for (const flag of pending) {
    const index = previous.findIndex(({ kind }) => kind === flag.kind);
    if (index === -1) append('neu', entry, null, flag);
    else append('geändert', entry, previous.splice(index, 1)[0], flag);
  }
  for (const flag of previous) append('entfallen', entry, flag, null);
  old.delete(key);
}

for (const unit of units) {
  const dir = join(root, ...soundFolder, 'einheiten', unit);
  const manifest = readJson(join(dir, 'klang-index.json'));
  let durationSeconds = 0;
  for (const entry of Object.values(manifest.entries)) {
    if (!scope(entry.recordId)) throw new Error(`Unerwartete Klangquelle: ${entry.recordId}`);
    stats(entry.recordId)[entry.result]++;
    durationSeconds += entry.durationSeconds;
    const source = sourceFor(entry);
    const analysis = `alle-seeds/klang/einheiten/${unit}/${entry.analysis}`;
    const cells = [
      2,
      entry.recordId,
      entry.kind,
      entry.seed ?? '',
      entry.example,
      entry.role,
      entry.result,
    ];
    classes.push([...cells, '', '', source, analysis]);
    for (const { kind, value } of flags(entry.issues))
      tsv.push([...cells, kind, JSON.stringify(value), source, analysis]);
    compare({ ...entry, analysis });
    if (source) {
      const row = syncope.get(source) ?? {
        recordings: 0,
        ok: 0,
        befund: 0,
        'nicht prüfbar': 0,
        marks: {},
      };
      row.recordings++;
      row[entry.result]++;
      for (const { kind } of entry.issues) row.marks[kind] = (row.marks[kind] ?? 0) + 1;
      syncope.set(source, row);
    }
  }
  summary[unit] = {
    chromium: manifest.chromium,
    format: manifest.format,
    counts: manifest.counts,
    durationSeconds,
  };
}
for (const entry of old.values())
  for (const flag of entry.flags) append('entfallen', entry, flag, null);
const table = (rows) => rows.map((row) => row.join('\t')).join('\n') + '\n';
writeFileSync(join(reports, 'klangbefunde-k2.tsv'), table(tsv));
writeAsset(output, 'klangklassen-k2.tsv', table(classes));
writeAsset(
  output,
  'klangvergleich-k2.json',
  JSON.stringify(
    {
      units: summary,
      byRecord: Object.fromEntries([...byRecord].sort()),
      syncopation: Object.fromEntries([...syncope].sort()),
      changes: comparison,
    },
    null,
    2,
  ) + '\n',
);
console.log(
  JSON.stringify({
    recordings: classes.length - 1,
    flags: tsv.length - 1,
    changedFlags: comparison.length,
    units: summary,
  }),
);
