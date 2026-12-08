import test from 'node:test';
import assert from 'node:assert/strict';
import { deploymentPlan } from './operations-plan.mjs';
import { checkWebHeaders } from './web-headers.mjs';

test('operations rehearsal plans only listed core Functions, one retention schedule and sorted migrations', () => {
  const input = {
    'kern-v1': { functions: ['access', 'privacy-retention'] },
    'full-v1': { functions: ['tutor'] },
  };
  const result = deploymentPlan(input, 'staging');
  assert.deepEqual(result.commands, [
    'supabase db push --include-all',
    'supabase functions deploy access',
    'supabase functions deploy privacy-retention',
  ]);
  assert.deepEqual(result.migrations, [...result.migrations].sort());
  assert.deepEqual(
    result.scheduler.map(({ function: id }) => id),
    ['privacy-retention'],
  );
  assert.throws(() => deploymentPlan(input, 'unknown'));
  assert.throws(() => deploymentPlan({ 'kern-v1': { functions: ['access'] } }, 'production'));
});

test('Web supports cross-origin isolation and distinguishes HTML fallback from the actual WASM file', () => {
  const headers = new Headers({
    'cross-origin-opener-policy': 'same-origin',
    'cross-origin-embedder-policy': 'require-corp',
    'content-type': 'text/html',
  });
  assert.deepEqual(checkWebHeaders(headers), []);
  assert.deepEqual(checkWebHeaders(headers, true), ['WASM MIME']);
  headers.set('content-type', 'application/wasm');
  assert.deepEqual(checkWebHeaders(headers, true), []);
  assert.deepEqual(checkWebHeaders(new Headers()), ['COOP', 'COEP']);
});
