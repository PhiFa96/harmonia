// M5 N-B4: Notenbilder der überarbeiteten Stufe-4-Karten (Befunde A3, B3, B5, B10, B11, B12).
// Liegt unter tools/, weil @harmonia/content die Notation nicht importieren darf.
// Die musikalischen Aussagen werden mit eigenen Tabellen nachgerechnet, nicht mit der Engine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogue } from '../packages/content/src/authoring.ts';
import { parseScore } from '../packages/notation/src/index.ts';
import { durationValue, fractionToNumber } from '../packages/theory/src/index.ts';

const examples = (id) => {
  const card = catalogue.knowledgeCards.find((entry) => entry.id === id);
  assert.ok(card, `Karte fehlt: ${id}`);
  return card.examples;
};
const example = (id) => {
  const list = examples(id);
  assert.equal(list.length, 1, id);
  return list[0];
};
const score = (id) => parseScore(example(id).score);
const events = (s, staff = 0, voice = 0) =>
  (s.staves[staff]?.measures ?? []).flatMap((m) => m.voices[voice]?.events ?? []);
const sounding = (s, staff = 0, voice = 0) =>
  events(s, staff, voice).filter((e) => e.kind !== 'rest');
const labels = (s, field, staff = 0) =>
  events(s, staff).flatMap((e) =>
    e.kind !== 'rest' && e.harmony?.[field] ? [e.harmony[field]] : [],
  );
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const name = (p) => `${p.letter}${p.alter === 1 ? '#' : p.alter === -1 ? 'b' : ''}`;
const full = (p) => `${name(p)}${p.octave}`;
const midi = (p) => 12 * (p.octave + 1) + STEP[p.letter] + p.alter;
const diatonic = (p) => 7 * p.octave + LETTERS.indexOf(p.letter);
/** Intervallnummer (1 = Prime) von unten nach oben. */
const number = (low, high) => diatonic(high) - diatonic(low) + 1;
const pitches = (e) => (e.kind === 'chord' ? e.notes.map((n) => n.pitch) : [e.pitch]);
const quarters = (e) => 4 * fractionToNumber(durationValue(e.duration));
/** Einsatzzeiten in Vierteln ab Stückbeginn, mit Haltebogen-Ende. */
const timeline = (s, staff = 0) => {
  const out = [];
  let t = 0;
  for (const m of s.staves[staff].measures)
    for (const e of m.voices[0].events) {
      if (e.kind !== 'rest') out.push({ e, start: t, end: t + quarters(e) });
      t += quarters(e);
    }
  return out;
};

test('Zwei Stimmen in einem Notensystem: Hälse nach Stimme, verschiedene Rhythmen', () => {
  const s = score('notation.l4.multivoice.card-voices');
  assert.equal(s.staves.length, 1);
  const upper = sounding(s, 0, 0);
  const lower = sounding(s, 0, 1);
  assert.deepEqual(
    upper.map((e) => full(e.pitch)),
    ['E5', 'D5'],
  );
  assert.deepEqual(
    lower.map((e) => full(e.pitch)),
    ['G4', 'A4', 'B4', 'G4'],
  );
  assert.notDeepEqual(upper.map(quarters), lower.map(quarters));
  assert.ok(
    Math.min(...upper.map((e) => midi(e.pitch))) > Math.max(...lower.map((e) => midi(e.pitch))),
  );
});

for (const id of [
  'notation.l4.multivoice.card-systems',
  'satz.l4.figured-bass.card-six',
  'satz.l4.figured-bass.card-realisation',
  'acoustics.l4.tuning.card-harmonics',
  'satz.l4.voice-leading.card-range',
  'jazzpop.l4.voicings.card-twofiveone',
  'jazzpop.l4.voicings.card-leadsheet',
  'history.l4.survey.card-context',
])
  test(`${id}: Akkolade aus Violin- und Bassschlüssel als getrennte Systeme`, () => {
    assert.equal(example(id).staffPresentation, 'parts');
    const s = score(id);
    assert.deepEqual(
      s.staves.map((staff) => staff.clef),
      ['treble', 'bass'],
    );
    assert.equal(s.staves[0].measures.length, s.staves[1].measures.length);
  });

