import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { APP_LOCALES } from '../../packages/i18n/src/index.ts';
import { recordTextKeys } from '../../packages/content/src/catalogue.ts';
import { reviewSheetSchema } from '../../packages/content/src/release-log-schema.ts';
import { itemAreas } from './applicable-areas.ts';
import { authoredSpecs, SAMPLE_SEEDS, sampleExercise } from './fingerprint.ts';
import { escape, PACK_SEEDS } from './pack.mjs';
import { packOptions, writeAsset } from './pack-io.mjs';
import { createProtocol } from './protocol.mjs';
import { paths, readJson } from './repository.mjs';
import { taskCues } from './sound-cues.ts';
import { oracle as stageTwoOracle } from './stage-two-oracle.mjs';
import { oracle as stageThreeFourOracle, satbProblems } from './stage-three-four-oracle.mjs';

// Technische Vorprüfung einer Stufe (M5-S2-V, W3/W4): Mappe, Prüfbogen, Nachrechnung, Klang.
const usage = 'Aufruf: node tools/content-review/stage-audit.mjs --level 2|3|4 [--sample]';
const args = process.argv.slice(2);
if (args[0] !== '--level' || !['2', '3', '4'].includes(args[1]) || args.length > 3)
  throw new Error(usage);
if (args.length === 3 && args[2] !== '--sample') throw new Error(usage);
const level = Number(args[1]);
const full = args.length === 2;
const seeds = full ? SAMPLE_SEEDS : PACK_SEEDS;
const oracle = level >= 3 ? stageThreeFourOracle : stageTwoOracle;
const { catalogue, messages, root, packFolder, soundFolder } = packOptions('review-pack', [
  '--level',
  String(level),
  ...(full ? ['--all-seeds'] : []),
]);
const pack = join(root, ...packFolder);
const sound = join(root, ...soundFolder);
const sheet = reviewSheetSchema.parse(readJson(join(pack, `pruefbogen-stufe-${level}.json`)));
if (sheet.round !== null || sheet.reviewer !== '' || sheet.date !== null || sheet.reports.length)
  throw new Error('Der Prüfbogen ist bereits befüllt');
const protocol = createProtocol(catalogue, messages, readJson(paths.log), root);

const GROUPS = {
  2: [
    ['Notation', ['notation']],
    ['Rhythmus', ['rhythm']],
    ['Intervalle und Akkorde', ['intervals', 'chords']],
    ['Tonleitern und Vorzeichnungen', ['scales']],
    ['Hören', ['aural']],
    ['Geschichte und Kontext', ['history']],
  ],
  // Stufen 3–4: Voraussetzungen aus den Stufen 1–2 behalten das Paket ihres Fachbereichs.
  3: [
    ['Notation, Rhythmus und Intervalle', ['notation', 'rhythm', 'intervals']],
    ['Tonleitern, Akkorde und Harmonik', ['scales', 'chords', 'harmony']],
    ['Hören', ['aural']],
    ['Formen, Analyse und Satz', ['forms', 'analysis', 'satz']],
    ['Instrumente, Akustik und Jazz/Pop', ['instruments', 'acoustics', 'jazzpop']],
    ['Geschichte und Kontext', ['history']],
  ],
};
const groups = (GROUPS[level] ?? GROUPS[3]).map(([label, prefixes]) => ({
  label,
  prefixes,
  rows: [],
}));

function kindPrefix({ id, kind }) {
  const { record } = protocol.index.get(id);
  if (kind === 'areas') return id.split('.')[1];
  if (kind === 'skills' || kind === 'levels') return record.areaId.split('.')[1];
  return id.split('.')[0];
}

