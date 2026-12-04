import { createRequire } from 'node:module';
import { SAMPLE_RATE } from './sound-plan.ts';

const requireAudio = createRequire(new URL('../../packages/audio/package.json', import.meta.url));
const { PitchDetector } = await import(requireAudio.resolve('pitchy'));

const BLOCK = 0.004;
const PITCH_SIZE = 2048;
const WINDOW_OFFSET = 0.022;
const ONSET_TOLERANCE = 0.02;
const PITCH_TOLERANCE = 35;
const PAUSE_LIMIT = 10 ** (-30 / 20);
const CLIP_LIMIT = 10 ** (-0.1 / 20);
const SILENCE_LIMIT = 10 ** (-60 / 20);

const n = (value) => Math.round(value * 1000) / 1000;
const db = (amplitude) => (amplitude > 0 ? n(20 * Math.log10(amplitude)) : null);

function readLevels(samples, rate) {
  const width = Math.round(BLOCK * rate);
  const levels = [];
  let total = 0;
  let peak = 0;
  let clipped = 0;
  for (let first = 0; first < samples.length; first += width) {
    let energy = 0;
    const blockEnd = Math.min(samples.length, first + width);
    for (let index = first; index < blockEnd; index++) {
      const value = Math.abs(samples[index]);
      if (value >= CLIP_LIMIT) clipped++;
      peak = Math.max(peak, value);
      energy += value * value;
    }
    total += energy;
    levels.push(Math.sqrt(energy / (blockEnd - first)));
  }
  return { levels, peak, clipped, rms: Math.sqrt(total / samples.length) };
}

function detectOnsets(levels) {
  const result = [];
  let last = -Infinity;
  for (let i = 0; i < levels.length - 2; i++) {
    // Smooth over the first part of the attack, and compare it to its local baseline.
    const baseline = ((levels[i - 1] ?? 0) + (levels[i - 2] ?? 0) + (levels[i - 3] ?? 0)) / 3;
    const rise = (levels[i] + levels[i + 1] + levels[i + 2]) / 3;
    const onset = i * BLOCK;
    if (
      onset - last >= 0.032 &&
      levels[i] > baseline * 1.22 + 0.0014 &&
      rise > Math.max(0.0025, baseline * 1.65 + 0.0015)
    ) {
      result.push(onset);
      last = onset;
    }
  }
  return result;
}

function onsetGroups(tones) {
  const groups = [];
  for (const tone of tones) {
    const previous = groups.at(-1);
    if (previous && Math.abs(previous.start - tone.start) < 0.00001) previous.tones.push(tone);
    else groups.push({ start: tone.start, tones: [tone] });
  }
  return groups;
}

function matchOnsets(expected, observed) {
  const pairs = observed.flatMap((time, j) =>
    expected.flatMap(({ start }, i) => {
      const distance = Math.abs(time - start);
      return distance <= 0.15 ? [{ i, j, distance }] : [];
    }),
  );
  const matches = new Map();
  const used = new Set();
  for (const { i, j } of pairs.sort((a, b) => a.distance - b.distance)) {
    if (matches.has(i) || used.has(j)) continue;
    matches.set(i, observed[j]);
    used.add(j);
  }
  return { matches, additional: observed.filter((_, j) => !used.has(j)) };
}

function measurePitch(detector, samples, rate, tone, detected) {
  const offset = Math.max(tone.start, detected) + WINDOW_OFFSET;
  const readings = [];
  for (const advance of [0, 0.014, 0.028]) {
    const at = Math.ceil((offset + advance) * rate);
    if ((at + PITCH_SIZE) / rate > tone.end + 0.002) continue;
    const [hz, clarity] = detector.findPitch(samples.subarray(at, at + PITCH_SIZE), rate);
    if (hz > 0 && clarity >= 0.78) readings.push({ hz, clarity });
  }
  if (!readings.length) return null;
  readings.sort((a, b) => a.hz - b.hz);
  const { hz, clarity } = readings[Math.floor(readings.length / 2)];
  const spread = 1200 * Math.log2(readings.at(-1).hz / readings[0].hz);
  if (spread > 35) return null;
  return {
    hz: n(hz),
    clarity: n(clarity),
    cents: n(100 * (69 + 12 * Math.log2(hz / 440) - tone.midi)),
  };
}

function measurePauses(samples, rate, pauses, issues) {
  return pauses.map(({ start, end, kind }) => {
    let peak = 0;
    let above = 0;
    const last = Math.min(samples.length, Math.ceil(end * rate));
    for (let index = Math.ceil(start * rate); index < last; index++) {
      const value = Math.abs(samples[index]);
      peak = Math.max(peak, value);
      if (value > PAUSE_LIMIT) above++;
    }
    const measurement = {
      kind,
      start: n(start),
      end: n(end),
      peakDbfs: db(peak),
      aboveLimitMs: n((above * 1000) / rate),
    };
    if (above) issues.push({ ...measurement, pause: kind, kind: 'nachklang' });
    return measurement;
  });
}

