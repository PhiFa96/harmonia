import assert from 'node:assert/strict';
import test from 'node:test';
import {
  parsePitch,
  interval,
  intervalName,
  isValidInterval,
  midi,
  transposeBy,
} from '../../packages/theory/src/index.ts';
import { glyphMetrics, layoutScore } from '../../packages/notation/src/index.ts';
import {
  choiceLabel,
  createRng,
  evaluateExercise,
  exerciseHints,
  exerciseFeedback,
  exerciseDescription,
  exercisePrompt,
  expectedAnswer,
  generateExercise,
  hintText,
  knowledgeDefinition,
  knowledgeFactId,
  matchAnswerId,
} from '../../packages/exercises/src/index.ts';
import { reviewText } from './fingerprint.ts';
import { contentMessages, readJson, paths, validate } from './repository.mjs';
import { SAMPLE_SEEDS, seedItems } from './exercise-specs.ts';

const locales = ['de', 'en-US', 'en-GB'];
const sets = validate(readJson(paths.catalogue)).exerciseSets;
const specFor = (id, match) =>
  sets
    .find((set) => set.id === id)
    .exercises.map((entry) => entry.spec)
    .find(match);

test('K3 A11: Artikel aller Intervallqualitäten und Namen bis zur Doppeloktave', () => {
  const voice = generateExercise(
    { type: 'SING_INTERVAL', params: { intervals: ['P4'] } },
    createRng(1),
  );
  for (let n = 1; n <= 16; n++)
    for (const q of ['dd', 'd', 'm', 'M', 'P', 'A', 'AA']) {
      if (!isValidInterval(n, q)) continue;
      const source = interval(n, q);
      // Cis als Ausgangston ermöglicht auch doppelt verminderte Intervalle mit regulären Zielnamen.
      const from = parsePitch(q === 'dd' ? 'C#3' : 'C3');
      const item = { ...voice, pitches: [from, transposeBy(from, source)] };
      for (const locale of locales) {
        const language = locale === 'de' ? 'de' : 'en';
        const name = intervalName(source, { language });
        const english =
          name === 'perfect octave'
            ? 'an octave'
            : `${/^[aeiou]/iu.test(name) ? 'an' : 'a'} ${name}`;
        // M5-K6 H-13: en-US „upward“, en-GB „upwards“.
        const upward = locale === 'en-US' ? 'upward' : 'upwards';
        const expected = language === 'de' ? `eine ${name} aufwärts` : `sing ${english} ${upward}`;
        assert.ok(exercisePrompt(item, locale).includes(expected), expected);
      }
    }
});

test('K3 B: alle Katalogspezifikationen, 64 Seeds, Erstaufgabe und Wiederholung in drei Sprachen', () => {
  const seen = new Set();
  for (const set of sets)
    for (const { spec } of set.exercises) {
      const key = JSON.stringify(spec);
      if (seen.has(key)) continue;
      seen.add(key);
      for (const seed of SAMPLE_SEEDS)
        for (const item of Object.values(seedItems(spec, seed))) {
          if (!item.choices?.length || item.type === 'MATCH' || item.type === 'ORDER') continue;
          const hint = exerciseHints(item, 2);
          const narrowed = [
            'exercise.choiceHint2',
            'exercise.knowledgeHint2_KNOWLEDGE_MC',
          ].includes(hint.key);
          if (!narrowed && item.choices.length !== 2) continue;
          for (const locale of locales) {
            const rendered = hintText(item, hint, locale);
            const labels = item.choices.map((ch) => choiceLabel(item, ch, locale));
            if (item.choices.length === 2) {
              assert.equal(narrowed, false, set.id);
              for (const label of labels) {
                const words = new Intl.Segmenter(locale, { granularity: 'word' });
                const tokens = (s) =>
                  [...words.segment(s.toLocaleLowerCase(locale))]
                    .filter((w) => w.isWordLike)
                    .map((w) => w.segment)
                    .join(' ');
                assert.ok(
                  !(' ' + tokens(rendered) + ' ').includes(' ' + tokens(label) + ' '),
                  set.id + ' ' + rendered,
                );
              }
              assert.doesNotMatch(
                rendered,
                /\b(?:\d+|zwei|drei|vier|fünf|sechs|two|three|four|five|six)\s+(?:Halbt[oö]n|half steps?|semitones?)/iu,
              );
            } else {
              const candidates = rendered.split(': ').at(-1).replace(/\.$/u, '').split(' / ');
              assert.equal(candidates.length, 2, rendered);
              assert.ok(
                candidates.every((label) => labels.includes(label)),
                rendered,
              );
              assert.ok(
                candidates.includes(choiceLabel(item, expectedAnswer(item), locale)),
                rendered,
              );
            }
          }
        }
    }
});

