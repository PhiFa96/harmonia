// Repeat the unchanged integration wave against the disposable local Supabase stack.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const mode = process.argv[2];
assert.ok(
  process.argv.length <= 3 && (mode === undefined || mode === '--published'),
  'Use the matching local preview server, or --published with the local published server.',
);
const script = fileURLToPath(new URL('./test-tutor.mjs', import.meta.url));
let failed = 0;
for (let round = 1; round <= 20; round++) {
  const run = spawnSync(process.execPath, [script, '--wave-diagnostics', ...(mode ? [mode] : [])], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  const sample = run.stdout?.split('\n').find((line) => line.startsWith('Tutor wave: '));
  if (!sample) {
    console.error(`Wave ${round}: local integration test stopped before collecting a sample.`);
    process.exitCode = 1;
    break;
  }
  const diagnostics = JSON.parse(sample.slice('Tutor wave: '.length));
  console.log(
    JSON.stringify({
      round,
      lane: mode ? 'published' : 'preview',
      ...diagnostics,
      exit: run.status,
    }),
  );
  if (run.status !== 0) failed++;
}
if (failed) process.exitCode = 1;
