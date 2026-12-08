import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { lessonPlan } from '../../packages/content/src/index.ts';
import { createProtocol } from './protocol.mjs';
import { contentMessages, formatJson, paths, readJson, root, validate } from './repository.mjs';

const [baseline] = process.argv.slice(2);
if (!baseline || process.argv.length !== 3)
  throw new Error('Aufruf: node tools/content-review/k2-nachpruefung.mjs <Checkout a5d4a0e>');

const importOld = (file) => import(pathToFileURL(resolve(baseline, file)).href);
const [oldRepository, oldProtocolModule, oldContent] = await Promise.all([
  importOld('tools/content-review/repository.mjs'),
  importOld('tools/content-review/protocol.mjs'),
  importOld('packages/content/src/index.ts'),
]);
const catalogue = validate(readJson(paths.catalogue));
const log = readJson(paths.log);
const protocol = createProtocol(catalogue, contentMessages, log, root);
const oldCatalogue = oldRepository.validate(readJson(oldRepository.paths.catalogue));
const old = oldProtocolModule.createProtocol(
  oldCatalogue,
  oldRepository.contentMessages,
  readJson(oldRepository.paths.log),
  oldRepository.root,
);
const docs = join(root, 'docs/quality/m5/stufe-2');
const diff = readFileSync(join(docs, '../k2-pruefwertdiff.md'), 'utf8');
const knownChanges = new Map(
  [
    ...diff.matchAll(
      /^\| `([^\x60]+)` \|[^|]*\| `([a-f0-9]{64})` \| `([a-f0-9]{64})` \| (.+) \|$/gmu,
    ),
  ].map(([, id, previous, current, reason]) => [id, { previous, current, reason }]),
);

function findingsFor(id) {
  const reason = knownChanges.get(id)?.reason ?? '';
  const findings = [...reason.matchAll(/([NR])([1-9])(?:–[NR]([1-9]))?/gu)].flatMap(
    ([, prefix, from, to = from]) =>
      Array.from(
        { length: Number(to) - Number(from) + 1 },
        (_, index) => prefix + (Number(from) + index),
      ),
  );
  for (const [, dependency] of reason.matchAll(/`([^\x60]+)`/gu))
    findings.push(...findingsFor(dependency));
  return [...new Set(findings)].sort();
}

const sheet = readJson(
  join(root, 'artifacts/quality/m5-pruefmappe/stufe-2/pruefbogen-stufe-2.json'),
);
const sheetIds = new Set(sheet.rows.map(({ id }) => id));
const latest = new Map();
for (const entry of log.entries) {
  if (entry.round === 'erst' && (latest.get(entry.id)?.date ?? '') <= entry.date)
    latest.set(entry.id, entry);
}

const fingerprints = new Map();
const changed = [];
const reverted = [];
const planChanges = [];
for (const [id, reference] of protocol.index) {
  const previous = old.index.get(id);
  if (!previous) throw new Error(`Datensatz fehlt auf a5d4a0e: ${id}`);
  const [before, after] = await Promise.all([old.subject(previous), protocol.subject(reference)]);
  fingerprints.set(id, { before, after });
  if (before.fingerprint !== after.fingerprint) {
    changed.push(id);
    const expected = knownChanges.get(id);
    if (expected?.previous !== before.fingerprint || expected.current !== after.fingerprint)
      throw new Error(`Abweichung vom K2-Prüfwertdiff: ${id}`);
  }
  if (reference.kind !== 'lessons') continue;
  if (previous.record.status === 'in_pruefung' && reference.record.status === 'entwurf')
    reverted.push(id);
  if (before.fingerprint !== after.fingerprint) continue;
  const oldPlan = oldContent.lessonPlan(oldCatalogue, id)?.planKey;
  const newPlan = lessonPlan(catalogue, id)?.planKey;
  if (oldPlan !== newPlan) planChanges.push(id);
}
if (sheetIds.size !== 377 || changed.length !== knownChanges.size)
  throw new Error('Unerwartete Größe der Prüfhülle oder Prüfwertdifferenz');

