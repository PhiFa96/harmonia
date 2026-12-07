import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assertTutorWaveBudget,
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

test('only the specified runtime responses get a retry class', () => {
  for (const [status, text, servedBy, expected] of [
    [500, 'WorkerAlreadyRetired', 'edge_runtime', 'worker_retired'],
    [500, 'Internal Server Error', null, 'runtime_generic_500'],
    [500, '"Internal Server Error"', null, 'runtime_generic_500'],
    [500, '{"msg":"Internal Server Error"}', null, 'runtime_generic_500'],
    [500, '{"message":"Internal Server Error"}', null, 'runtime_generic_500'],
    [500, '{"error":"Internal Server Error"}', null, 'runtime_generic_500'],
    [
      500,
      '{"code":"Internal Server Error","message":"Request failed due to an internal server error"}',
      null,
      'runtime_generic_500',
    ],
    [500, '{"error":"server"}', 'edge_runtime', undefined],
    [500, '{"error":"server","msg":"WorkerAlreadyRetired"}', null, undefined],
    [500, '{"error":"server","msg":"Internal Server Error"}', null, undefined],
    [500, '{"error":"server","error":"Internal Server Error"}', null, undefined],
    [500, '{"msg":"Internal Server Error","code":"server"}', null, undefined],
    [500, '{"code":"Internal Server Error","message":"different details"}', null, undefined],
    [500, '{"msg":"Internal Server Error","details":"x"}', null, undefined],
    [500, 'prefix Internal Server Error', null, undefined],
    [500, 'Internal Server Error\n', null, undefined],
    [500, '', null, undefined],
    [429, 'WorkerAlreadyRetired', null, undefined],
    [503, 'Internal Server Error', null, undefined],
    [503, '', null, 'runtime_empty_503'],
    [503, '', 'gateway', 'runtime_empty_503'],
    [503, '', 'edge_runtime', undefined],
    [503, ' ', null, undefined],
    [503, '{"error":"unavailable"}', null, undefined],
  ]) {
    const headers = new Headers(servedBy ? { 'x-served-by': servedBy } : {});
    assert.equal(tutorFailureExcerpt(text, headers, status).infrastructureClass, expected, text);
  }
});

const proof = { status: 200, data: { proof: 'valid' } };
const denied = {
  status: 429,
  data: { error: 'rate' },
  headers: new Headers({ 'Retry-After': '60' }),
};
const failure = (status, body) => ({
  status,
  diagnostic: tutorFailureExcerpt(body, new Headers(), status),
});
const retired = failure(500, 'WorkerAlreadyRetired');
const generic = failure(500, '{"msg":"Internal Server Error"}');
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
    async send(index, retry, retryOf) {
      assert.ok(!active.has(index));
      const slot = active.size;
      active.add(index);
      peak = Math.max(peak, slot + 1);
      requests.push([index, retry, retryOf]);
      await new Promise((resolve) => setImmediate(resolve));
      active.delete(index);
      if (index === 0 && retry === 0) return retired;
      if ((index === 0 && retry === 1) || (index === 29 && retry === 0)) return generic;
      return index < 29 ? proof : denied;
    },
  });
  assert.equal(peak, 3);
  assert.equal(requests.filter(([, retry]) => retry === 0).length, 60);
  assert.deepEqual(
    requests.filter(([index]) => index === 0),
    [
      [0, 0, undefined],
      [0, 1, 'worker_retired'],
      [0, 2, 'runtime_generic_500'],
    ],
  );
  assert.deepEqual(
    requests.filter(([index]) => index === 29),
    [
      [29, 0, undefined],
      [29, 1, 'runtime_generic_500'],
    ],
  );
  const accounting = tutorWaveAccounting(responses, 30);
  assert.deepEqual(accounting, {
    proofs: 29,
    retries: 3,
    infrastructureErrors: 3,
    infrastructureByClass: { worker_retired: 1, runtime_generic_500: 2 },
    retriesByClass: { worker_retired: 1, runtime_generic_500: 2 },
    lostProofs: 1,
  });
  assert.doesNotThrow(() => assertTutorWaveBudget(30, accounting));
  assert.throws(() => assertTutorWaveBudget(29, tutorWaveAccounting(responses, 29)), /Zähler/);
  assert.throws(
    () => assertTutorWaveBudget(30, { ...accounting, infrastructureErrors: 0 }),
    /Differenz/,
  );
});

test('exhausted retries and invalid application responses fail the wave immediately', async () => {
  for (const [reply, error, attempts] of [
    [retired, /zwei Wiederholungen: worker_retired/, 3],
    [generic, /zwei Wiederholungen: runtime_generic_500/, 3],
    [failure(500, '{"error":"server"}'), /Status/, 1],
    [failure(503, '{"error":"server"}'), /Status/, 1],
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

test('a retried request still needs a proof or a valid rate response', async () => {
  for (const [lastResponse, error] of [
    [{ status: 200 }, /invalid proof/],
    [{ ...denied, headers: new Headers() }, /Wiederholungsfrist/],
    [failure(500, '{"error":"server"}'), /Status/],
  ]) {
    const responses = [];
    await assert.rejects(
      runTutorWave({
        concurrency: 1,
        send: (_index, retry) => (retry === 0 ? generic : lastResponse),
        validateProof,
        responses,
      }),
      error,
    );
    assert.equal(responses.length, 2);
    assert.deepEqual(tutorWaveAccounting(responses, null).retriesByClass, {
      runtime_generic_500: 1,
    });
  }
});
