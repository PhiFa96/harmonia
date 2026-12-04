import { packOptions, writePack } from './pack-io.mjs';
import { buildPack } from './pack.mjs';
import { planSoundJobs, renderSoundPack } from './sound-pack.mjs';

const start = performance.now();
const options = packOptions('sound-pack', process.argv.slice(2));
const { soundJobs } = await buildPack(options);
const planned = planSoundJobs(soundJobs);
const { entries, ...stats } = await renderSoundPack(options, planned);
const { files } = await buildPack({ ...options, soundIndex: entries });
writePack(options, files);
console.log(
  JSON.stringify({ level: options.level, ...stats, seconds: (performance.now() - start) / 1000 }),
);
