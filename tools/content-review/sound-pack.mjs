import { analyzeSound } from './sound-analysis.mjs';
import { expectedSound, SAMPLE_RATE } from './sound-plan.ts';
import { prepareDirectory, writeAsset } from './pack-io.mjs';
import { openSoundRenderer } from './sound-render.mjs';
import { decodePcm, flacBytes, wavBytes } from './wave.mjs';

import { SOUND_MARKER } from './sound-marker.mjs';

const WAV_BUDGET = 500_000_000;
const json = (value) => JSON.stringify(value, null, 2) + '\n';

export function planSoundJobs(jobs) {
  return [...jobs.values()].map((job) => ({ job, expected: expectedSound(job.cue) }));
}

export async function renderSoundPack(options, planned) {
  const directory = prepareDirectory(options.outputRoot ?? options.root, options.soundFolder);
  const frames = planned.reduce((sum, { expected }) => sum + expected.frames, 0);
  const format =
    frames * 2 + planned.length * wavBytes(Buffer.alloc(0)).length > WAV_BUDGET ? 'flac' : 'wav';
  const encode = format === 'wav' ? wavBytes : flacBytes;
  const counts = { ok: 0, befund: 0, 'nicht prüfbar': 0 };
  const entries = {};
  const listening = [];
  let bytes = 0;
  const browser = await openSoundRenderer(options.root);
  try {
    for (const { job, expected } of planned) {
      const pcm = await browser.render(job.cue, expected.frames);
      if (pcm.length !== expected.frames * 2)
        throw new Error(`Unvollständige Aufnahme: ${job.key}`);
      const result = analyzeSound(decodePcm(pcm), expected);
      counts[result.result]++;
      const source = {
        recordId: job.recordId,
        kind: job.kind,
        fingerprint: job.fingerprint,
        seed: job.seed,
        example: job.token,
        role: job.cue.role,
      };
      const file = `${job.key}.${format}`;
      const analysis = `${job.key}.json`;
      bytes += writeAsset(directory, file, encode(pcm));
      bytes += writeAsset(
        directory,
        analysis,
        json({
          marker: SOUND_MARKER,
          ...source,
          file,
          format,
          sampleRate: SAMPLE_RATE,
          channels: 1,
          bitsPerSample: 16,
          ...result,
        }),
      );
      entries[job.key] = {
        ...source,
        file,
        analysis,
        result: result.result,
        reason: result.reason,
        durationSeconds: result.durationSeconds,
        levels: result.levels,
        onsets: result.onsets.length,
        checkedPitch: result.onsets.filter(({ pitch }) => 'cents' in pitch).length,
        issues: result.issues,
      };
      const partial = [
        ...new Set(result.onsets.flatMap(({ pitch }) => (pitch.reason ? [pitch.reason] : []))),
      ];
      listening.push({
        ...source,
        file,
        analysis,
        reason: ['Klangfarbe', 'subjektive Hörbarkeit', ...partial],
      });
    }
  } finally {
    await browser.close();
  }
  bytes += writeAsset(
    directory,
    `hoerliste-stufe-${options.level}.json`,
    json({ marker: SOUND_MARKER, schemaVersion: 1, entries: listening }),
  );
  bytes += writeAsset(
    directory,
    'klang-index.json',
    json({
      marker: SOUND_MARKER,
      schemaVersion: 1,
      chromium: browser.version,
      format,
      counts,
      entries,
    }),
  );
  return {
    entries,
    counts,
    format,
    directory,
    bytes,
    files: planned.length,
    durationSeconds: frames / SAMPLE_RATE,
  };
}
