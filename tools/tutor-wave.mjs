import assert from 'node:assert/strict';

export const WAVE_CONCURRENCY = 6;
const MAX_WAVE_CONCURRENCY = 12;
const WAVE_SIZE = 60;
const MAX_RETRIES = 2;

export function tutorWaveConcurrency(value) {
  const count = value === undefined ? WAVE_CONCURRENCY : Number(value);
  assert.ok(
    Number.isInteger(count) && count >= 1 && count <= MAX_WAVE_CONCURRENCY,
    'HARMONIA_TUTOR_WAVE_CONCURRENCY muss zwischen 1 und 12 liegen',
  );
  return count;
}

export async function runTutorWave({ concurrency, send, validateProof, responses }) {
  let next = 0;
  let failure;
  let proofs = 0;
  const worker = async () => {
    while (!failure && next < WAVE_SIZE) {
      const index = next++;
      try {
        let retryOf;
        for (let retry = 0; retry <= MAX_RETRIES; retry++) {
          const response = await send(index, retry, retryOf);
          responses.push({ ...response, retry, retryOf });
          const infrastructure = response.diagnostic?.infrastructureClass;
          if (infrastructure) {
            assert.ok(
              retry < MAX_RETRIES,
              `Infrastrukturfehler nach zwei Wiederholungen: ${infrastructure}`,
            );
            if (failure) return;
            retryOf = infrastructure;
            continue;
          }
          if (response.status === 200) {
            assert.ok(++proofs <= 30, 'Parallele Nachweisausgabe überschreitet das Budget');
            await validateProof(response);
          } else {
            assert.equal(response.status, 429, 'Unerwarteter Status in der Tutor-Welle');
            assert.equal(response.data?.error, 'rate', 'Eindeutiger Ratenfehler');
            const retryAfter = Number(response.headers.get('Retry-After'));
            assert.ok(
              Number.isInteger(retryAfter) && retryAfter >= 1 && retryAfter <= 60,
              'Begrenzte Wiederholungsfrist',
            );
            assert.ok(!('proof' in response.data), 'Keine Nachweise bei überschrittenem Limit');
          }
          break;
        }
      } catch (error) {
        failure ??= error;
      }
    }
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
  if (failure) throw failure;
}

export function tutorWaveAccounting(responses, charged) {
  const proofs = responses.filter(({ status }) => status === 200).length;
  const infrastructureByClass = {};
  const retriesByClass = {};
  let infrastructureErrors = 0;
  for (const { diagnostic, retryOf } of responses) {
    const infrastructure = diagnostic?.infrastructureClass;
    if (infrastructure) {
      infrastructureErrors++;
      infrastructureByClass[infrastructure] = (infrastructureByClass[infrastructure] ?? 0) + 1;
    }
    if (retryOf) retriesByClass[retryOf] = (retriesByClass[retryOf] ?? 0) + 1;
  }
  return {
    proofs,
    retries: responses.filter(({ retry }) => retry > 0).length,
    infrastructureErrors,
    infrastructureByClass,
    retriesByClass,
    lostProofs: Number.isInteger(charged) ? charged - proofs : null,
  };
}

export function assertTutorWaveBudget(charged, { proofs, lostProofs, infrastructureErrors }) {
  assert.equal(charged, 30, 'Zähler bleibt begrenzt');
  assert.ok(proofs <= 30, 'Parallele Nachweisausgabe überschreitet das Budget');
  assert.ok(
    lostProofs >= 0 && lostProofs <= infrastructureErrors,
    'Differenz zwischen Zähler und Nachweisen durch Infrastrukturfehler belegt',
  );
}
