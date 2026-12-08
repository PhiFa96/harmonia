import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { reviewSheetSchema } from '../../packages/content/src/release-log-schema.ts';
import { prepareDirectory, writeAsset } from './pack-io.mjs';
import { readJson, root } from './repository.mjs';

export function subsetSheet(input, rows) {
  const sheet = JSON.parse(input);
  reviewSheetSchema.parse(sheet);
  if (
    sheet.round !== null ||
    sheet.reviewer ||
    sheet.date !== null ||
    sheet.reports.length ||
    sheet.rows.some(({ result, remark }) => result !== null || remark)
  )
    throw new Error('Der vollständige Prüfbogen muss leer sein');
  const selected = rows.filter((row) => ['A', 'B'].includes(row.class));
  const ids = new Map(selected.map(({ id, newFingerprint }) => [id, newFingerprint]));
  if (!ids.size || ids.size !== selected.length) throw new Error('Leere oder doppelte A/B-Auswahl');
  const subset = sheet.rows.filter(({ id }) => ids.has(id));
  if (
    subset.length !== ids.size ||
    new Set(subset.map(({ id }) => id)).size !== ids.size ||
    subset.some(({ id, fingerprint }) => ids.get(id) !== fingerprint)
  )
    throw new Error('A/B-Auswahl und aktueller Prüfbogen stimmen nicht überein');
  return JSON.stringify({ ...sheet, rows: subset }, null, 2) + '\n';
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [flag, file] = process.argv.slice(2);
  if (flag !== '--ids' || !file || process.argv.length !== 4)
    throw new Error(
      'Aufruf: node tools/content-review/subset-sheet.mjs --ids <k2-nachpruefung.json>',
    );
  const parts = ['artifacts', 'quality', 'm5-pruefmappe', 'stufe-2'];
  const input = readFileSync(resolve(root, ...parts, 'pruefbogen-stufe-2.json'), 'utf8');
  const output = prepareDirectory(root, [...parts, 'k2']);
  writeAsset(output, 'pruefbogen-k2.json', subsetSheet(input, readJson(file).rows));
}