test('Synkope über die dritte Zählzeit und über den Taktstrich', () => {
  const s = score('rhythm.l4.complex.card-syncopation');
  const notes = timeline(s);
  const tied = notes.filter(({ e }) => e.tie === true);
  assert.equal(tied.length, 2);
  // E beginnt auf „2 und“ (1,5 Viertel), G auf „4 und“ (3,5); beide halten über einen Schwerpunkt.
  assert.deepEqual(
    tied.map(({ e, start }) => [name(e.pitch), start]),
    [
      ['E', 1.5],
      ['G', 3.5],
    ],
  );
  const next = (n) => notes[notes.indexOf(n) + 1];
  assert.equal(next(tied[0]).start, 2, 'Bindung reicht in Zählzeit 3');
  assert.equal(next(tied[1]).start, 4, 'Bindung reicht über den Taktstrich');
});

test('Bezifferter Bass: Ziffern passen zu den Intervallen über dem Bass', () => {
  const bass = score('satz.l4.figured-bass.card-bass');
  assert.deepEqual(labels(bass, 'functionSymbol'), ['6']);
  // 6 über E meint G (Terz) und C (Sexte): eigene Zählung der Stammtöne.
  const e3 = sounding(bass)[1].pitch;
  assert.equal(full(e3), 'E3');
  assert.equal(number(e3, { letter: 'G', alter: 0, octave: 3 }), 3);
  assert.equal(number(e3, { letter: 'C', alter: 0, octave: 4 }), 6);

  const six = score('satz.l4.figured-bass.card-six');
  const base = sounding(six, 1)[0];
  assert.equal(full(base.pitch), 'E3');
  assert.deepEqual(labels(six, 'functionSymbol', 1), ['6']);
  assert.deepEqual(
    pitches(sounding(six, 0)[0])
      .map((p) => number(base.pitch, p) % 7)
      .sort(),
    [3, 6],
  );

  const sixFour = score('satz.l4.figured-bass.card-sixfour');
  assert.deepEqual(labels(sixFour, 'functionSymbol'), ['6/4', '5/3']);
  const figures = sounding(sixFour).map((e) => {
    const [low, ...upper] = pitches(e);
    assert.equal(full(low), 'G2');
    return upper.map((p) => number(low, p));
  });
  assert.deepEqual(figures, [
    [4, 6],
    [3, 5],
  ]);
});

test('Aussetzung: keine Quint- oder Oktavparallelen, Gegenbewegung zum Bass', () => {
  const s = score('satz.l4.figured-bass.card-realisation');
  const chords = [0, 1].map((i) => [sounding(s, 1)[i].pitch, ...pitches(sounding(s, 0)[i])]);
  assert.deepEqual(
    chords.map((c) => c.map(full)),
    [
      ['C3', 'E4', 'G4', 'C5'],
      ['E3', 'C4', 'G4', 'C5'],
    ],
  );
  const perfect = (a, b) => [0, 7].includes((((midi(b) - midi(a)) % 12) + 12) % 12);
  for (let i = 0; i < 4; i += 1)
    for (let j = i + 1; j < 4; j += 1) {
      const [a1, b1] = [chords[0][i], chords[0][j]];
      const [a2, b2] = [chords[1][i], chords[1][j]];
      const moved = midi(a1) !== midi(a2) || midi(b1) !== midi(b2);
      const sameInterval = (midi(b1) - midi(a1)) % 12 === (midi(b2) - midi(a2)) % 12;
      assert.ok(
        !(moved && perfect(a1, b1) && sameInterval),
        `Parallele zwischen Stimme ${i} und ${j}`,
      );
    }
  assert.ok(midi(chords[1][0]) > midi(chords[0][0]) && midi(chords[1][1]) < midi(chords[0][1]));
});

