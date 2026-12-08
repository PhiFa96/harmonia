import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { recordTextKeys } from '../../packages/content/src/catalogue.ts';
import { exerciseDescription } from '../../packages/exercises/src/index.ts';
import { APP_LOCALES } from '../../packages/i18n/src/index.ts';
import { authoredSpecs, SAMPLE_SEEDS, sampleExercise } from './fingerprint.ts';
import { escape } from './pack.mjs';
import { packOptions, prepareDirectory, writeAsset } from './pack-io.mjs';
import { createProtocol } from './protocol.mjs';
import { paths, readJson } from './repository.mjs';
import { auditPitch, rhythmSource } from './stage-two-oracle.mjs';

const [baseline] = process.argv.slice(2);
if (!baseline || process.argv.length !== 3)
  throw new Error('Aufruf: node tools/content-review/k2-vergleich.mjs <Checkout a5d4a0e>');
const load = (file) => import(pathToFileURL(resolve(baseline, file)).href);
const [oldIO, oldCode, oldEvidence, oldExercises] = await Promise.all([
  load('tools/content-review/pack-io.mjs'),
  load('tools/content-review/protocol.mjs'),
  load('tools/content-review/fingerprint.ts'),
  load('packages/exercises/src/index.ts'),
]);
const args = ['--level', '2', '--all-seeds'];
const current = packOptions('review-pack', args);
const { root, catalogue, messages, font } = current;
const old = oldIO.packOptions('review-pack', args);
const emptyLog = { schemaVersion: readJson(paths.log).schemaVersion, entries: [] };
const before = oldCode.createProtocol(old.catalogue, old.messages, emptyLog, old.root);
const after = createProtocol(catalogue, messages, emptyLog, root);
const baseFolder = current.packFolder.slice(0, -1);
const output = prepareDirectory(root, [...baseFolder, 'k2']);
const { rows } = readJson(join(root, 'docs/quality/m5/stufe-2/k2-nachpruefung.json'));
const selected = rows.filter((row) => row.class === 'A' || row.class === 'B');
const fonts = `@font-face{font-family:Bravura;src:url(data:font/woff2;base64,${font}) format("woff2")}`;

