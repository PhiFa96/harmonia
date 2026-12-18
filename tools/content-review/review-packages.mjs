// Übersicht der Prüfpakete einer Stufe als Markdown aus der technischen Vorprüfung (W3/W4).
// Aufruf: node tools/content-review/review-packages.mjs --level 3|4 [--all-seeds]
import { join } from 'node:path';
import { readJson, root } from './repository.mjs';

const args = process.argv.slice(2);
if (args[0] !== '--level' || !['2', '3', '4'].includes(args[1]))
  throw new Error(
    'Aufruf: node tools/content-review/review-packages.mjs --level 2|3|4 [--all-seeds]',
  );
const level = Number(args[1]);
const folder = join(
  root,
  'artifacts/quality/m5-pruefmappe',
  `stufe-${level}`,
  ...(args[2] === '--all-seeds' ? ['alle-seeds'] : []),
);
const report = readJson(join(folder, 'technische-vorpruefung.json'));
const sheet = readJson(join(folder, `pruefbogen-stufe-${level}.json`));
const kinds = new Map(sheet.rows.map((row) => [row.id, row.kind]));
const order = [
  ['areas', 'Bereiche'],
  ['levels', 'Bereichsstufen'],
  ['units', 'Einheiten'],
  ['skills', 'Fähigkeiten'],
  ['lessons', 'Lektionen'],
  ['exerciseSets', 'Übungssätze'],
  ['knowledgeCards', 'Karten'],
  ['knowledgeArticles', 'Artikel'],
];
const count = (rows, kind) => rows.filter((id) => kinds.get(id) === kind).length;
const lines = [
  `# M5 Stufe ${level} – Prüfpakete`,
  '',
  `Die ${report.groups.length} Pakete decken alle ${sheet.rows.length} Zeilen des leeren Schema-2-Prüfbogens ab. Voraussetzungen aus früheren Stufen stehen beim Paket ihres Fachbereichs. Jede Lektion steht zusammen mit ihrem Übungssatz. Erzeugt mit \`node tools/content-review/review-packages.mjs --level ${level}\`.`,
  '',
  `| Paket | ${order.map(([, label]) => label).join(' | ')} | Gesamt |`,
  `| --- | ${order.map(() => '---:').join(' | ')} | ---: |`,
  ...report.groups.map(
    ({ label, rows }) =>
      `| ${label} | ${order.map(([kind]) => count(rows, kind)).join(' | ')} | ${rows.length} |`,
  ),
];
for (const { label, rows } of report.groups) {
  lines.push('', `## ${label} (${rows.length})`);
  for (const [kind, title] of order) {
    const ids = rows.filter((id) => kinds.get(id) === kind);
    if (ids.length) lines.push('', `### ${title}`, '', ...ids.map((id) => `- \`${id}\``));
  }
}
console.log(lines.join('\n'));