test('Obertonreihe: die ersten fünf Teiltöne über C2, nächste gleichstufige Höhen', () => {
  const s = score('acoustics.l4.tuning.card-harmonics');
  const order = [...timeline(s, 1), ...timeline(s, 0)].sort((a, b) => a.start - b.start);
  const notes = order.map(({ e }) => e.pitch);
  assert.deepEqual(notes.map(full), ['C2', 'C3', 'G3', 'C4', 'E4']);
  const root = midi(notes[0]);
  notes.forEach((p, i) => assert.equal(midi(p) - root, Math.round(12 * Math.log2(i + 1))));
});

test('Cent-Angaben der Stimmungskarten stimmen', () => {
  assert.equal(Math.round(1200 * Math.log2(3 / 2)), 702);
  assert.equal(Math.round(1200 * Math.log2(5 / 4)), 386);
  assert.equal(Number(Math.pow(2, 1 / 12).toFixed(4)), 1.0595);
  const equal = sounding(score('acoustics.l4.tuning.card-equal')).map((e) => e.pitch);
  assert.deepEqual(equal.map(full), ['C4', 'C#4', 'D4', 'D#4', 'E4']);
  equal.slice(1).forEach((p, i) => assert.equal(midi(p) - midi(equal[i]), 1));
  assert.equal(100 * (midi(equal.at(-1)) - midi(equal[0])), 400);
  const fifth = pitches(sounding(score('acoustics.l4.tuning.card-purefifth'))[1]);
  assert.equal(midi(fifth[1]) - midi(fifth[0]), 7);
});

test('Stimmabstand: erst höchstens eine Oktave, dann mehr zwischen Alt und Tenor', () => {
  const s = score('satz.l4.voice-leading.card-range');
  const satb = [0, 1].map((i) => [
    ...pitches(sounding(s, 1)[i]).map(midi),
    ...pitches(sounding(s, 0)[i]).map(midi),
  ]);
  const [ok, wide] = satb; // jeweils B, T, A, S
  assert.ok(ok[3] - ok[2] <= 12 && ok[2] - ok[1] <= 12);
  assert.ok(wide[2] - wide[1] > 12);
  assert.ok(wide[3] - wide[2] <= 12);
});

test('Violine: G3 ist die leere G-Saite', () => {
  const notes = sounding(score('instruments.l4.orchestration.card-range')).map((e) => e.pitch);
  assert.deepEqual(notes.map(full), ['A3', 'G3']);
  // Standardstimmung G3–D4–A4–E5 in reinen Quinten (eigene Tabelle).
  const strings = [55, 62, 69, 76];
  assert.equal(midi(notes[1]), strings[0]);
  strings.slice(1).forEach((m, i) => assert.equal(m - strings[i], 7));
});

test('Transponierende Instrumente: Horn in F und Altsaxophon in Es', () => {
  const [horn, sax] = examples('instruments.l4.orchestration.card-transposing').map((e) =>
    parseScore(e.score),
  );
  const check = (s, semitones, interval) => {
    assert.deepEqual(
      s.staves.map((st) => st.clef),
      ['treble', 'treble'],
    );
    const written = sounding(s, 0).map((e) => e.pitch);
    const heard = sounding(s, 1).map((e) => e.pitch);
    written.forEach((w, i) => {
      assert.equal(midi(w) - midi(heard[i]), semitones);
      assert.equal(number(heard[i], w), interval);
    });
  };
  check(horn, 7, 5);
  check(sax, 9, 6);
});

