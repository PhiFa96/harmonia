// M5 N-BG3: Notenbilder der überarbeiteten Stufe-3-Karten (Befunde G-07b/d).
// Liegt unter tools/, weil @harmonia/content die Notation nicht importieren darf.
import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogue } from '../packages/content/src/authoring.ts';
import { parseScore } from '../packages/notation/src/index.ts';
import { durationValue, fractionToNumber } from '../packages/theory/src/index.ts';

const example = (id) => {
  const card = catalogue.knowledgeCards.find((entry) => entry.id === id);
  assert.ok(card, `Karte fehlt: ${id}`);
  assert.equal(card.examples.length, 1, id);
  return card.examples[0];
};
const score = (id) => parseScore(example(id).score);
const events = (s, staff) =>
  (s.staves[staff]?.measures ?? []).flatMap((m) => m.voices.flatMap((v) => v.events));
const labels = (s, field) =>
  events(s, 0).flatMap((e) => (e.kind !== 'rest' && e.harmony?.[field] ? [e.harmony[field]] : []));
const name = (p) => `${p.letter}${p.alter === 1 ? '#' : p.alter === -1 ? 'b' : ''}`;
/** Zählzeiten (1-basiert, Viertel) der klingenden Ereignisse je Takt. */
const soundingBeats = (s, staff) =>
  s.staves[staff].measures.map((m) => {
    const beats = [];
    let position = 0;
    for (const e of m.voices[0].events) {
      if (e.kind !== 'rest') beats.push(position + 1);
      position += 4 * fractionToNumber(durationValue(e.duration));
    }
    return beats;
  });

for (const id of [
  'jazzpop.l3.harmony.card-backbeat',
  'instruments.l3.families.card-strings',
  'instruments.l3.families.card-woodwinds',
  'instruments.l3.scores.card-scoreorder',
])
  test(`${id}: zwei getrennte Systeme in Violin- und Bassschlüssel`, () => {
    const s = score(id);
    assert.equal(example(id).staffPresentation, 'parts');
    assert.deepEqual(
      s.staves.map((staff) => staff.clef),
      ['treble', 'bass'],
    );
    for (const staff of [0, 1]) assert.ok(events(s, staff).some((e) => e.kind !== 'rest'));
  });

test('Backbeat: Akkord auf 2 und 4, Bass auf 1 und 3', () => {
  const s = score('jazzpop.l3.harmony.card-backbeat');
  for (const beats of soundingBeats(s, 0)) assert.deepEqual(beats, [2, 4]);
  for (const beats of soundingBeats(s, 1)) assert.deepEqual(beats, [1, 3]);
  for (const e of events(s, 0)) if (e.kind !== 'rest') assert.equal(e.kind, 'chord');
});

test('Pauken: C3 und G2, eine Quarte tiefer, im Bassschlüssel', () => {
  const s = score('instruments.l3.families.card-percussion');
  const notes = events(s, 0).filter((e) => e.kind === 'note');
  assert.deepEqual(
    notes.map((e) => `${name(e.pitch)}${e.pitch.octave}`),
    ['C3', 'G2'],
  );
  assert.equal(s.staves[0].clef, 'bass');
});

test('Familiengrenze: zweimal derselbe notierte Ton', () => {
  const notes = events(score('instruments.l3.families.card-boundaries'), 0).filter(
    (e) => e.kind === 'note',
  );
  assert.equal(notes.length, 2);
  assert.deepEqual(notes[0].pitch, notes[1].pitch);
});

test('Lead Sheet und II–V–I tragen Akkordsymbole', () => {
  assert.deepEqual(labels(score('jazzpop.l3.harmony.card-leadsheet'), 'chordSymbol'), ['G7', 'C']);
  assert.deepEqual(labels(score('jazzpop.l3.harmony.card-twofiveone'), 'chordSymbol'), [
    'Dm7',
    'G7',
    'Cmaj7',
  ]);
});

test('Gemeinsamer Akkord: C – a – D – G mit Stufen vor und nach dem Wechsel', () => {
  const s = score('harmony.l3.modulation.card-pivot');
  assert.deepEqual(labels(s, 'functionSymbol'), ['I', 'vi=ii', 'V', 'I']);
  const chords = events(s, 0).map((e) => e.notes.map((n) => name(n.pitch)));
  assert.deepEqual(chords, [
    ['C', 'E', 'G'],
    ['A', 'C', 'E'],
    ['D', 'F#', 'A'],
    ['G', 'B', 'D'],
  ]);
  // Eigene Tabelle der Tonvorräte, unabhängig von der Engine.
  const C = new Set(['C', 'D', 'E', 'F', 'G', 'A', 'B']);
  const G = new Set(['G', 'A', 'B', 'C', 'D', 'E', 'F#']);
  const [, pivot, dominant, tonic] = chords;
  assert.ok(
    pivot.every((n) => C.has(n) && G.has(n)),
    'a-Moll gehört zu C- und G-Dur',
  );
  assert.ok(dominant.every((n) => G.has(n)) && dominant.some((n) => !C.has(n)), 'D-Dur nur in G');
  assert.equal(tonic[0], 'G');
  // Stufen: a ist 6. Ton von C-Dur und 2. Ton von G-Dur, D ist 5. Ton von G-Dur.
  const C_SCALE = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const G_SCALE = ['G', 'A', 'B', 'C', 'D', 'E', 'F#'];
  assert.equal(C_SCALE.indexOf(pivot[0]) + 1, 6);
  assert.equal(G_SCALE.indexOf(pivot[0]) + 1, 2);
  assert.equal(G_SCALE.indexOf(dominant[0]) + 1, 5);
});