const rows = sheet.rows.map(({ id, fingerprint }) => {
  const { before, after } = fingerprints.get(id);
  if (fingerprint !== after.fingerprint) throw new Error(`Prüfbogen veraltet: ${id}`);
  const entry = latest.get(id);
  const oldFingerprint = entry?.fingerprint ?? before.fingerprint;
  const differs = oldFingerprint !== fingerprint;
  const classification =
    entry?.result === 'nachbessern'
      ? 'A'
      : entry?.result === 'bestanden'
        ? differs
          ? 'B'
          : 'D'
        : differs
          ? 'C'
          : null;
  const { record } = protocol.index.get(id);
  const area = (record.areaId ?? id).split('.');
  return {
    id,
    package: area[0] === 'area' ? area[1] : area[0],
    class: classification,
    oldFingerprint,
    baselineFingerprint: before.fingerprint,
    newFingerprint: fingerprint,
    previousResult: entry?.result ?? null,
    findings: findingsFor(id),
  };
});
const counts = Object.fromEntries(
  ['A', 'B', 'C', 'D', null].map((key) => [
    key ?? 'open',
    rows.filter((row) => row.class === key).length,
  ]),
);
const changedInSheet = changed.filter((id) => sheetIds.has(id));
const outside = changed.filter((id) => !sheetIds.has(id));
if (
  changedInSheet.length !== 47 ||
  outside.length !== 5 ||
  outside.some((id) => !id.startsWith('rhythm.l4.complex.'))
)
  throw new Error('Gegenprobe der 52 Änderungen weicht ab');
const unbound = rows.filter(
  (row) => row.class === 'A' && row.oldFingerprint === row.newFingerprint,
);
const data = {
  baseline: 'a5d4a0e',
  current: '16d0605',
  counts,
  changedInSheet: changedInSheet.length,
  changedOutsideSheet: outside,
  revertedLessons: reverted,
  changedPlanKeys: planChanges,
  unchangedA: unbound.map(({ id, findings }) => ({ id, findings })),
  rows,
};

const json = join(docs, 'k2-nachpruefung.json');
writeFileSync(json, await formatJson(json, data));
writeFileSync(
  join(docs, 'k2-nachpruefung.md'),
  `# K2-Nachprüfliste der Stufe 2

Alle ${rows.length} Zeilen wurden mit \`createProtocol(…).subject(…)\` berechnet. Alt ist der Prüfwert des jüngsten Protokolleintrags mit Durchgang \`erst\`, bei Zeilen ohne Eintrag der Prüfwert auf \`a5d4a0e\`. Die maschinenlesbare Liste führt die Basis zusätzlich für jede Zeile. [JSON](k2-nachpruefung.json) · [K2-Prüfwertdiff](../k2-pruefwertdiff.md)

| Klasse | Zeilen | Bedeutung |
| --- | ---: | --- |
| A | ${counts.A} | Jüngster Eintrag mit Nachbesserung, davon ${rows.filter((row) => row.class === 'A' && row.package === 'notation').length} Notation und ${rows.filter((row) => row.class === 'A' && row.package === 'rhythm').length} Rhythmus |
| B | ${counts.B} | Bestanden mit inzwischen geändertem Prüfwert |
| C | ${counts.C} | Ohne Eintrag und gegen die Basis geändert, Paket Gehörbildung |
| D | ${counts.D} | Bestanden mit identischem Prüfwert, einschließlich übernommener Stufe-1-Einträge |
| Offen | ${counts.open} | Ohne Eintrag und mit unverändertem Prüfwert |

${unbound.length ? unbound.map(({ id, findings }) => `- A ohne geänderten Prüfwert: \`${id}\` (${findings.join(', ') || 'Befundnummer offen'})`).join('\n') : 'Alle A-Zeilen haben einen geänderten Prüfwert.'} Die ${changedInSheet.length} geänderten Prüfwerte in der Hülle ergeben mit den ${outside.length} Zeilen unter \`rhythm.l4.complex.*\` die ${changed.length} Änderungen des Katalogdiffs.

## Auf Entwurf zurückgesetzte Lektionen

${reverted.map((id) => '- `' + id + '`').join('\n')}

## Geänderte feste Planschlüssel bei identischem Prüfwert

Der feste Mischplan enthält versionierte Wiederholungsquellen. Der Prüfwert der Lektion bindet die eigenen Übungssätze, deren Reihenfolge und Verhalten. Die Referenzen des festen Mischplans gehen in diesen Prüfwert nicht ein. Die Prüfmappe zeigt die eigenen Sätze und die Fehlerwiederholung der gezeigten Spezifikation. Sie enthält keinen Ablauf der eingestreuten Wiederholungsquellen. [Prüfwertschema](../../../decisions/0087-freigabe-nur-mit-gebundenem-pruefnachweis.md)

${planChanges.map((id) => '- `' + id + '`').join('\n')}

## Datensätze

| Datensatz | Paket | Klasse | Alter Prüfwert | Neuer Prüfwert | Befunde |
| --- | --- | --- | --- | --- | --- |
${rows.map((row) => `| \`${row.id}\` | ${row.package} | ${row.class ?? 'offen'} | \`${row.oldFingerprint}\` | \`${row.newFingerprint}\` | ${row.findings.join(', ') || '–'} |`).join('\n')}
`,
);
console.log(JSON.stringify({ counts, changed: changed.length, reverted, planChanges, unbound }));