test('Reprise: Seitensatzmotiv eine Quinte tiefer in der Haupttonart', () => {
  const notes = sounding(score('forms.l4.sonata.card-recapitulation')).map((e) => e.pitch);
  const exposition = notes.slice(0, 5);
  const reprise = notes.slice(5);
  assert.deepEqual(exposition.map(name), ['D', 'B', 'A', 'F#', 'G']);
  assert.deepEqual(reprise.map(name), ['G', 'E', 'D', 'B', 'C']);
  exposition.forEach((p, i) => assert.equal(midi(p) - midi(reprise[i]), 7));
  // Leitton jeweils einen Halbton unter dem Schlusston.
  assert.equal(midi(exposition[4]) - midi(exposition[3]), 1);
  assert.equal(midi(reprise[4]) - midi(reprise[3]), 1);
});

const quality = (chord) => {
  const [root, ...rest] = chord.map(midi);
  return rest.map((m) => (((m - root) % 12) + 12) % 12);
};

test('Zwischendominante V⁷/V in C-Dur', () => {
  const s = score('harmony.l4.applied.card-secondary');
  assert.deepEqual(labels(s, 'functionSymbol'), ['V⁷/V', 'V', 'I']);
  const [d7, g, c] = sounding(s).map(pitches);
  assert.deepEqual(quality(d7), [4, 7, 10]);
  assert.equal((((midi(d7[0]) - midi(g[0])) % 12) + 12) % 12, 7, 'D liegt eine Quinte über G');
  assert.equal((((midi(g[0]) - midi(c[0])) % 12) + 12) % 12, 7, 'G liegt eine Quinte über C');
  assert.ok(g.some((p) => name(p) === 'G') && d7.some((p) => name(p) === 'F#'));
});

test('Gemeinsamer Akkord I=V: C-Dur gehört zu C- und F-Dur, C⁷ nur zu F-Dur', () => {
  const s = score('harmony.l4.applied.card-pivot');
  assert.deepEqual(labels(s, 'functionSymbol'), ['IV', 'V', 'I=V', 'V⁷', 'I']);
  const C = new Set(['C', 'D', 'E', 'F', 'G', 'A', 'B']);
  const F = new Set(['F', 'G', 'A', 'Bb', 'C', 'D', 'E']);
  const chords = sounding(s).map((e) => pitches(e).map(name));
  assert.ok(chords[2].every((n) => C.has(n) && F.has(n)));
  assert.ok(chords[3].every((n) => F.has(n)) && chords[3].some((n) => !C.has(n)));
  assert.deepEqual(quality(sounding(s).map(pitches)[3]), [4, 7, 10]);
  assert.equal(chords[4][0], 'F');
});

test('Bestätigung: vollständige Kadenz IV–V⁷–I in G-Dur', () => {
  const s = score('harmony.l4.applied.card-confirmation');
  assert.deepEqual(labels(s, 'functionSymbol'), ['IV', 'V⁷', 'I']);
  const G = ['G', 'A', 'B', 'C', 'D', 'E', 'F#'];
  const roots = sounding(s).map((e) => name(pitches(e)[0]));
  assert.deepEqual(
    roots.map((r) => G.indexOf(r) + 1),
    [4, 5, 1],
  );
});

test('Kadenz im Kontext: G–C als V–I und als I–IV', () => {
  const s = score('harmony.l4.applied.card-cadence');
  assert.deepEqual(labels(s, 'functionSymbol'), ['V=I', 'I=IV']);
  const C = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const G = ['G', 'A', 'B', 'C', 'D', 'E', 'F#'];
  const roots = sounding(s).map((e) => name(pitches(e)[0]));
  assert.deepEqual(
    roots.map((r) => C.indexOf(r) + 1),
    [5, 1],
  );
  assert.deepEqual(
    roots.map((r) => G.indexOf(r) + 1),
    [1, 4],
  );
});

