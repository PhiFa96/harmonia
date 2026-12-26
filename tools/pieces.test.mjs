// Musikstücke zum Mitlesen (ADR 0097): Noten, Stimmen und jede Aussage der Hörtexte am Notentext prüfen.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pieces } from '../packages/content/src/pieces-draft.ts';
import { pieces as published } from '../packages/content/src/pieces-published.ts';
import { pieceMessages } from '../packages/i18n/src/pieces-draft.ts';
import { pieceMessages as publishedMessages } from '../packages/i18n/src/pieces-published.ts';
import {
  followPlan,
  formatScore,
  needsKeys,
  parseScore,
  scoreTimeline,
  singleVoice,
  validateScore,
} from '../packages/notation/src/index.ts';
import { formatPitch, midi } from '../packages/theory/src/index.ts';

const piece = (id) => pieces.find((entry) => entry.id === id);
const tones = (score) => scoreTimeline(score, { bpm: 60 }).tones;
/** Töne der Takte from bis to (einschließlich, Auftakt = 0). */
const section = (id, from, to) => {
  const score = parseScore(piece(id).score);
  const { measureSeconds } = followPlan(score, 60);
  return tones(score).filter(
    ({ onsetSeconds: at }) =>
      at >= measureSeconds[from] - 1e-6 && at < measureSeconds[to + 1] - 1e-6,
  );
};
const names = (...range) => section(...range).map((tone) => formatPitch(tone.pitch));
const heights = (...range) => section(...range).map((tone) => midi(tone.pitch));
const stepwise = (line) => line.slice(1).every((height, i) => Math.abs(height - line[i]) <= 2);

test('only released pieces are public, and all have texts for every listening spot', () => {
  assert.deepEqual(
    published,
    pieces.filter((entry) => entry.status === 'freigegeben'),
  );
  for (const messages of Object.values(publishedMessages))
    for (const id of Object.keys(messages.pieces))
      assert.ok(
        published.some((entry) => entry.id === id),
        `${id} ist nicht freigegeben`,
      );
  assert.equal(new Set(pieces.map(({ id }) => id)).size, pieces.length);
  for (const locale of ['de', 'en-US'])
    for (const { id, spots } of pieces)
      assert.deepEqual(
        Object.keys(pieceMessages[locale].pieces[id]).filter((key) => key.startsWith('spot')),
        spots.map((_, index) => `spot${index + 1}`),
      );
});

for (const entry of pieces)
  test(`${entry.id}: valid notation, voices, listening spots and expired copyright`, () => {
    const score = parseScore(entry.score);
    assert.deepEqual(validateScore(score), []);
    assert.deepEqual(parseScore(formatScore(score)), score);
    const { measureSeconds } = followPlan(score, entry.bpm);
    for (const { from, to } of entry.spots) {
      assert.ok(from <= to && to < measureSeconds.length - 1);
      assert.ok(section(entry.id, from, to).length > 2);
    }
    if (entry.parts.length)
      assert.equal(
        entry.parts.reduce(
          (sum, part) => sum + tones(singleVoice(score, part.staff, part.voice)).length,
          0,
        ),
        tones(score).length,
      );
    // Schutzdauer: 70 Jahre nach dem Tod der genannten Urheber
    for (const died of entry.authorsDied) assert.ok(died + 70 < 2026);
  });

test('ode: steps only, same opening with a new ending, early F sharp', () => {
  assert.ok(stepwise(heights('ode', 0, 3)));
  assert.deepEqual(names('ode', 0, 2), names('ode', 4, 6));
  assert.equal(names('ode', 3, 3).at(-1), 'E4');
  assert.equal(names('ode', 7, 7).at(-1), 'D4');
  const early = section('ode', 11, 11).at(-1);
  assert.equal(formatPitch(early.pitch), 'F#4');
  assert.deepEqual([early.onsetSeconds, early.durationSeconds], [47, 2]);
});

test('lindenbaum: E major notes, triplet, peak and octave descent', () => {
  assert.deepEqual([...new Set(names('lindenbaum', 0, 2))], ['B4', 'G#4', 'E4']);
  assert.deepEqual(names('lindenbaum', 3, 4).slice(2, 6), ['A4', 'G#4', 'F#4', 'E4']);
  const ending = names('lindenbaum', 15, 16);
  assert.deepEqual([ending[0], ending.at(-1)], ['E5', 'E4']);
  assert.equal(
    Math.max(...heights('lindenbaum', 0, 16)),
    midi(section('lindenbaum', 15, 15)[0].pitch),
  );
});

test('lascia: rests on beat three, G5 peak, stepwise ending on F', () => {
  const [staff] = parseScore(piece('lascia').score).staves;
  for (const measure of staff.measures.slice(0, 2))
    assert.equal(measure.voices[0].events[2].kind, 'rest');
  assert.equal(names('lascia', 4, 4).at(-1), 'G5');
  assert.equal(Math.max(...heights('lascia', 0, 7)), heights('lascia', 4, 4).at(-1));
  assert.ok(stepwise(heights('lascia', 6, 7)));
  assert.equal(names('lascia', 7, 7).at(-1), 'F4');
});

test('sonata: right-hand triad, low-high-middle-high left hand, F major under the peak', () => {
  const score = parseScore(piece('sonata').score);
  const [right, left] = [0, 1].map((staff) => tones(singleVoice(score, staff, 0)));
  assert.deepEqual(
    right.slice(0, 3).map((tone) => formatPitch(tone.pitch)),
    ['C5', 'E5', 'G5'],
  );
  const pitches = left.map((tone) => midi(tone.pitch));
  for (let i = 0; i < pitches.length; i += 4) {
    const [low, high, middle, again] = pitches.slice(i, i + 4);
    assert.ok(low < middle && middle < high && again === high);
  }
  assert.deepEqual(
    left.slice(16, 20).map((tone) => formatPitch(tone.pitch)),
    ['C4', 'A4', 'F4', 'A4'],
  );
});

test('chorale: C sharp in the tenor resolves to a D minor triad', () => {
  const score = parseScore(piece('chorale').score);
  const tenor = tones(singleVoice(score, 1, 0));
  assert.deepEqual(
    tenor.slice(-2).map((tone) => formatPitch(tone.pitch)),
    ['C#4', 'A3'],
  );
  assert.deepEqual(names('chorale', 4, 4).sort(), ['A3', 'D3', 'D5', 'F4']);
  assert.equal(needsKeys(scoreTimeline(score, { bpm: 66 }).tones), false);
});
