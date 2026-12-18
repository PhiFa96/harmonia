// W3/W4: Prüfwerkzeuge für die Stufen 3–4.
import assert from 'node:assert/strict';
import test from 'node:test';
import { parseScore } from '../../packages/notation/src/index.ts';
import { authoredSpecs, sampleExercise } from './fingerprint.ts';
import { answerViews, buildPack, microphoneUnits } from './pack.mjs';
import { packOptions } from './pack-io.mjs';
import { paths, readJson, validate, contentMessages, root } from './repository.mjs';
import { taskCues } from './sound-cues.ts';
import {
  drawnPitches,
  identifyChordTones,
  oracle,
  satbProblems,
  simpleInterval,
} from './stage-three-four-oracle.mjs';

const catalogue = validate(readJson(paths.catalogue));
const p = (text) => {
  const [, letter, accidentals, octave] = /^([A-G])([b#]*)(\d)$/u.exec(text);
  return {
    letter,
    alter: (accidentals.startsWith('b') ? -1 : 1) * accidentals.length,
    octave: Number(octave),
  };
};
const levelOf = new Map(catalogue.levels.map(({ id, number }) => [id, number]));
const unitLevel = new Map(catalogue.units.map(({ id, levelId }) => [id, levelOf.get(levelId)]));
const excluded = microphoneUnits(catalogue);
const reviewedSets = catalogue.lessons
  .filter(({ unitId }) => [3, 4].includes(unitLevel.get(unitId)) && !excluded.has(unitId))
  .flatMap(({ exerciseSetIds }) => exerciseSetIds)
  .map((id) => catalogue.exerciseSets.find((set) => set.id === id));

test('Mappen nehmen Stufen 3 und 4 an und lassen Mikrofon-Einheiten aus (ADR 0089)', async () => {
  assert.equal(packOptions('review-pack', ['--level', '4']).level, 4);
  assert.throws(() => packOptions('review-pack', ['--level', '5']), /--level 1\|2\|3\|4/u);
  assert.deepEqual([...excluded], ['aural.l4.choir']);
  const { counts } = await buildPack({
    catalogue,
    messages: contentMessages,
    doubts: { entries: [] },
    root,
    level: 4,
    unitId: 'satz.l4.writing',
    font: '',
    seeds: [1],
  });
  assert.deepEqual(counts.excludedUnits, ['aural.l4.choir']);
  await assert.rejects(
    buildPack({
      catalogue,
      messages: contentMessages,
      doubts: { entries: [] },
      root,
      level: 4,
      unitId: 'aural.l4.choir',
      font: '',
      seeds: [1],
    }),
    /Keine Einheit/u,
  );
});

test('Satzaufgaben zeigen und spielen die Engine-Aussetzung nach der Lösung', () => {
  const set = catalogue.exerciseSets.find(({ id }) => id === 'satz.l4.writing.bass.exercises');
  const [{ spec }] = authoredSpecs(catalogue, set);
  const { item, answer } = sampleExercise(spec, 1).initial;
  const html = answerViews(item, answer);
  assert.match(html, /data-view="solution"/u);
  assert.match(html, /Engine-Aussetzung/u);
  assert.equal(answerViews(item), '');
  assert.deepEqual(
    taskCues(item).map(({ role }) => role),
    ['Beispielaussetzung nach Lösung'],
  );
});

test('Eigene Intervall- und Akkordtabellen stimmen mit bekannten Fällen überein', () => {
  assert.equal(simpleInterval(p('C4'), p('E4')), 'M3');
  assert.equal(simpleInterval(p('C4'), p('Fb4')), 'd4');
  assert.equal(simpleInterval(p('F#4'), p('A#4')), 'M3');
  assert.equal(simpleInterval(p('B4'), p('A5')), 'm7');
  const minorSeventh = identifyChordTones(['G4', 'Bb4', 'C5', 'Eb5'].map(p), null, []);
  assert.deepEqual(
    [minorSeventh.root.letter, minorSeventh.type, minorSeventh.inversion],
    ['C', 'minor7', 2],
  );
  const halfDiminished = identifyChordTones(['B3', 'D4', 'F4', 'A4'].map(p), null, []);
  assert.equal(halfDiminished.type, 'halfDiminished7');
  // Enharmonik: C–E–G# ist übermäßig über C; C–E–A♭ ist übermäßig über A♭ in erster Umkehrung.
  const sharp = identifyChordTones(['C4', 'E4', 'G#4'].map(p), null, []);
  assert.deepEqual([sharp.root.letter, sharp.type, sharp.inversion], ['C', 'augmented', 0]);
  const flat = identifyChordTones(['C4', 'E4', 'Ab4'].map(p), null, []);
  assert.deepEqual([flat.root.letter, flat.root.alter, flat.inversion], ['A', -1, 1]);
  // C–E–G–B♭ und C–E–G–A# klingen gleich, nur das erste ist ein Dominantseptakkord.
  assert.equal(identifyChordTones(['C4', 'E4', 'G4', 'Bb4'].map(p), null, []).type, 'dominant7');
  assert.throws(
    () => identifyChordTones(['C4', 'E4', 'G4', 'A#4'].map(p), null, []),
    /nicht eindeutig/u,
  );
});

test('Schlüsselposition im gezeichneten Bild ergibt die Tonhöhe', () => {
  for (const [clef, pitch] of [
    ['alto', 'E4'],
    ['tenor', 'C4'],
    ['bass', 'A3'],
    ['treble', 'B4'],
  ]) {
    const [drawn] = drawnPitches(parseScore(`${clef} | 4/4 | ${pitch}/1`));
    assert.equal(`${drawn.letter}${drawn.octave}`, pitch, clef);
  }
});

test('Satzregeln erkennen eingeschleuste Fehler', () => {
  const set = catalogue.exerciseSets.find(({ id }) => id === 'satz.l4.writing.bass.exercises');
  const [{ spec }] = authoredSpecs(catalogue, set);
  const { item, answer } = sampleExercise(spec, 1).initial;
  assert.deepEqual(satbProblems(item, answer), []);
  const rows = JSON.parse(answer.slice(5));
  // Parallele Oktaven Sopran/Bass: Sopran folgt dem Bass im Oktavabstand.
  const parallel = rows.map((row) => [
    row[3].replace(/\d$/u, (o) => String(Number(o) + 2)),
    ...row.slice(1),
  ]);
  assert.ok(
    satbProblems(item, `satb:${JSON.stringify(parallel)}`).some((x) => /Parallele/u.test(x)),
  );
  const crossed = rows.map((row, i) => (i === 0 ? [row[2], row[1], row[0], row[3]] : row));
  assert.ok(satbProblems(item, `satb:${JSON.stringify(crossed)}`).some((x) => /kreuzung/u.test(x)));
  const foreign = rows.map((row, i) => (i === 1 ? ['D5', ...row.slice(1)] : row));
  assert.ok(
    satbProblems(item, `satb:${JSON.stringify(foreign)}`).some((x) => /Akkordtöne/u.test(x)),
  );
});

test('Nachrechnung der Stufen 3–4 über 16 Seeds ohne Abweichung, Gegenprobe greift', () => {
  const seeds = Array.from({ length: 16 }, (_, index) => index + 1);
  let compared = 0;
  let rules = 0;
  let caught = 0;
  for (const set of reviewedSets)
    for (const { spec } of authoredSpecs(catalogue, set))
      for (const seed of seeds) {
        const { initial, retry } = sampleExercise(spec, seed);
        for (const evidence of [initial, retry]) {
          if ('unavailable' in evidence) continue;
          const { item, answer } = evidence;
          const result = oracle(item, spec);
          if (result.rules) {
            rules++;
            assert.deepEqual(satbProblems(item, answer), [], `${set.id} ${seed}`);
            continue;
          }
          if (result.answer === undefined) continue;
          compared++;
          assert.equal(result.answer, answer, `${set.id} ${item.type} ${seed}`);
          for (const { method, expected, actual } of result.checks)
            assert.equal(actual, expected, `${set.id} ${method} ${seed}`);
          // Gegenprobe: eine andere angebotene Antwort darf die Nachrechnung nicht bestehen.
          const wrong = item.choices?.find((choice) => choice !== answer);
          if (wrong && wrong !== result.answer) caught++;
        }
      }
  assert.ok(compared > 1500, `nur ${compared} Vergleiche`);
  assert.ok(rules >= 288);
  assert.ok(caught > 1000);
});