test('II–V–I in F-Dur: Terz und Septime über dem Grundton im Bass', () => {
  const s = score('jazzpop.l4.voicings.card-twofiveone');
  assert.deepEqual(labels(s, 'chordSymbol'), ['Gm7', 'C7', 'Fmaj7']);
  const bass = sounding(s, 1).map((e) => e.pitch);
  const upper = sounding(s, 0).map(pitches);
  const pcs = upper.map((chord, i) =>
    chord.map((p) => (((midi(p) - midi(bass[i])) % 12) + 12) % 12).sort((a, b) => a - b),
  );
  // Gm7: kleine Terz 3, kleine Septime 10; C7: 4 und 10; Fmaj7: 4 und 11.
  assert.deepEqual(pcs, [
    [3, 10],
    [4, 10],
    [4, 11],
  ]);
  // Septime abwärts zur Terz, Terz bleibt als Septime.
  assert.deepEqual(
    upper.map((c) => c.map(full)),
    [
      ['F4', 'Bb4'],
      ['E4', 'Bb4'],
      ['E4', 'A4'],
    ],
  );
});

test('Lead Sheet: Melodietöne gehören zu ihren Akkordsymbolen', () => {
  const s = score('jazzpop.l4.voicings.card-leadsheet');
  const TONES = {
    C: ['C', 'E', 'G'],
    Am: ['A', 'C', 'E'],
    Dm7: ['D', 'F', 'A', 'C'],
    G7: ['G', 'B', 'D', 'F'],
  };
  const melody = sounding(s, 0);
  assert.deepEqual(
    melody.map((e) => e.harmony.chordSymbol),
    ['C', 'Am', 'Dm7', 'G7'],
  );
  melody.forEach((e, i) => {
    const symbol = e.harmony.chordSymbol;
    assert.ok(TONES[symbol].includes(name(e.pitch)), `${name(e.pitch)} in ${symbol}`);
    for (const p of pitches(sounding(s, 1)[i])) assert.ok(TONES[symbol].includes(name(p)));
  });
});

test('Motivische Arbeit: Umkehrung der Richtung und doppelte Notenwerte', () => {
  const s = score('analysis.l4.score.card-motivic');
  const [m1, m2, m3, m4] = s.staves[0].measures.map((m) => m.voices[0].events);
  const steps = (list) => list.slice(1).map((e, i) => diatonic(e.pitch) - diatonic(list[i].pitch));
  assert.deepEqual(
    steps(m2),
    steps(m1).map((x) => -x),
  );
  const augmented = [...m3, ...m4];
  assert.deepEqual(
    augmented.map((e) => name(e.pitch)),
    m1.map((e) => name(e.pitch)),
  );
  assert.deepEqual(
    augmented.map(quarters),
    m1.map((e) => 2 * quarters(e)),
  );
});

test('Analyse belegen: G⁷ nach C-Dur', () => {
  const s = score('analysis.l4.score.card-evidence');
  assert.deepEqual(labels(s, 'functionSymbol'), ['V⁷', 'I']);
  assert.deepEqual(quality(pitches(sounding(s)[0])), [4, 7, 10]);
});

test('Alberti-Bass: tief–hoch–mittel–hoch je Akkord', () => {
  const bass = sounding(score('history.l4.survey.card-context'), 1).map((e) => midi(e.pitch));
  for (const group of [bass.slice(0, 4), bass.slice(4, 8)]) {
    const [low, high, middle, high2] = group;
    assert.ok(low < middle && middle < high && high === high2);
  }
});

test('Edition: zwei Fassungen unterscheiden sich nur im zweiten Ton', () => {
  const [a, b] = score('history.l4.survey.card-edition').staves[0].measures.map((m) =>
    m.voices[0].events.map((e) => name(e.pitch)),
  );
  assert.deepEqual(a, ['C', 'E', 'G', 'C']);
  assert.deepEqual(b, ['C', 'Eb', 'G', 'C']);
});

test('Diktat: C, C, A und E auf den Zählzeiten 1 und 3', () => {
  const notes = timeline(score('aural.l4.preparation.card-dictation'));
  const strong = notes.filter(({ start }) => start % 4 === 0 || start % 4 === 2);
  assert.deepEqual(
    strong.map(({ e }) => name(e.pitch)),
    ['C', 'C', 'A', 'E'],
  );
});
