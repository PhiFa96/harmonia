import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assertTutorWaveBudget,
  isTutorWaveInfrastructureError,
  runTutorWave,
  tutorWaveAccounting,
  tutorWaveConcurrency,
} from './tutor-wave.mjs';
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

test('worker retirement and connection aborts are reported as fixed runtime classes', () => {
  const summary = runtimeLogSummary(
    'CPU time soft limit reached: isolate: private-isolate\n' +
      'CPU time hard limit reached: isolate: private-isolate\n' +
      '[functions] worker error WorkerAlreadyRetired: private-detail\n' +
      'connection aborted (uri: "/tutor?view=attempt&private-parameter")\n' +
      'error in user worker connection: user body write aborted',
  );
  assert.deepEqual(summary.matching, [
    { line: 1, event: 'cpu_soft_limit' },
    { line: 2, event: 'cpu_hard_limit' },
    { line: 3, event: 'worker_retired' },
    { line: 4, event: 'response_aborted' },
    { line: 5, event: 'request_body_aborted' },
  ]);
  assert.ok(!JSON.stringify(summary).includes('private-'));
});

test('the wave retries only worker retirement and empty non-runtime 503 responses', () => {
  for (const [status, text, servedBy, retry] of [
    [500, 'WorkerAlreadyRetired', 'edge_runtime', true],
    [500, '{"error":"server"}', 'edge_runtime', false],
    [500, '', null, false],
    [429, 'WorkerAlreadyRetired', null, false],
    [503, '', null, true],
    [503, '', 'gateway', true],
    [503, '', 'edge_runtime', false],
    [503, ' ', null, false],
    [503, '{"error":"unavailable"}', null, false],
  ]) {
    const headers = new Headers(servedBy ? { 'x-served-by': servedBy } : {});
    assert.equal(
      isTutorWaveInfrastructureError({ status, diagnostic: tutorFailureExcerpt(text, headers) }),
      retry,
    );
  }
});

const proof = { status: 200, data: { proof: 'valid' } };
const denied = {
  status: 429,
  data: { error: 'rate' },
  headers: new Headers({ 'Retry-After': '60' }),
};
const retired = {
  status: 500,
  diagnostic: tutorFailureExcerpt('WorkerAlreadyRetired', new Headers()),
};
const validateProof = ({ data }) => assert.equal(data?.proof, 'valid', 'invalid proof');

test('pool bounds overlap and runs retries sequentially in the same slot', async () => {
  assert.equal(tutorWaveConcurrency(), 6);
  assert.equal(tutorWaveConcurrency('12'), 12);
  for (const value of ['0', '13', '1.2', 'invalid'])
    assert.throws(() => tutorWaveConcurrency(value));
  const responses = [];
  const active = new Set();
  const requests = [];
  let peak = 0;
  await runTutorWave({
    concurrency: 3,
    responses,
    validateProof,
    async send(index, retry) {
      assert.ok(!active.has(index));
      const slot = active.size;
      active.add(index);
      peak = Math.max(peak, slot + 1);
      requests.push([index, retry]);
      await new Promise((resolve) => setImmediate(resolve));
      active.delete(index);
      if (index === 0 && retry < 2) return retired;
      return index < 29 ? proof : denied;
    },
  });
  assert.equal(peak, 3);
  assert.equal(requests.filter(([, retry]) => retry === 0).length, 60);
  assert.deepEqual(
    requests.filter(([index]) => index === 0),
    [
      [0, 0],
      [0, 1],
      [0, 2],
    ],
  );
  const accounting = tutorWaveAccounting(responses, 30);
  assert.deepEqual(accounting, { proofs: 29, retries: 2, infrastructureErrors: 2, lostProofs: 1 });
  assert.doesNotThrow(() => assertTutorWaveBudget(30, accounting));
  assert.throws(() => assertTutorWaveBudget(29, tutorWaveAccounting(responses, 29)), /Zähler/);
  assert.throws(
    () => assertTutorWaveBudget(30, { ...accounting, infrastructureErrors: 0 }),
    /Differenz/,
  );
});

test('exhausted retries and invalid application responses fail the wave immediately', async () => {
  for (const [reply, error, attempts] of [
    [retired, /zwei Wiederholungen/, 3],
    [{ status: 500 }, /Status/, 1],
    [{ status: 200 }, /invalid proof/, 1],
    [{ ...denied, data: { error: 'unavailable' } }, /Ratenfehler/, 1],
    [{ ...denied, data: { error: 'rate', proof: 'leak' } }, /Keine Nachweise/, 1],
    [{ ...denied, headers: new Headers() }, /Wiederholungsfrist/, 1],
    [{ ...denied, headers: new Headers({ 'Retry-After': '61' }) }, /Wiederholungsfrist/, 1],
  ]) {
    const responses = [];
    await assert.rejects(
      runTutorWave({ concurrency: 1, send: () => reply, validateProof, responses }),
      error,
    );
    assert.equal(responses.length, attempts);
  }
  await assert.rejects(
    runTutorWave({ concurrency: 1, send: () => proof, validateProof, responses: [] }),
    /überschreitet das Budget/,
  );
});
