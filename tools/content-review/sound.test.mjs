import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { applicableAreas } from './applicable-areas.ts';
import { createFingerprints, reviewText } from './fingerprint.ts';
import { fixtureCatalogue, fixtureMessages } from './fixture.ts';
import { analyzeSound } from './sound-analysis.mjs';
import { SAMPLE_RATE } from './sound-plan.ts';
import { flacBytes, wavBytes } from './wave.mjs';
import { root } from './repository.mjs';
import {
  releaseLogSchema,
  reviewSheetSchema,
} from '../../packages/content/src/release-log-schema.ts';

const core = ['fachlich', 'sprache-de', 'sprache-en-us', 'sprache-en-gb'];

test('FLAC-Export bindet die Samplezahl und bewahrt die Tonspur', (t) => {
  const ffmpeg = spawnSync('ffmpeg', ['-version']);
  if (ffmpeg.error?.code === 'ENOENT') return t.skip('FFmpeg ist nicht installiert');
  assert.equal(ffmpeg.status, 0, ffmpeg.stderr?.toString());

  const frames = 4801;
  const pcm = Buffer.alloc(frames * 2);
  pcm.writeInt16LE(1500, 0);
  pcm.writeInt16LE(-2300, pcm.length - 2);
  const flac = flacBytes(pcm);
  assert.equal(flac.toString('ascii', 0, 4), 'fLaC');
  const streamInfo = flac.readBigUInt64BE(18);
  assert.equal(Number(streamInfo & 0xfffffffffn), frames);
  assert.equal(Number(streamInfo >> 44n), SAMPLE_RATE);

  const decoded = spawnSync('ffmpeg', ['-v', 'error', '-i', 'pipe:0', '-f', 's16le', 'pipe:1'], {
    input: flac,
  });
  assert.equal(decoded.status, 0, decoded.stderr?.toString());
  assert.deepEqual(decoded.stdout, pcm);
});

test('Anwendbare Bereiche aller acht Arten folgen Beispielen und erzeugten Aufgaben', () => {
  for (const kind of ['areas', 'levels', 'units', 'skills', 'knowledgeArticles'])
    assert.deepEqual(
      applicableAreas(kind, fixtureCatalogue[kind][0], fixtureCatalogue),
      core,
      kind,
    );
  const card = fixtureCatalogue.knowledgeCards[0];
  const example = { ...card.examples[0], pulse: undefined };
  assert.deepEqual(applicableAreas('knowledgeCards', card, fixtureCatalogue), [...core, 'klang']);
  assert.deepEqual(
    applicableAreas('knowledgeCards', { ...card, examples: [example] }, fixtureCatalogue),
    [...core, 'notation', 'klang'],
  );
  assert.deepEqual(
    applicableAreas('knowledgeCards', { ...card, examples: [] }, fixtureCatalogue),
    core,
  );
  const article = fixtureCatalogue.knowledgeArticles[0];
  const sections = [{ ...article.sections[0], examples: [example] }];
  assert.deepEqual(
    applicableAreas('knowledgeArticles', { ...article, sections }, fixtureCatalogue),
    [...core, 'notation', 'klang'],
  );
  for (const kind of ['exerciseSets', 'lessons'])
    assert.deepEqual(applicableAreas(kind, fixtureCatalogue[kind][0], fixtureCatalogue), [
      ...core,
      'notation',
      'klang',
    ]);

  const knowledge = {
    ...fixtureCatalogue,
    exerciseSets: fixtureCatalogue.exerciseSets.map((set) => ({
      ...set,
      exercises: [
        { count: 1, spec: { type: 'KNOWLEDGE_MC', params: { topics: ['soundSources'] } } },
      ],
    })),
  };
  assert.deepEqual(applicableAreas('lessons', knowledge.lessons[0], knowledge), core);
  assert.deepEqual(applicableAreas('exerciseSets', knowledge.exerciseSets[0], knowledge), core);
});