const ledger = new Map(sheet.rows.map((row) => [row.id, row]));
if (ledger.size !== sheet.rows.length) throw new Error('Doppelte Datensatz-ID im Prüfbogen');
const rowsByKind = Object.groupBy(sheet.rows, ({ kind }) => kind);
const checks = {
  records: ledger.size,
  recordTexts: 0,
  specs: 0,
  taskPairs: 0,
  tasks: 0,
  retriesUnavailable: 0,
  solutions: 0,
  taskTexts: 0,
  notation: 0,
  soundTasks: 0,
  examples: 0,
  grandStaffExamples: 0,
  oracle: 0,
  oracleByType: {},
  ruleChecks: 0,
  oracleSkippedByRecord: {},
  comparisons: {},
};
const findings = [];
const missing = (id, location, detail) => findings.push({ id, location, detail });
const code = /\{\{[^}]+\}\}|\$t\(|\b(?:exercise|content|glossary)[.:][a-z][\w.-]*/iu;
const unknown = /Unbekannte Antwort|Unknown answer/iu;

function verifyText(id, location, value) {
  if (!value.trim() || unknown.test(value) || code.test(value)) missing(id, location, value);
}

function copies(markup) {
  const result = new Map(APP_LOCALES.map((locale) => [locale, new Set()]));
  for (const [, locale, value] of markup.matchAll(
    /<div lang="(de|en-US|en-GB)"(?: class="difference")?>\s*<span class="locale">[^<]*<\/span><div class="copy">([^<]*)<\/div>/gu,
  ))
    result.get(locale).add(value);
  return result;
}

const manifest = readJson(join(sound, 'klang-index.json'));
const audioByExample = new Map();
for (const [key, entry] of Object.entries(manifest.entries)) {
  const id = `${entry.recordId}:${entry.example}`;
  if (!audioByExample.has(id)) audioByExample.set(id, []);
  audioByExample.get(id).push({ key, ...entry });
}

function media(id, token, markup, expectedCount) {
  const entries = audioByExample.get(`${id}:${token}`) ?? [];
  if (entries.length !== expectedCount)
    missing(id, token, `${expectedCount} Klangbelege erwartet, ${entries.length} gefunden`);
  for (const { key, file, analysis } of entries) {
    if (
      !markup.includes(`id="${escape(key)}"`) ||
      !markup.includes(`src="klang/${escape(file)}"`) ||
      !markup.includes(`href="klang/${escape(analysis)}"`)
    )
      missing(id, token, 'Aufnahmelink oder Messwertlink fehlt');
  }
}

function inspectTask(id, key, token, spec, evidence, markup) {
  const { item, text } = evidence;
  checks.tasks++;
  if (!markup) missing(id, key, 'Aufgabenansicht fehlt');
  const rendered = copies(markup);
  for (const [index, locale] of APP_LOCALES.entries()) {
    const { solution, prompt, context, options, hints, explanation } = text[index];
    const fields = [prompt, solution, ...options, ...hints, explanation.title, explanation.message];
    if (item.type === 'CONTEXT_CHOICE') fields.push(context);
    checks.solutions++;
    for (const field of fields) {
      checks.taskTexts++;
      verifyText(id, `${key} ${locale}`, field);
      if (
        field !== explanation.title &&
        field !== explanation.message &&
        !rendered.get(locale).has(escape(field))
      )
        missing(id, `${key} ${locale}`, `Text fehlt in der Mappe: ${field}`);
    }
    const feedback = escape(`${explanation.title}\n${explanation.message}`);
    if (!rendered.get(locale).has(feedback)) missing(id, key, `Erklärung fehlt in ${locale}`);
  }
  if (!markup.includes(`data-answer="${escape(evidence.answer)}"`))
    missing(id, key, 'Engine-Antwort-ID fehlt');
  const grading = evidence.grading[0];
  if (!grading?.validAnswer || !grading.correct)
    missing(id, key, 'Die Engine wertet ihre eigene Antwort nicht als gültig und richtig');
  if (itemAreas(item).includes('notation')) {
    checks.notation++;
    if (!markup.includes('<svg')) missing(id, key, 'Anwendbares Notenbild fehlt');
  }
  if (
    item.type === 'KEY_FIND' &&
    item.presentation === 'grand-staff' &&
    !markup.includes('data-view="grand-staff"')
  )
    missing(id, key, 'Großes System fehlt');
  if (
    ['NOTE_PLACE', 'INTERVAL_BUILD', 'SCALE_BUILD', 'CHORD_BUILD'].includes(item.type) &&
    !markup.includes('data-view="solution"')
  )
    missing(id, key, 'Ausgefülltes Lösungsbild fehlt');
  const cues = taskCues(item);
  if (cues.length) checks.soundTasks++;
  media(id, token, markup, cues.length);
  if (item.type === 'VOICE_LEADING' && !markup.includes('data-view="solution"'))
    missing(id, key, 'Engine-Aussetzung fehlt');
  try {
    const { answer, checks: comparisons, rules } = oracle(item, spec);
    if (rules) {
      checks.ruleChecks++;
      for (const problem of satbProblems(item, evidence.answer))
        missing(id, key, `Satzregel: ${problem}`);
    } else if (answer === undefined) {
      const byRecord = checks.oracleSkippedByRecord;
      byRecord[id] = (byRecord[id] ?? 0) + 1;
    } else {
      checks.oracle++;
      checks.oracleByType[item.type] = (checks.oracleByType[item.type] ?? 0) + 1;
      if (answer !== evidence.answer)
        missing(id, key, `Nachrechnung ${answer}, Engine ${evidence.answer}`);
    }
    for (const { method, expected, actual } of comparisons) {
      checks.comparisons[method] = (checks.comparisons[method] ?? 0) + 1;
      if (expected !== actual) missing(id, key, `${method}: ${expected} ≠ ${actual}`);
    }
  } catch (error) {
    missing(id, key, `Nachrechnung offen: ${error.message}`);
  }
}

const cases = new Map();
for (const { id } of rowsByKind.exerciseSets) {
  const { record } = protocol.index.get(id);
  for (const { spec, index } of authoredSpecs(catalogue, record)) {
    checks.specs++;
    for (const seed of seeds) cases.set(`${id}:${index}:${seed}`, { id, index, spec, seed });
  }
}

const examples = new Map();
for (const [kind, rows] of Object.entries(rowsByKind)) {
  for (const row of rows) {
    if (row.result !== null || row.remark !== '') missing(row.id, 'Prüfbogen', 'Zeile ist befüllt');
    const reference = protocol.index.get(row.id);
    const current = await protocol.subject(reference);
    if (
      row.fingerprint !== current.fingerprint ||
      row.contentVersion !== current.contentVersion ||
      row.kind !== current.kind ||
      row.areas.join() !== current.areas.join()
    )
      missing(row.id, 'Prüfbogen', 'Stand oder Prüfbereiche weichen vom Katalog ab');
    const group = groups.find(({ prefixes }) => prefixes.includes(kindPrefix(row)));
    if (!group) throw new Error(`Kein Prüfpaket für ${row.id}`);
    group.rows.push(row.id);
    const { record } = reference;
    if (kind === 'knowledgeCards')
      for (const [index, example] of record.examples.entries())
        examples.set(`${row.id}:beispiel${index + 1}`, example);
    if (kind === 'knowledgeArticles')
      for (const [section, entry] of record.sections.entries())
        for (const [index, example] of entry.examples.entries())
          examples.set(`${row.id}:abschnitt${section + 1}-beispiel${index + 1}`, example);
  }
}

const visited = new Set();
const exampleViews = new Set();
const records = new Set();
const renderedTexts = new Map(APP_LOCALES.map((locale) => [locale, new Set()]));
for (const file of readdirSync(pack)
  .filter((file) => file.endsWith('.html'))
  .sort()) {
  const html = readFileSync(join(pack, file), 'utf8');
  for (const [locale, values] of copies(html))
    for (const value of values) renderedTexts.get(locale).add(value);
  for (const [, id] of html.matchAll(/data-record="([^"]+)"/gu)) records.add(id);
  for (const [, key, markup] of html.matchAll(
    /<figure data-example-source="([^"]+)">([\s\S]*?)<!-- Ende des Beispiels -->/gu,
  )) {
    if (exampleViews.has(key)) continue;
    exampleViews.add(key);
    const [id, token] = key.split(':');
    if (!examples.has(key)) missing(id, token, 'Beispiel nicht im Katalog');
    if (!markup.includes('<svg')) missing(id, token, 'Notenbeispiel fehlt');
    if (markup.includes('data-view="grand-staff"')) checks.grandStaffExamples++;
    media(id, token, markup, 1);
  }
  for (const [, key, markup] of html.matchAll(
    /<details class="task" data-example="([^"]+)">([\s\S]*?)(?=<details class="task" data-example=|$)/gu,
  )) {
    const entry = cases.get(key);
    if (!entry || visited.has(key)) {
      missing(key, file, 'Aufgabenbeispiel unbekannt oder doppelt');
      continue;
    }
    visited.add(key);
    const { id, index, seed, spec } = entry;
    const { initial, retry } = sampleExercise(spec, seed);
    const views = Object.fromEntries(
      [
        ...markup.matchAll(
          /<div class="question" data-phase="(erst|wiederholung)">([\s\S]*?)<!-- Ende der Aufgabenansicht -->/gu,
        ),
      ].map(([, phase, view]) => [phase, view]),
    );
    const token = `s${index + 1}-seed${seed}`;
    checks.taskPairs++;
    inspectTask(id, key, `${token}-erst`, spec, initial, views.erst ?? '');
    if ('unavailable' in retry) {
      checks.retriesUnavailable++;
      if (!markup.includes(escape(retry.unavailable)))
        missing(id, key, 'Wiederholungsausnahme fehlt');
    } else {
      inspectTask(id, key, `${token}-wiederholung`, spec, retry, views.wiederholung ?? '');
    }
  }
}

