import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildPack } from './pack.mjs';
import { packOptions, writePack } from './pack-io.mjs';
import { readJson } from './repository.mjs';

const start = performance.now();
const options = packOptions('review-pack', process.argv.slice(2));
const manifest = resolve(options.root, ...options.soundFolder, 'klang-index.json');
const soundIndex = existsSync(manifest) ? readJson(manifest).entries : undefined;
const { files, counts } = await buildPack({ ...options, soundIndex });
const { bytes, directory } = writePack(options, files);
console.log(
  JSON.stringify({
    level: options.level,
    ...counts,
    bytes,
    seconds: (performance.now() - start) / 1000,
    directory,
  }),
);
