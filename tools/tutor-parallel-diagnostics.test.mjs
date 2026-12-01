import test from 'node:test';
import assert from 'node:assert/strict';
import { runtimeLogSummary, tutorFailureExcerpt } from './tutor-parallel-diagnostics.mjs';

test('runtime diagnostics identify signals and never output neighbouring log text', () => {
  const text =
    'TUTOR_ATTEMPT_SECRET=opaque-test-value\nWorkerRequestCancelled opaque-test-value\nCPU time limit exceeded\n';
  const summary = runtimeLogSummary(text);
  assert.deepEqual(summary.matching, [
    { line: 2, event: 'cancelled' },
    { line: 3, event: 'cpu_limit' },
  ]);
  assert.ok(!JSON.stringify(summary).includes('opaque-test-value'));
});

test('unexpected responses report only known messages and approved header categories', () => {
  const diagnostic = tutorFailureExcerpt(
    '{"error":"Internal Server Error","value":"opaque-test-value"}',
    new Headers({
      'content-type': 'application/json; token=opaque-test-value',
      'x-served-by': 'edge_runtime opaque-test-value',
    }),
  );
  assert.deepEqual(diagnostic, {
    contentType: 'application/json',
    servedBy: 'edge_runtime',
    body: ['Internal Server Error'],
    signals: [],
  });
  assert.deepEqual(
    tutorFailureExcerpt('x'.repeat(200) + 'WorkerRequestCancelled', new Headers()).signals,
    [],
  );
  assert.deepEqual(tutorFailureExcerpt('', new Headers()).body, []);
});