test('K3 B: alle 1.152 früheren Zweiervorauswahlen der Stufe 1 erhalten Strategien', () => {
  const counts = { 'exercise.auralStrategy': 0, 'exercise.thirdStrategy': 0 };
  for (const id of [
    'aural.l1.pitch-intervals.intervals.exercises',
    'intervals.l1.first-qualities.thirds.exercises',
  ]) {
    for (const { spec } of sets.find((set) => set.id === id).exercises) {
      for (const seed of SAMPLE_SEEDS)
        for (const item of Object.values(seedItems(spec, seed))) {
          if (
            item.choices?.length !== 2 ||
            !(item.type === 'INTERVAL_IDENTIFY_AURAL' || item.question === 'quality')
          )
            continue;
          const key = exerciseHints(item, 2).key;
          assert.ok(Object.hasOwn(counts, key));
          counts[key] += locales.length;
        }
    }
  }
  assert.deepEqual(counts, { 'exercise.auralStrategy': 768, 'exercise.thirdStrategy': 384 });
});

test('K3 C1–C3: unabhängige Nachrechnung aus Notenbild und Tastatur', () => {
  const staff = specFor(
    'notation.l1.staff.positions.exercises',
    (s) => s.params.question === 'staff-position',
  );
  const step = specFor(
    'notation.l1.keyboard.steps.exercises',
    (s) => s.params.presentation === 'step',
  );
  const natural = specFor(
    'notation.l1.keyboard.accidentals.exercises',
    (s) => s.params.presentation === 'natural',
  );
  const keys = new Set(),
    positions = new Set(),
    alterations = new Set();
  for (const spec of [staff, step, natural])
    for (const seed of SAMPLE_SEEDS) {
      const { initial, retry } = seedItems(spec, seed);
      assert.notEqual(expectedAnswer(initial), expectedAnswer(retry));
      for (const item of [initial, retry]) {
        const notes = item.score.staves[0].measures[0].voices[0].events;
        const answer = expectedAnswer(item);
        assert.ok(evaluateExercise(item, answer).correct);
        if (spec === step) {
          const [start, end] = notes.map((note) => midi(note.pitch));
          const delta = end - start;
          assert.ok(
            [1, 2].includes(Math.abs(delta)) &&
              start >= 60 &&
              start <= 72 &&
              end >= 60 &&
              end <= 72,
          );
          assert.equal(notes[0].pitch.alter, 0);
          // Ganztöne stehen auf dem benachbarten Stammton (große Sekunde, z. B. F–Es).
          const letters = 'CDEFGAB';
          const letterSteps =
            letters.indexOf(notes[1].pitch.letter) -
            letters.indexOf(notes[0].pitch.letter) +
            7 * (notes[1].pitch.octave - notes[0].pitch.octave);
          if (Math.abs(delta) === 2) assert.equal(letterSteps, Math.sign(delta));
          assert.ok(Math.abs(letterSteps) <= 1);
          const prompt = exercisePrompt(item, 'en-US');
          assert.ok(prompt.includes(Math.abs(delta) === 1 ? 'half step' : 'whole step'));
          assert.ok(prompt.includes(delta > 0 ? 'above' : 'below'));
          assert.equal(answer, 'key:' + end);
          keys.add(start + '-' + end);
          continue;
        }
        for (const locale of locales) {
          const description = exerciseDescription(item, locale);
          const withIncorrectMetadata = { ...item, pitch: parsePitch('C2') };
          assert.equal(exerciseDescription(withIncorrectMetadata, locale), description);
          assert.doesNotMatch(description, /\$t\(|glossary:|positionBottom/);
          if (spec === staff)
            assert.ok(!description.includes(choiceLabel(item, answer, locale)), description);
        }
        const { items } = layoutScore(item.score);
        assert.equal(new Set(item.choices).size, 4);
        if (spec === staff) {
          const head = items.find((i) => i.role === 'notehead');
          const lines = items
            .filter((i) => i.role === 'staffLine')
            .map((i) => i.y1)
            .sort((a, b) => b - a);
          const line = lines.indexOf(head.y);
          const space = lines.findIndex((y, i) => i < 4 && head.y === (y + lines[i + 1]) / 2);
          assert.ok(line >= 0 || space >= 0);
          assert.equal(answer, line >= 0 ? 'line:' + (line + 1) : 'space:' + (space + 1));
          const ordered = [
            'line:1',
            'space:1',
            'line:2',
            'space:2',
            'line:3',
            'space:3',
            'line:4',
            'space:4',
            'line:5',
          ];
          const at = ordered.indexOf(answer);
          for (const neighbor of [ordered[at - 1], ordered[at + 1]].filter(Boolean))
            assert.ok(item.choices.includes(neighbor));
          positions.add(answer);
        } else {
          assert.ok(items.some((i) => i.glyph === 'accidentalNatural' && i.ref.event === 1));
          assert.ok(notes.every((note) => midi(note.pitch) >= 64 && midi(note.pitch) <= 77));
          assert.equal(notes[1].pitch.alter, 0);
          assert.equal(notes[0].pitch.letter, notes[1].pitch.letter);
          assert.ok(item.choices.includes(notes[0].pitch.letter + ':' + notes[0].pitch.alter));
          assert.equal(answer, notes[1].pitch.letter + ':0');
          assert.equal(
            midi(parsePitch(answer.split(':')[0] + notes[1].pitch.octave)),
            midi(notes[1].pitch),
          );
          assert.equal(glyphMetrics('accidentalNatural').codepoint, 0xe261);
          alterations.add(notes[0].pitch.alter);
        }
      }
    }
  assert.equal(positions.size, 9);
  assert.deepEqual([...alterations].sort(), [-1, 1]);
  assert.ok(keys.has('64-65') && keys.has('64-66'));
});

test('K3 A9: Glossarbegriffe am Anfang der Erklärung und von Hinweis 3', () => {
  for (const topic of [
    'soundSources',
    'sourceTypes',
    'context',
    'periods',
    'genreContext',
    'evidence',
  ]) {
    const spec = { type: 'KNOWLEDGE_MC', params: { topics: [topic] } };
    for (const seed of SAMPLE_SEEDS)
      for (const item of Object.values(seedItems(spec, seed)))
        for (const locale of locales) {
          const result = evaluateExercise(item, expectedAnswer(item));
          const message = exerciseFeedback(item, result, locale).message;
          assert.match(message, /^\p{Lu}/u);
          assert.equal(hintText(item, exerciseHints(item, 3), locale), message);
        }
  }
});

test('K3 A8: Orts-, Zeit-, Anlass- und Urheberfragen bleiben eindeutig', () => {
  const set = sets.find((s) => s.id === 'history.l1.sources.context.exercises');
  for (const { spec } of set.exercises)
    for (const seed of SAMPLE_SEEDS)
      for (const item of Object.values(seedItems(spec, seed))) {
        if (item.type === 'MATCH') {
          const ids = item.facts.map(knowledgeFactId);
          const solutions = ids.flatMap((a) =>
            ids
              .filter((b) => b !== a)
              .map((b) => matchAnswerId([a, b, ids.find((c) => c !== a && c !== b)])),
          );
          assert.equal(
            solutions.filter((answer) => evaluateExercise(item, answer).correct).length,
            1,
          );
          for (const locale of locales)
            assert.equal(
              new Set(item.facts.map((fact) => knowledgeDefinition(fact, locale))).size,
              ids.length,
            );
          continue;
        }
        assert.equal(item.type, 'KNOWLEDGE_MC');
        for (const locale of locales) {
          const labels = item.choices.map((id) => choiceLabel(item, id, locale));
          assert.equal(new Set(labels).size, labels.length);
          assert.equal(item.choices.filter((id) => evaluateExercise(item, id).correct).length, 1);
          const prompt = exercisePrompt(item, locale);
          const expected = {
            place: /\b(wo|where)\b/iu,
            time: /\b(wann|when)\b/iu,
            author: /\b(wer|who)\b/iu,
            occasion: /\b(Anlass|Ereignis|event)\b/iu,
          };
          assert.match(prompt, expected[item.fact.kind]);
        }
      }
});

test('K3 A4, A9 und A10: Kernaussagen der jeweils übrigen Sprachfassungen', () => {
  const resolved = reviewText(contentMessages);
  const english = ['en-US', 'en-GB'];
  const passages = [
    [['de'], 'intervalSizeStart.wholeStepCaption', 'Tonschritt mit einem Ganzton Abstand'],
    [['de'], 'historyOverviewStart.card1Body', 'keine historische Stilprobe'],
    [['de'], 'pulseStart.strategyBody', 'ungewertet neu aufnehmen'],
    [['de'], 'simpleMeterStart.completeTitle', 'kein Auftakt'],
    [english, 'valuesStart.shortBody', 'one half and one quarter of that beat unit'],
    [english, 'auralRhythmStart.card1Body', 'All beats between two beginnings belong to one group'],
    [['en-US'], 'auralRhythmStart.card8Body', 'complete four-four measure'],
    [['en-GB'], 'auralRhythmStart.card8Body', 'complete four-four bar'],
    [english, 'auralPitchStart.card2Body', 'Do not equate a quieter sound with a lower pitch'],
    [['de'], 'auralRhythmStart.card2Body', 'mehrere Einsätze innerhalb eines Pulsschlags'],
  ];
  for (const [languages, key, words] of passages)
    for (const locale of languages) {
      assert.ok(
        resolved.trace(locale, 'content.' + key).resolved.includes(words),
        locale + ' ' + key,
      );
    }
});

const wording = [
  ['de', 'simpleMeterStart.restsEighthCaption', 'Erste Achtelhälfte still', 'Achtelpause auf 1'],
  [
    'en-US',
    'simpleMeterStart.restsEighthCaption',
    'First half of the beat silent',
    'Eighth rest on 1',
  ],
  [
    'en-GB',
    'simpleMeterStart.restsEighthCaption',
    'First half of the beat silent',
    'Quaver rest on 1',
  ],
  [
    'de',
    'firstQualityStart.majorBody',
    'Zwei Terzen sehen daher nicht zwangsläufig unterschiedlich weit auseinander aus.',
    'Kleine und große Terz sehen im Notenbild gleich weit auseinander aus. Erst der Halbtonabstand unterscheidet sie.',
  ],
  [
    'en-US',
    'firstQualityStart.majorBody',
    'Two thirds therefore need not look differently spaced on the staff.',
    'Minor and major thirds look equally far apart on the staff. Only the half-step distance tells them apart.',
  ],
  [
    'en-GB',
    'firstQualityStart.majorBody',
    'Two thirds therefore need not look differently spaced on the stave.',
    'Minor and major thirds look equally far apart on the stave. Only the semitone distance tells them apart.',
  ],
  [
    'de',
    'intervalSizeStart.downBody',
    'wenn du die Reihenfolge umkehrst',
    'wenn du die beiden Töne vertauschst',
  ],
  [
    'en-US',
    'intervalSizeStart.downBody',
    'when you reverse the order',
    'when you swap the two notes',
  ],
  [
    'en-GB',
    'intervalSizeStart.downBody',
    'when you reverse the order',
    'when you swap the two notes',
  ],
  [
    'en-GB',
    'intervalSizeStart.wholeStepCaption',
    'a step with a tone distance',
    'a step of a tone',
  ],
  [
    'en-US',
    'intervalSizeStart.wholeStepCaption',
    'a step with a whole-step distance',
    'a whole step',
  ],
  ['de', 'historySourcesStart.card4Body', 'legt mit Zeichen', 'hält mit Zeichen'],
  [
    'en-US',
    'historySourcesStart.card4Body',
    'uses symbols to specify pitches, durations and further instructions',
    'records pitches, durations and further instructions in symbols',
  ],
  [
    'en-GB',
    'historySourcesStart.card4Body',
    'uses symbols to specify pitches, durations and further instructions',
    'records pitches, durations and further instructions in symbols',
  ],
  ['de', 'historySourcesStart.card5Title', 'dokumentiert eine', 'dokumentiert meist eine'],
  ['en-US', 'historySourcesStart.card5Title', 'documents a', 'usually documents a'],
  ['en-GB', 'historySourcesStart.card5Title', 'documents a', 'usually documents a'],
  [
    'de',
    'historyOverviewStart.card5Body',
    'Viola und Violoncello.',
    'Viola und Violoncello. „Streichquartett“ bezeichnet sowohl diese Besetzung als auch eine Gattung. Hier ist die Besetzung gemeint.',
  ],
  [
    'en-US',
    'historyOverviewStart.card5Body',
    'viola and cello.',
    'viola and cello. “String quartet” names both the ensemble and a genre. Here the question asks about the ensemble.',
  ],
  [
    'en-GB',
    'historyOverviewStart.card5Body',
    'viola and cello.',
    'viola and cello. “String quartet” names both the ensemble and a genre. Here the question asks about the ensemble.',
  ],
  [
    'de',
    'historySourcesStart.card7Body',
    'Wo einer Aufführung',
    'Wo eines bestimmten Ereignisses, etwa einer Aufführung, einer Aufnahme oder einer Niederschrift',
  ],
  [
    'en-US',
    'historySourcesStart.card7Body',
    'The $t(glossary:place_one) asks where a performance happened.',
    'The $t(glossary:place_one) tells us where a particular event took place, such as a performance, a recording session or the writing of a score.',
  ],
  [
    'en-GB',
    'historySourcesStart.card7Body',
    'The $t(glossary:place_one) asks where a performance happened.',
    'The $t(glossary:place_one) tells us where a particular event took place, such as a performance, a recording session or the writing of a score.',
  ],
  [
    'de',
    'historySourcesStart.card2Body',
    'eigens erstellte Klavier-Lehrmodelle und keine historischen Darbietungen',
    'eigene Klavier-Lehrmodelle. Du hörst sie mit Klavierproben eines Samplers, nicht als historische Darbietungen',
  ],
  [
    'en-US',
    'historySourcesStart.card2Body',
    'original piano teaching models rather than historical performances',
    'original piano teaching models played with sampled piano sounds, not historical performances',
  ],
  [
    'en-GB',
    'historySourcesStart.card2Body',
    'original piano teaching models rather than historical performances',
    'original piano teaching models played with sampled piano sounds, not historical performances',
  ],
  ['de', 'historyOverviewStart.card6Body', 'ist deshalb weder', 'ist weder'],
  ['de', 'auralRhythmStart.card8Body', '4/4-Takt; ihre Ereignisse', '4/4-Takt; seine Ereignisse'],
  ['en-US', 'historyOverviewStart.card6Body', 'are therefore neither', 'are neither'],
  ['en-GB', 'historyOverviewStart.card6Body', 'are therefore neither', 'are neither'],
  [
    'en-US',
    'historyOverviewStart.card1Body',
    'The piano model is not a historical style sample and cannot be dated from it.',
    'The piano model was written for this lesson. Its sound cannot date it to a historical period.',
  ],
  [
    'en-GB',
    'historyOverviewStart.card1Body',
    'The piano model is not a historical style sample and cannot be dated from it.',
    'The piano model was written for this lesson. Its sound cannot date it to a historical period.',
  ],
  [
    'en-US',
    'pulseStart.strategyBody',
    'record again without a score',
    'record again before submitting it for scoring',
  ],
  [
    'en-GB',
    'pulseStart.strategyBody',
    'record again without a score',
    'record again before submitting it for scoring',
  ],
  ['en-US', 'simpleMeterStart.completeTitle', 'is no pickup', 'is not a pickup'],
  ['en-GB', 'simpleMeterStart.completeTitle', 'is no upbeat', 'is not an anacrusis'],
  [
    'de',
    'valuesStart.shortBody',
    'eine Sechzehntel eine Viertel-Viertel',
    'eine Sechzehntel dauert ein Viertel so lange wie eine Viertelnote',
  ],
  [
    'de',
    'auralRhythmStart.card1Body',
    'zählen alle Schläge derselben Gruppe',
    'gehören alle Schläge zur selben Gruppe',
  ],
  [
    'de',
    'auralRhythmStart.card8Body',
    'Alle Bilder bilden denselben vollständigen Vier-Viertel-Takt',
    'Jedes Bild zeigt einen vollständigen 4/4-Takt',
  ],
  [
    'de',
    'auralPitchStart.card2Body',
    'Stelle dir keine leisere Lautstärke als tiefere Tonhöhe vor.',
    'Tiefer heißt nicht leiser. Achte auf die Tonhöhe, nicht auf die Lautstärke.',
  ],
  [
    'en-US',
    'auralRhythmStart.card2Body',
    'The $t(glossary:rhythm_one) can contain several starts within a pulse beat and silent passages.',
    'A $t(glossary:rhythm_one) can have several note onsets within one beat. It can also include silence.',
  ],
  [
    'en-GB',
    'auralRhythmStart.card2Body',
    'The $t(glossary:rhythm_one) can contain several starts within a pulse beat and silent passages.',
    'A $t(glossary:rhythm_one) can have several note onsets within one beat. It can also include silence.',
  ],
  [
    'de',
    'keyboardStart.stepsBody',
    'noch einer.',
    'noch einer. Auch E–F und H–C sind Halbtonschritte. Zwischen diesen weißen Tasten liegt keine schwarze Taste.',
  ],
  [
    'en-US',
    'keyboardStart.stepsBody',
    'D is another.',
    'D is another. E–F and B–C are also $t(glossary:semitone_other). There is no black key between either pair of white keys.',
  ],
  [
    'en-GB',
    'keyboardStart.stepsBody',
    'D is another.',
    'D is another. E–F and B–C are also $t(glossary:semitone_other). There is no black key between either pair of white keys.',
  ],
];
test('K3 A1–A10 und C2: überarbeitete Lerntexte in den betroffenen Sprachfassungen', () => {
  const resolved = reviewText(contentMessages);
  for (const [locale, key, old, newText] of wording) {
    const { resolved: text } = resolved.trace(locale, 'content.' + key);
    const plain = (s) =>
      s
        .replace(/\$t\(glossary:rhythm_one\)/g, 'rhythm')
        .replace(/\$t\(glossary:place_one\)/g, 'place')
        .replace(
          /\$t\(glossary:semitone_other\)/g,
          locale === 'en-GB' ? 'semitones' : 'half steps',
        );
    assert.ok(text.includes(plain(newText)), locale + ' ' + key + ' ' + text);
    if (!newText.includes(old)) assert.ok(!text.includes(plain(old)), locale + ' ' + key);
  }
});