test('Änderung nur der Bereichsmenge verändert den Prüfwert', async () => {
  const { areas } = fixtureCatalogue;
  const translations = reviewText(fixtureMessages);
  const original = createFingerprints(fixtureCatalogue, translations);
  const modified = createFingerprints(fixtureCatalogue, translations, undefined, () => [
    ...core,
    'klang',
  ]);
  assert.notEqual(await original('areas', areas[0]), await modified('areas', areas[0]));
});

test('Version 1 wird für Protokoll und Prüfbogen verständlich abgewiesen', () => {
  assert.throws(
    () => releaseLogSchema.parse({ schemaVersion: 1, entries: [] }),
    /Schema-Version 2 erforderlich.*Version 1/u,
  );
  assert.throws(
    () => reviewSheetSchema.parse({ schemaVersion: 1 }),
    /Schema-Version 2 erforderlich.*Version 1/u,
  );
});

const expected = {
  tones: [
    { start: 0.1, end: 0.3, midi: 69 },
    { start: 0.6, end: 0.8, midi: 69 },
  ],
  pauses: [{ start: 0.3, end: 0.6, kind: 'notierte Pause' }],
  pulses: [{ start: 0.1, end: 0.8, bpm: 120 }],
};

function signal({
  shift = 0,
  cents = 0,
  gain = 0.4,
  tail = 0,
  missing = false,
  extra = false,
} = {}) {
  const samples = new Float32Array(SAMPLE_RATE);
  const notes = [
    { start: 0.1 + shift, end: 0.3 + shift + tail },
    ...(missing ? [] : [{ start: 0.6, end: 0.8 }]),
    ...(extra ? [{ start: 0.92, end: 0.97 }] : []),
  ];
  for (const note of notes) {
    for (
      let i = Math.round(note.start * SAMPLE_RATE);
      i < Math.round(note.end * SAMPLE_RATE);
      i++
    ) {
      const t = i / SAMPLE_RATE - note.start;
      samples[i] = Math.max(
        -1,
        Math.min(1, gain * Math.sin(2 * Math.PI * 440 * 2 ** (cents / 1200) * t)),
      );
    }
  }
  return samples;
}
test('PCM-Analyse erkennt bekannte Zeit-, Tonhöhen-, Pegel- und Pausenfehler', () => {
  const clean = analyzeSound(signal(), expected);
  assert.equal(clean.result, 'ok', JSON.stringify(clean.issues));
  assert.equal(clean.tempo[0].spans[0].measuredBpm, 120);
  for (const [options, kind] of [
    [{ shift: 0.045 }, 'einsatz-verschoben'],
    [{ cents: 50 }, 'tonhoehe'],
    [{ gain: 1.2 }, 'clipping'],
    [{ tail: 0.09 }, 'nachklang'],
    [{ missing: true }, 'einsatz-fehlt'],
    [{ extra: true }, 'einsatz-zusaetzlich'],
  ]) {
    const result = analyzeSound(signal(options), expected);
    assert.equal(result.result, 'befund', kind);
    assert.ok(
      result.issues.some((issue) => issue.kind === kind),
      JSON.stringify(result.issues),
    );
  }
  const simultaneous = analyzeSound(signal(), {
    ...expected,
    tones: expected.tones.flatMap((tone) => [tone, { ...tone, midi: 72 }]),
  });
  assert.equal(simultaneous.result, 'nicht prüfbar');
  assert.match(simultaneous.onsets[0].pitch.reason, /mehrstimmig, nicht einzeln geprüft/u);
  const missingSustain = analyzeSound(signal({ missing: true }), {
    ...expected,
    tones: [{ start: 0.1, end: 0.98, midi: 69 }],
    pauses: [],
    pulses: [],
  });
  assert.ok(missingSustain.issues.some((issue) => issue.kind === 'stille'));
});

test('Exportprüfung sperrt auch einen umbenannten privaten WAV-Klangbeleg', (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'harmonia-sound-bundle-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  writeFileSync(join(directory, 'prod.js'), 'console.log("app");');
  writeFileSync(join(directory, 'renamed.wav'), wavBytes(Buffer.alloc(100)));
  const result = spawnSync(process.execPath, ['tools/check-public-bundle.mjs', directory], {
    cwd: root,
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr.toString(), /Interner M5-Klangbeleg im öffentlichen Export/u);
});