function measureSilence(levels, tones, issues) {
  let silentSince;
  for (let i = 0; i <= levels.length; i++) {
    const time = i * BLOCK;
    if (levels[i] < SILENCE_LIMIT && tones.some((tone) => time >= tone.start && time < tone.end)) {
      silentSince ??= time;
    } else if (silentSince !== undefined) {
      if (time - silentSince > 0.5)
        issues.push({
          kind: 'stille',
          start: n(silentSince),
          durationSeconds: n(time - silentSince),
        });
      silentSince = undefined;
    }
  }
}

function measureTempo(groups, matches, pulses, issues) {
  return pulses.map(({ start, end, bpm }) => {
    const period = 60 / bpm;
    const grid = groups.flatMap((group, i) => {
      const beat = (group.start - start) / period;
      const measured = matches.get(i);
      return measured !== undefined &&
        group.start < end - 0.00001 &&
        beat >= -0.00001 &&
        Math.abs(beat - Math.round(beat)) < 0.00001
        ? [{ beat: Math.round(beat), measured }]
        : [];
    });
    const spans = grid.slice(1).map(({ beat, measured }, index) => {
      const previous = grid[index];
      const beats = beat - previous.beat;
      const seconds = measured - previous.measured;
      const deviationMs = n((seconds - beats * period) * 1000);
      if (Math.abs(deviationMs) > ONSET_TOLERANCE * 1000)
        issues.push({
          kind: 'tempo',
          start: n(previous.measured),
          expectedBpm: bpm,
          measuredBpm: n((beats * 60) / seconds),
          deviationMs,
        });
      return { beats, measuredBpm: n((beats * 60) / seconds), deviationMs };
    });
    return {
      start: n(start),
      end: n(end),
      expectedBpm: bpm,
      spans,
      ...(spans.length
        ? {}
        : { reason: 'Weniger als zwei erkennbare Grundschläge auf dem Raster' }),
    };
  });
}

/** Analyze decoded 16-bit samples. No expected signal or per-file calibration is used. */
export function analyzeSound(samples, expected, rate = SAMPLE_RATE) {
  const { levels, peak, clipped, rms } = readLevels(samples, rate);
  const groups = onsetGroups(expected.tones);
  const observed = detectOnsets(levels);
  const { matches, additional } = matchOnsets(groups, observed);
  const issues = additional.map((start) => ({ kind: 'einsatz-zusaetzlich', start: n(start) }));
  if (clipped) issues.push({ kind: 'clipping', peakDbfs: db(peak), samples: clipped });
  const detector = PitchDetector.forFloat32Array(PITCH_SIZE);
  detector.minVolumeDecibels = -55;
  const onsets = groups.map(({ start, tones }, i) => {
    const actual = matches.get(i);
    const deviationMs = actual === undefined ? null : n((actual - start) * 1000);
    if (deviationMs === null)
      issues.push({
        kind: 'einsatz-fehlt',
        expectedSeconds: n(start),
        midi: tones.map((tone) => tone.midi),
      });
    else if (Math.abs(deviationMs) > ONSET_TOLERANCE * 1000)
      issues.push({
        kind: 'einsatz-verschoben',
        expectedSeconds: n(start),
        measuredSeconds: n(actual),
        deviationMs,
      });
    const first = tones[0];
    const overlaps = expected.tones.some(
      (tone) =>
        tone !== first &&
        tone.start < start + WINDOW_OFFSET + PITCH_SIZE / rate &&
        tone.end > start + WINDOW_OFFSET,
    );
    let pitch;
    if (tones.length > 1 || overlaps) pitch = { reason: 'mehrstimmig, nicht einzeln geprüft' };
    else if (actual === undefined) pitch = { reason: 'Einsatz fehlt' };
    else {
      const measured = measurePitch(detector, samples, rate, first, actual);
      pitch = measured
        ? { expectedMidi: first.midi, ...measured }
        : { expectedMidi: first.midi, reason: 'Kein stabiles Pitchy-Fenster nach dem Einsatz' };
      if (measured && Math.abs(measured.cents) > PITCH_TOLERANCE)
        issues.push({ kind: 'tonhoehe', start: n(start), ...pitch });
    }
    return {
      expectedSeconds: n(start),
      measuredSeconds: actual === undefined ? null : n(actual),
      deviationMs,
      expectedMidi: tones.map((tone) => tone.midi),
      pitch,
    };
  });
  const pauses = measurePauses(samples, rate, expected.pauses, issues);
  measureSilence(levels, expected.tones, issues);
  const tempo = measureTempo(groups, matches, expected.pulses, issues);
  const checkedPitch = onsets.filter(({ pitch }) => 'cents' in pitch).length;
  return {
    result: issues.length ? 'befund' : checkedPitch ? 'ok' : 'nicht prüfbar',
    reason: issues.length
      ? `${issues.length} Messbefund(e)`
      : checkedPitch
        ? 'Messbare Einsätze, Tonhöhen, Pausen und Pegel innerhalb der Grenzen'
        : 'Keine einzeln messbare Tonhöhe verfügbar',
    durationSeconds: samples.length / rate,
    levels: { peakDbfs: db(peak), rmsDbfs: db(rms), clippedSamples: clipped },
    onsets,
    pauses,
    tempo,
    issues,
  };
}
