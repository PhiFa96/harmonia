// W2 resource probe: query embedding in an isolated Deno (or Node) process.
// Usage: deno run --allow-read --allow-env --allow-ffi --allow-sys tools/knowledge-semantic/resources.mjs e5|gte [threads]
import process from 'node:process';
import { tuning } from '../knowledge-semantic-tuning.ts';
import { loadEmbedder, models, verifyModelFiles } from './embedding.mjs';

const model = models[process.argv[2]];
if (!model) throw new Error('Usage: resources.mjs e5|gte [threads]');
const threads = process.argv[3] ? Number(process.argv[3]) : null;
const cpuMs = (since) => {
  const { user, system } = process.cpuUsage(since);
  return (user + system) / 1000;
};
const rssMiB = () => process.memoryUsage().rss / 2 ** 20;
const percentile = (items, fraction) =>
  [...items].sort((a, b) => a - b)[Math.ceil(items.length * fraction) - 1];

const deno = globalThis.Deno;
const runtime = deno ? `deno ${deno.version.deno}` : `node ${process.version}`;
const verifyStart = performance.now();
const verifyCpu = process.cpuUsage();
await verifyModelFiles(model);
const verification = { ms: performance.now() - verifyStart, cpuMs: cpuMs(verifyCpu) };
const rssBefore = rssMiB();
const coldStart = performance.now();
const coldCpu = process.cpuUsage();
const embedder = await loadEmbedder(
  model,
  threads ? { intraOpNumThreads: threads, interOpNumThreads: 1 } : undefined,
  { verify: false },
);
await embedder.query('Warm-up');
const cold = {
  loadAndFirstQueryMs: performance.now() - coldStart,
  cpuMs: cpuMs(coldCpu),
  rssIncreaseMiB: rssMiB() - rssBefore,
};

const questions = [...tuning.positive, ...tuning.negative]
  .filter(({ locale }) => model.locales.includes(locale))
  .map(({ question }) => question);
const warm = [];
let peak = rssMiB();
for (const question of questions) {
  const start = performance.now();
  const cpu = process.cpuUsage();
  await embedder.query(question);
  warm.push({ ms: performance.now() - start, cpu: cpuMs(cpu) });
  peak = Math.max(peak, rssMiB());
}

const parallelStart = performance.now();
const parallelCpu = process.cpuUsage();
let parallelPeak = rssMiB();
const sampler = setInterval(() => (parallelPeak = Math.max(parallelPeak, rssMiB())), 5);
await Promise.all(questions.slice(0, 10).map((question) => embedder.query(question)));
clearInterval(sampler);
const parallel = {
  requests: 10,
  wallMs: performance.now() - parallelStart,
  cumulativeCpuMs: cpuMs(parallelCpu),
  maxRssMiB: Math.max(parallelPeak, rssMiB()),
};
await embedder.dispose();

console.log(
  JSON.stringify(
    {
      runtime,
      model: `${model.id}@${model.revision}`,
      threads: threads ?? 'onnxruntime default',
      verification,
      cold,
      warm: {
        requests: warm.length,
        p50Ms: percentile(
          warm.map((w) => w.ms),
          0.5,
        ),
        p95Ms: percentile(
          warm.map((w) => w.ms),
          0.95,
        ),
        p50CpuMs: percentile(
          warm.map((w) => w.cpu),
          0.5,
        ),
        p95CpuMs: percentile(
          warm.map((w) => w.cpu),
          0.95,
        ),
        peakRssMiB: peak,
      },
      parallel,
    },
    null,
    2,
  ),
);