for (const [key, { id }] of cases) if (!visited.has(key)) missing(id, key, 'Seed fehlt');
for (const key of examples.keys())
  if (!exampleViews.has(key)) missing(key, 'Beispiel', 'Darstellung fehlt');
checks.examples = exampleViews.size;
for (const { id } of ledger.values()) {
  if (!records.has(id)) missing(id, 'Datensatz', 'Katalogzeile fehlt in der Mappe');
  const { record } = protocol.index.get(id);
  for (const key of recordTextKeys(record)) {
    const values = protocol.translations.columns(key);
    for (const [index, locale] of APP_LOCALES.entries()) {
      const value = values[index];
      checks.recordTexts++;
      verifyText(id, `${key} ${locale}`, value);
      if (!renderedTexts.get(locale).has(escape(value)))
        missing(id, key, `Text fehlt in ${locale}`);
    }
  }
}

const audioStats = {};
const issueCounts = {};
const tsv = [
  [
    'Stufe',
    'Datensatz',
    'Datensatzart',
    'Seed',
    'Beispiel',
    'Wiedergabe',
    'Befundart',
    'Messwert (JSON)',
    'Analysedatei',
  ],
];
for (const entry of Object.values(manifest.entries)) {
  const { recordId, kind, seed, example, role, file, analysis, result, issues } = entry;
  const row = ledger.get(recordId);
  if (
    !row ||
    row.fingerprint !== entry.fingerprint ||
    row.kind !== kind ||
    !row.areas.includes('klang')
  )
    missing(recordId, example, 'Klangbeleg passt nicht zum Katalogprüfwert oder Prüfbereich');
  if (!statSync(join(sound, file), { throwIfNoEntry: false })?.size)
    missing(recordId, example, 'Klangdatei fehlt oder ist leer');
  const measured = readJson(join(sound, analysis));
  if (
    measured.fingerprint !== entry.fingerprint ||
    measured.recordId !== recordId ||
    measured.seed !== seed ||
    measured.example !== example ||
    measured.role !== role ||
    measured.result !== result ||
    measured.durationSeconds !== entry.durationSeconds
  )
    missing(recordId, example, 'Messdatei und Klangindex weichen ab');
  const totals = (audioStats[recordId] ??= { ok: 0, befund: 0, 'nicht prüfbar': 0 });
  totals[result]++;
  for (const { kind: issue, ...value } of issues) {
    issueCounts[issue] = (issueCounts[issue] ?? 0) + 1;
    tsv.push([
      level,
      recordId,
      kind,
      seed ?? '',
      example,
      role,
      issue,
      JSON.stringify(value),
      analysis,
    ]);
  }
}
for (const { id, areas, kind } of sheet.rows)
  if (kind !== 'lessons' && areas.includes('klang') && !audioStats[id])
    missing(id, 'Klang', 'Kein anwendbarer Klangbeleg');

const report = {
  checks,
  findings,
  groups: groups.map(({ label, rows }) => ({ label, rows: rows.sort() })),
  sound: {
    chromium: manifest.chromium,
    format: manifest.format,
    counts: manifest.counts,
    issueCounts,
    byRecord: audioStats,
  },
};
writeAsset(pack, 'technische-vorpruefung.json', JSON.stringify(report, null, 2) + '\n');
writeAsset(
  pack,
  `klangbefunde-stufe-${level}.tsv`,
  tsv.map((row) => row.join('\t')).join('\n') + '\n',
);
console.log(
  JSON.stringify(
    { checks, findings: findings.length, sound: manifest.counts, issueCounts },
    null,
    2,
  ),
);
if (findings.length) process.exitCode = 1;