const nav = `<nav><a href="k2-vergleich.html">Alt und neu</a><a href="k2-volltexte.html">Volltexte</a>
<a href="pruefbogen-k2.json">Teilbogen</a><a href="k2-nachrechnung.json">Nachrechnung</a>
<a href="../alle-seeds/index.html">Prüfmappe mit 64 Seeds</a></nav>`;
function html(title, body) {
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title><style>${fonts}
body{margin:2rem auto;padding:0 1rem;max-width:90rem;color:#1b2731;background:#f7f8fa;font:1rem/1.5 system-ui,sans-serif}
nav{display:flex;flex-wrap:wrap;gap:1rem} a{color:#145c85}
details,section{margin:.75rem 0}article{border:1px solid #d6dfe8;background:white;border-radius:.5rem;padding:1rem;margin:1rem 0}
summary{cursor:pointer}h2,h3{overflow-wrap:anywhere}table{width:100%;border-collapse:collapse;table-layout:fixed}td,th{padding:.4rem;border-bottom:1px solid #e0e6eb;vertical-align:top;text-align:left;overflow-wrap:anywhere}td{white-space:pre-wrap}th{background:#edf1f5}code{overflow-wrap:anywhere}
mark{background:#ffe5a7;color:inherit}.old mark{background:#ffe0dc}.new mark{background:#d6f1db}
.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.2rem}
.score,figure{margin:.4rem 0;overflow:auto}svg{max-width:100%;height:auto}svg text{font-family:Bravura}
@media(max-width:680px){.pair{grid-template-columns:1fr}}
</style></head><body><h1>${escape(title)}</h1>${nav}${body}</body></html>\n`;
}

function marked(a, b) {
  if (a === b) return [escape(a), escape(b)];
  const tokens = (s) => s.match(/\s+|[\p{L}\p{N}]+|[^\s]/gu) ?? [];
  const left = tokens(a);
  const right = tokens(b);
  let prefix = 0;
  let suffix = 0;
  while (prefix < Math.min(left.length, right.length) && left[prefix] === right[prefix]) prefix++;
  while (
    suffix < Math.min(left.length, right.length) - prefix &&
    left[left.length - suffix - 1] === right[right.length - suffix - 1]
  )
    suffix++;
  return [left, right].map(
    (parts) =>
      escape(parts.slice(0, prefix).join('')) +
      `<mark>${escape(parts.slice(prefix, parts.length - suffix).join('') || '∅')}</mark>` +
      escape(parts.slice(parts.length - suffix).join('')),
  );
}
const code = (value) => `<code>${escape(value)}</code>`;
const labels = ['Deutsch', 'English (US)', 'English (UK)'];
const table = (head, cells) =>
  `<table><thead><tr>${head.map((cell) => `<th scope="col">${escape(cell)}</th>`).join('')}</tr></thead><tbody>${cells.join('')}</tbody></table>`;
function diffTable(entries) {
  return table(
    ['Sprache und Feld', 'Alt · a5d4a0e', 'Neu · 16d0605'],
    entries.flatMap(([field, a, b]) =>
      APP_LOCALES.map((locale, index) => {
        const [old, next] = marked(a[index] ?? '', b[index] ?? '');
        return `<tr><th scope="row">${labels[index]}<br>${code(field)}</th><td lang="${locale}" class="old">${old}</td><td lang="${locale}" class="new">${next}</td></tr>`;
      }),
    ),
  );
}
function fullTable(entries) {
  return table(
    ['Feld', ...labels],
    entries.map(
      ([field, texts]) =>
        `<tr><th scope="row">${code(field)}</th>${texts.map((text, i) => `<td lang="${APP_LOCALES[i]}">${escape(text)}</td>`).join('')}</tr>`,
    ),
  );
}
function fields(evidence, describe) {
  if (!evidence || 'unavailable' in evidence) return new Map();
  return new Map(
    Object.entries({
      Frage: evidence.text.map(({ prompt }) => prompt),
      Kontext: evidence.text.map(({ context }) => context),
      Beschreibung: APP_LOCALES.map((locale) => describe(evidence.item, locale)),
      ...Object.fromEntries(
        evidence.options.map((option, index) => [
          `Option ${option}`,
          evidence.text.map(({ options }) => options[index]),
        ]),
      ),
      Lösung: evidence.text.map(({ solution }) => solution),
      ...Object.fromEntries(
        evidence.hints.map((_, index) => [
          `Hinweis ${index + 1}`,
          evidence.text.map(({ hints }) => hints[index]),
        ]),
      ),
      Erklärung: evidence.text.map(
        ({ explanation }) => `${explanation.title}\n${explanation.message}`,
      ),
    }).filter(([, values]) => values.some(Boolean)),
  );
}
const pairFields = (a, b) =>
  [...new Set([...a.keys(), ...b.keys()])].map((key) => [key, a.get(key) ?? [], b.get(key) ?? []]);

const pages = new Map();
function readPage(options, unit) {
  const name = join(options.root, ...options.packFolder, `${unit}.html`);
  if (!pages.has(name)) {
    const markup = readFileSync(name, 'utf8');
    const tasks = new Map(
      [
        ...markup.matchAll(
          /data-example="([^"]+)"[^>]*><summary>[^<]*<\/summary>\s*([\s\S]*?)<!-- Ende der Aufgabenansicht -->\s*<details class="retry"><summary>[^<]*<\/summary>\s*([\s\S]*?)(?:<!-- Ende der Aufgabenansicht -->|<\/details><\/details>)/gu,
        ),
      ].map(([, key, initial, retry]) => [key, { initial, retry }]),
    );
    const examples = new Map(
      [
        ...markup.matchAll(
          /data-example-source="([^"]+)"[^>]*>([\s\S]*?)<!-- Ende des Beispiels -->/gu,
        ),
      ].map(([, key, value]) => [key, value]),
    );
    pages.set(name, { tasks, examples });
  }
  return pages.get(name);
}
function images(markup) {
  if (markup === undefined) throw new Error('Aufgaben- oder Beispielansicht fehlt in der Mappe');
  const svg = markup.match(/<div class="score[^"]*"[^>]*>\s*<svg[\s\S]*?<\/svg>\s*<\/div>/gu) ?? [];
  return svg.join('') || '<p>Für diese Ansicht ist kein Notenbild vorhanden.</p>';
}
function visualPair(a, b) {
  return `<div class="pair"><div><h4>Alt</h4>${a}</div><div><h4>Neu</h4>${b}</div></div>`;
}
const types = [
  'dotted-duration',
  'tied-duration',
  'crossbar-duration',
  'syncopation',
  'triplet-duration',
];
function caseLabel(item) {
  if (item.type === 'CONTEXT_CHOICE' && types.includes(item.topic))
    return `${item.topic} · ${rhythmSource(item.source.score)}`;
  if (item.type === 'METER_IDENTIFY') {
    const { numerator, denominator } = item.score.staves[0].timeSignature;
    return `R7 · ${numerator}/${denominator}`;
  }
  if (item.type === 'KEY_FIND') return 'N5/N7 · Großes System';
  if (item.type === 'NOTE_NAME' && ['B3', 'C4'].includes(auditPitch(item.pitch).name))
    return `N6 · ${auditPitch(item.pitch).name}`;
  if (item.type === 'NOTE_PLACE') return 'N5 · Schreibaufgabe';
  if (item.type === 'RHYTHM_TAP') return 'Triolen-Tippaufgabe';
  return null;
}

let comparedTasks = 0;
let comparedExamples = 0;
let braceExamples = 0;
const required = new Set();
const comparison = [];
const full = [];
for (const { id, class: classification } of selected) {
  const oldRecord = before.index.get(id).record;
  const { kind, record } = after.index.get(id);
  const keys = [...new Set([...recordTextKeys(oldRecord), ...recordTextKeys(record)])];
  const oldKeys = new Set(recordTextKeys(oldRecord));
  const newKeys = new Set(recordTextKeys(record));
  const pairs = keys.map((key) => [
    key,
    oldKeys.has(key) ? before.translations.columns(key) : [],
    newKeys.has(key) ? after.translations.columns(key) : [],
  ]);
  let visual = '';
  let allTasks = '';
  const unitId = id.split('.').slice(0, 3).join('.');
  if (['knowledgeCards', 'knowledgeArticles', 'exerciseSets'].includes(kind)) {
    const a = readPage(old, unitId);
    const b = readPage(current, unitId);
    if (kind !== 'exerciseSets') {
      const tokens = [...new Set([...a.examples.keys(), ...b.examples.keys()])].filter((token) =>
        token.startsWith(id + ':'),
      );
      for (const token of tokens) {
        const oldSvg = a.examples.has(token)
          ? images(a.examples.get(token))
          : '<p>Beispiel fehlt in diesem Stand.</p>';
        const newSvg = b.examples.has(token)
          ? images(b.examples.get(token))
          : '<p>Beispiel fehlt in diesem Stand.</p>';
        if (newSvg.includes('&#xE000;')) braceExamples++;
        if (id.endsWith('.card-compare')) required.add('card-compare');
        visual += `<section><h3>${code(token.split(':')[1])}</h3>${visualPair(oldSvg, newSvg)}</section>`;
        comparedExamples++;
      }
    } else {
      for (const { index, spec } of authoredSpecs(catalogue, record)) {
        const oldSpec = authoredSpecs(old.catalogue, oldRecord)[index].spec;
        const seen = new Set();
        const uniqueTexts = new Map();
        for (const seed of SAMPLE_SEEDS) {
          const curr = sampleExercise(spec, seed);
          const prev = oldEvidence.sampleExercise(oldSpec, seed);
          const taskId = `${id}:${index}:${seed}`;
          for (const phase of ['initial', 'retry']) {
            const currentFields = fields(curr[phase], exerciseDescription);
            for (const [field, values] of currentFields)
              uniqueTexts.set(JSON.stringify([field, values]), [field, values]);
            const oldLabel = 'unavailable' in prev[phase] ? null : caseLabel(prev[phase].item);
            const newLabel = 'unavailable' in curr[phase] ? null : caseLabel(curr[phase].item);
            const labels = [
              ['alt', oldLabel],
              ['neu', newLabel],
            ].filter(([, value]) => value);
            if (!labels.some(([side, label]) => !seen.has(`${side} ${label}`))) continue;
            for (const [side, label] of labels) {
              seen.add(`${side} ${label}`);
              required.add(label);
            }
            const oldSvg = images(a.tasks.get(taskId)?.[phase]);
            const newSvg = images(b.tasks.get(taskId)?.[phase]);
            if (newLabel?.startsWith('N5/N7') && !newSvg.includes('&#xE000;'))
              throw new Error(`SMuFL-Akkolade fehlt in der neuen Mappe: ${taskId}`);
            const title = `Spezifikation ${index + 1} · Seed ${seed} · ${phase === 'initial' ? 'Erstaufgabe' : 'Wiederholung'}`;
            visual += `<section><h3>${escape(title)}</h3><p>Alt ${code(oldLabel ?? '–')} · Neu ${code(newLabel ?? '–')}</p>
${visualPair(oldSvg, newSvg)}${diffTable(pairFields(fields(prev[phase], oldExercises.exerciseDescription), currentFields))}</section>`;
            comparedTasks++;
          }
        }
        allTasks += `<details><summary>Spezifikation ${index + 1} · ${escape(spec.type)}</summary>${fullTable([...uniqueTexts.values()])}</details>`;
      }
    }
  }
  const header = `<h2 id="${escape(id)}">${escape(id)} · ${classification}</h2>`;
  comparison.push(
    `<article>${header}${diffTable(pairs)}${visual ? `<details><summary>Notenbilder und Aufgabentexte</summary>${visual}</details>` : ''}</article>`,
  );
  full.push(
    `<article>${header}${fullTable(pairs.map(([key, , texts]) => [key, texts]))}${allTasks}</article>`,
  );
}
for (const target of [
  'card-compare',
  'N6 · B3',
  'N6 · C4',
  'R7 · 3/4',
  'R7 · 6/8',
  'N5/N7 · Großes System',
])
  if (!required.has(target)) throw new Error(`Vergleichsbeleg fehlt: ${target}`);
if (!braceExamples) throw new Error('Kein Karten- oder Artikelbild mit SMuFL-Akkolade');

const contents = `<details><summary>${selected.length} Datensätze</summary><ul>${selected
  .map(({ id }) => `<li><a href="#${escape(id)}">${escape(id)}</a></li>`)
  .join('')}</ul></details>`;
const units = [
  'notation.l2.clefs-registers',
  'notation.l2.spelling',
  'rhythm.l2.dotted-tied',
  'rhythm.l2.subdivision',
  'aural.l2.rhythm-detail',
];
const sound = `<details><summary>Klangmappen und Einzelmessungen</summary><ul>${units
  .map((unit) => `<li><a href="../alle-seeds/einheiten/${unit}/index.html">${unit}</a></li>`)
  .join('')}</ul></details>`;
writeAsset(
  output,
  'k2-vergleich.html',
  html('K2 · Prüfwertvergleich Stufe 2', sound + contents + comparison.join('')),
);
writeAsset(
  output,
  'k2-volltexte.html',
  html('K2 · Volltexte DE, en-US und en-GB', contents + full.join('')),
);
console.log(
  JSON.stringify({
    records: selected.length,
    comparedTasks,
    comparedExamples,
    braceExamples,
    examples: [...required].sort(),
  }),
);
