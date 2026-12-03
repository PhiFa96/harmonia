import { mkdirSync, readFileSync, realpathSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { buildPack } from './pack.mjs';
import { contentMessages, paths, readJson, root, validate } from './repository.mjs';

const [levelFlag, levelValue, unitFlag, unitId, ...rest] = process.argv.slice(2);
if (
  levelFlag !== '--level' ||
  !['1', '2'].includes(levelValue) ||
  rest.length ||
  (unitFlag !== undefined && (unitFlag !== '--unit' || !unitId))
)
  throw new Error('Aufruf: pnpm content:review-pack --level 1|2 [--unit <id>]');

const start = performance.now();
const level = Number(levelValue);
const font = resolve(root, 'packages/notation/node_modules/@vexflow-fonts/bravura');
const { files, counts } = await buildPack({
  catalogue: validate(readJson(paths.catalogue)),
  messages: contentMessages,
  doubts: readJson(resolve(root, 'docs/quality/m5/offene-zweifel.json')),
  root,
  level,
  unitId,
  font: readFileSync(resolve(font, 'bravura.woff2')).toString('base64'),
});
const workspace = realpathSync(root);
const folder = [
  'artifacts',
  'quality',
  'm5-pruefmappe',
  `stufe-${level}`,
  ...(unitId ? ['einheiten', unitId] : []),
];
let directory = workspace;
for (const part of folder) {
  directory = resolve(directory, part);
  mkdirSync(directory, { recursive: true });
  if (realpathSync(directory) !== directory)
    throw new Error(`Unerwarteter Ausgabepfad: ${directory}`);
}
files.set('bravura-LICENSE.txt', readFileSync(resolve(font, 'LICENSE.txt')));
let bytes = 0;
for (const [name, content] of files) {
  const file = resolve(directory, name);
  if (dirname(file) !== directory) throw new Error(`Ungültiger Dateiname: ${name}`);
  // Replacing a symlink would be safe, following one would allow writes elsewhere.
  const temp = `${file}.tmp-${process.pid}`;
  writeFileSync(temp, content, { flag: 'wx' });
  renameSync(temp, file);
  bytes += Buffer.byteLength(content);
}
console.log(
  JSON.stringify({
    level,
    ...counts,
    bytes,
    seconds: (performance.now() - start) / 1000,
    directory,
  }),
);
