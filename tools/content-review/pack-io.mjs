import { mkdirSync, readFileSync, realpathSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { contentMessages, paths, readJson, root, validate } from './repository.mjs';

export function packOptions(command, args) {
  const [levelFlag, levelValue, unitFlag, unitId, ...rest] = args;
  if (
    levelFlag !== '--level' ||
    !['1', '2'].includes(levelValue) ||
    rest.length ||
    (unitFlag !== undefined && (unitFlag !== '--unit' || !unitId))
  )
    throw new Error(`Aufruf: pnpm content:${command} --level 1|2 [--unit <id>]`);
  const level = Number(levelValue);
  const font = resolve(root, 'packages/notation/node_modules/@vexflow-fonts/bravura');
  const catalogue = validate(readJson(paths.catalogue));
  if (unitId && !catalogue.units.some(({ id }) => id === unitId))
    throw new Error(`Unbekannte Einheit: ${unitId}`);
  const base = ['artifacts', 'quality', 'm5-pruefmappe', `stufe-${level}`];
  const unit = unitId ? ['einheiten', unitId] : [];
  return {
    catalogue,
    messages: contentMessages,
    doubts: readJson(resolve(root, 'docs/quality/m5/offene-zweifel.json')),
    root,
    level,
    unitId,
    font: readFileSync(resolve(font, 'bravura.woff2')).toString('base64'),
    license: readFileSync(resolve(font, 'LICENSE.txt')),
    packFolder: [...base, ...unit],
    soundFolder: [...base, 'klang', ...unit],
    soundPrefix: unitId ? `../../klang/einheiten/${unitId}` : 'klang',
  };
}

export function prepareDirectory(root, parts) {
  let directory = realpathSync(root);
  for (const part of parts) {
    directory = resolve(directory, part);
    mkdirSync(directory, { recursive: true });
    if (realpathSync(directory) !== directory)
      throw new Error(`Unerwarteter Ausgabepfad: ${directory}`);
  }
  return directory;
}

export function writeAsset(directory, name, content) {
  const file = resolve(directory, name);
  if (dirname(file) !== directory) throw new Error(`Ungültiger Dateiname: ${name}`);
  const temp = `${file}.tmp-${process.pid}`;
  writeFileSync(temp, content, { flag: 'wx' });
  renameSync(temp, file);
  return Buffer.byteLength(content);
}

export function writePack(options, files) {
  const directory = prepareDirectory(options.root, options.packFolder);
  files.set('bravura-LICENSE.txt', options.license);
  let bytes = 0;
  for (const [name, content] of files) bytes += writeAsset(directory, name, content);
  return { bytes, directory };
}
