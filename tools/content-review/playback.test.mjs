import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createAudioEngine, createSampler } from '../../packages/audio/src/index.ts';
import {
  FakeBuffer,
  FakeContext,
  FakeTimers,
} from '../../packages/audio/src/testing/fake-context.ts';
import {
  createRng,
  generateExercise,
  isChordItem,
  isRhythmItem,
  isScaleItem,
  isVoiceItem,
} from '../../packages/exercises/src/index.ts';
import { needsKeys, parseScore } from '../../packages/notation/src/index.ts';
import { playExercise } from '../../apps/mobile/src/exercises/exercise-playback.ts';
import { playCadence } from '../../apps/mobile/src/exercises/play-cadence.ts';
import { playChordExercise } from '../../apps/mobile/src/exercises/play-chord.ts';
import { playExample, playTaskScore } from '../../apps/mobile/src/exercises/play-example.ts';
import { playListening } from '../../apps/mobile/src/exercises/play-listening.ts';
import { playRhythm } from '../../apps/mobile/src/exercises/play-rhythm.ts';
import { playScale } from '../../apps/mobile/src/exercises/play-scale.ts';
import { catalogue } from '../../packages/content/src/authoring.ts';

// Dispatch as intended since ADR 0096: scores of lesson texts are performed, scores of tasks stay
// neutral, single pitches decide between keyboard and chosen instrument. Real engine and playback
// functions share a controlled clock, with sampler starts and stops recorded.
const keys = (...pitches) => needsKeys(pitches.map((pitch) => ({ pitch, durationSeconds: 0.8 })));

function expected(engine, item, bpm, rhythmBpm) {
  if ('staves' in item) return playExample(engine, item, bpm);
  if (item.type === 'LISTENING_CHOICE') return playListening(engine, item);
  if (item.type === 'CADENCE_IDENTIFY') return playCadence(engine, item, bpm);
  if (isRhythmItem(item))
    return playRhythm(engine, { ...item, bpm: rhythmBpm ?? item.bpm }, 'demo');
  if (isChordItem(item)) return playChordExercise(engine, item);
  if (isScaleItem(item)) return playScale(engine, item);
  if (isVoiceItem(item)) return playTaskScore(engine, item.score, bpm);
  if ('pitch' in item)
    return engine.playPitch(item.pitch, { duration: 0.8, keys: keys(item.pitch) });
  if ('from' in item)
    return engine.playInterval(
      item.from,
      item.to,
      item.playback === 'harmonic' ? 'harmonic' : 'melodic',
      { duration: 0.8, keys: keys(item.from, item.to) },
    );
  return playTaskScore(engine, item.score, bpm);
}

function trace(play, item) {
  const context = new FakeContext();
  context.currentTime = 3.25;
  const sample = new FakeBuffer(new Float32Array(48000 * 4).fill(0.1));
  const engine = createAudioEngine(context, {
    instrument: createSampler([{ midi: 60, cents: 2.1, buffer: sample }]),
    timers: new FakeTimers(),
  });
  const unrelated = engine.playPitch({ letter: 'C', alter: 0, octave: 3 }, { duration: 4 });
  const playback = play(engine, item, 84, 100);
  context.currentTime += 0.48;
  playback.stop();
  playback.stop();
  const sources = context.sources.map(({ startTime, startOffset, stopTimes, playbackRate }) => ({
    startTime,
    startOffset,
    stopTimes,
    rate: playbackRate.events,
  }));
  assert.equal(sources[0].stopTimes.length, 1, 'fremde Stimme');
  unrelated.stop();
  return {
    start: playback.startTime,
    end: playback.endTime,
    sources,
    gain: context.gains.map(({ gain }) => ({ value: gain.value, events: gain.events })),
  };
}

test('App-Ablauf bindet Stimmen, Zeiten, Pegel und Stopps je Quelle', () => {
  const specs = catalogue.exerciseSets.flatMap((set) => set.exercises.map(({ spec }) => spec));
  const items = [
    'LISTENING_CHOICE',
    'CADENCE_IDENTIFY',
    'RHYTHM_TAP',
    'SCALE_BUILD',
    'NOTE_NAME',
    'INTERVAL_IDENTIFY_AURAL',
    'CHORD_IDENTIFY',
  ].map((type) => {
    const spec = specs.find(
      (spec) =>
        spec.type === type && (type !== 'CHORD_IDENTIFY' || spec.params.presentation === 'aural'),
    );
    assert.ok(spec, type);
    return generateExercise(spec, createRng(7));
  });
  for (const item of [parseScore('treble 4/4 | C4/4 D4/4 r/4 F4/4'), ...items])
    assert.deepEqual(trace(playExercise, item), trace(expected, item));
  const score = parseScore('treble 4/4 | C4/4 D4/4 r/4 F4/4');
  assert.deepEqual(
    trace((engine, item, bpm) => playExercise(engine, item, bpm, undefined, true), score),
    trace((engine, item, bpm) => playTaskScore(engine, item, bpm), score),
  );
});
