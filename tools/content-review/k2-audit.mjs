import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { recordTextKeys } from '../../packages/content/src/catalogue.ts';
import {
  answerLesson,
  createLessonSession,
  exerciseDescription,
  feedbackMedia,
  nextLessonExercise,
  ratingBucket,
} from '../../packages/exercises/src/index.ts';
import { APP_LOCALES, createContentI18n } from '../../packages/i18n/src/index.ts';
import { layoutGrandStaff, layoutToSvg, parseScore } from '../../packages/notation/src/index.ts';
import { exerciseContext } from '../../supabase/functions/_shared/tutor-tools.ts';
import { britishMusicProblems } from '../check-content-language.mjs';
import { authoredSpecs, SAMPLE_SEEDS, sampleExercise, exerciseEvidence } from './fingerprint.ts';
import { packOptions, prepareDirectory, writeAsset } from './pack-io.mjs';
import { createProtocol } from './protocol.mjs';
import { paths, readJson } from './repository.mjs';
import { taskCues } from './sound-cues.ts';
import {
  auditBarMiddle,
  auditPitch,
  auditSyncopation,
  oracle,
  rhythmSource,
} from './stage-two-oracle.mjs';

const options = packOptions('review-pack', ['--level', '2']);
const { catalogue, messages, root, packFolder } = options;
const { rows } = readJson(join(root, 'docs/quality/m5/stufe-2/k2-nachpruefung.json'));
const selected = rows.filter((row) => row.class === 'A' || row.class === 'B');
const protocol = createProtocol(catalogue, messages, readJson(paths.log), root);
const { translations } = protocol;
const languages = APP_LOCALES.map((locale) => createContentI18n(locale, messages));
const findings = [];
const languageFindings = new Map();
const languageExceptions = new Map();
const languageCounts = { catalogue: 0, exercises: 0, enGB: 0 };
const bySet = [];
const sources = new Map();
const syncChoices = new Set();
const syncObserved = { answersChanged: 0, imagesChanged: 0 };
const spellingRepeats = [];
const allPitches = [...'CDEFGA'].map((letter) => ({ letter, octave: 4, alter: 0 }));
const rawKey = /\{\{[^}]+\}\}|\$t\(|\b(?:exercise|content|glossary)[.:][a-z][\w.-]*/iu;

function noteCheck(failure, method, expected, actual) {
  if (!isDeepStrictEqual(actual, expected)) findings.push({ ...failure, method, expected, actual });
}
function language(text, locale, area, field, location) {
  languageCounts[area]++;
  const problems = [];
  if (!text.trim() || rawKey.test(text) || /Unbekannte Antwort|Unknown answer/iu.test(text))
    problems.push('Leerer Text, Platzhalter oder unbekannte Lösung');
  if (locale === 'en-GB') {
    languageCounts.enGB++;
    problems.push(...britishMusicProblems(text));
    const permitted =
      /\b(?:three quarters of|measure duration|an (?:hour|honest|honou?r)[a-z]*|sixteenths? (?:of\b|century|length))\b/giu;
    for (const [phrase] of text.matchAll(permitted)) {
      const key = JSON.stringify([phrase, field, text]);
      if (!languageExceptions.has(key))
        languageExceptions.set(key, { locale, phrase, field, text, count: 0, first: location });
      languageExceptions.get(key).count++;
    }
  }
  for (const problem of problems) {
    const key = JSON.stringify([locale, problem, field, text]);
    if (!languageFindings.has(key))
      languageFindings.set(key, { locale, problem, field, text, count: 0, first: location });
    languageFindings.get(key).count++;
  }
}
function checkSync(item, evidence, where) {
  const rhythm = auditSyncopation(item.source.score);
  noteCheck(where, 'Synkope', rhythm.answer, evidence.answer);
  for (const [i, locale] of APP_LOCALES.entries()) {
    const explanation = languages[i].t('exercise.contextSyncopation' + rhythm.reason, {
      onset: rhythm.onset,
      beat: rhythm.beat,
    });
    const answer =
      rhythm.answer === 'boolean:yes'
        ? locale === 'de'
          ? 'Ja'
          : 'Yes'
        : locale === 'de'
          ? 'Nein'
          : 'No';
    const expected = languages[i].t('exercise.contextResult', { explanation, answer });
    noteCheck(where, `Synkopenerklärung ${locale}`, expected, evidence.text[i].explanation.message);
  }
  return rhythm.answer;
}
function integerLabel(answer, index) {
  const [, count] = /^quarters:(\d+)\/1$/u.exec(answer);
  return `${count} × ${['Viertelnotenwert', 'quarter-note value', 'crotchet value'][index]}`;
}
function meterBeats(numerator, denominator) {
  const compound = numerator > 3 && numerator % 3 === 0;
  return { count: numerator / (compound ? 3 : 1), value: (compound ? 3 : 1) / denominator };
}
function meterChoice(option) {
  const meter = /^meter:(\d+)\/(\d+)$/u.exec(option);
  if (meter) return meterBeats(Number(meter[1]), Number(meter[2]));
  const distractor = /^beat:(\d+):eighth$/u.exec(option);
  return distractor ? { count: Number(distractor[1]), value: 1 / 8 } : null;
}
function meterCopy(shape, index) {
  const units = {
    [1 / 4]: ['Viertelnote', 'quarter note', 'crotchet'],
    [3 / 8]: ['punktierte Viertelnote', 'dotted quarter note', 'dotted crotchet'],
    [1 / 8]: ['Achtelnote', 'eighth note', 'quaver'],
  };
  return languages[index].t('exercise.meterOption', {
    count: shape.count,
    beat: units[shape.value][index],
  });
}

for (const { id } of selected) {
  const { record } = protocol.index.get(id);
  for (const field of recordTextKeys(record)) {
    for (const [index, value] of translations.columns(field).entries())
      language(value, APP_LOCALES[index], 'catalogue', field, { id });
  }
}
const changedSets = selected.filter(({ id }) => protocol.index.get(id).kind === 'exerciseSets');
const checkNames = {
  KEY_FIND: 'Zieltaste, Layout, en-GB, Antwortwechsel',
  NOTE_NAME: 'Oktavname, Lösungsschlüssel, Klangquelle, Antwortwechsel',
  NOTE_PLACE: 'Schreibweise, en-GB, Antwortwechsel',
  CONTEXT_CHOICE: 'Dauer/Synkope, Taktmitte, Optionen, drei Sprachfassungen, Wiederholung',
  RHYTHM_TAP: 'Tippzeiten, Taktmitte, rhythmische Wiederholung',
  METER_IDENTIFY: 'Taktart, Grundschlag, vier Optionen, Hinweis 2, Ratingprofil, Antwortwechsel',
};

for (const { id } of changedSets) {
  const set = protocol.index.get(id).record;
  const lesson = catalogue.lessons.find((entry) => entry.exerciseSetIds.includes(id));
  const result = { id, tasks: 0, checks: new Set(), findings: 0, tutorLabels: 0 };
  const initialFindings = findings.length;
  for (const { index, spec } of authoredSpecs(catalogue, set)) {
    result.checks.add(checkNames[spec.type]);
    // The Tutor's real reconstruction path receives exactly the spec used by the bound seed probe.
    const tutorCatalogue = {
      ...catalogue,
      exerciseSets: catalogue.exerciseSets.map((entry) =>
        entry.id === id ? { ...set, exercises: [{ spec, count: 1 }] } : entry,
      ),
    };
    if (spec.type === 'METER_IDENTIFY') {
      const { beatDistractors, ...legacy } = spec.params;
      noteCheck({ id, spec: index + 1 }, 'Rating-Einstellung', 'simple-compound', beatDistractors);
      noteCheck(
        { id, spec: index + 1 },
        'Eigenes Ratingprofil',
        true,
        ratingBucket(spec, set.contentVersion) !==
          ratingBucket({ ...spec, params: legacy }, set.contentVersion),
      );
      result.rating = ratingBucket(spec, set.contentVersion);
    }
    for (const seed of SAMPLE_SEEDS) {
      const { initial, retry } = sampleExercise(spec, seed);
      const base = { id, spec: index + 1, seed };
      for (const [phase, evidence] of [
        ['erst', initial],
        ['wiederholung', retry],
      ]) {
        const where = { ...base, phase };
        if ('unavailable' in evidence) {
          noteCheck(where, 'Wiederholung verfügbar', true, evidence.unavailable);
          continue;
        }
        result.tasks++;
        const { item } = evidence;
        const { answer, checks } = oracle(item, spec);
        noteCheck(where, 'Antwort', answer, evidence.answer);
        for (const check of checks) noteCheck(where, check.method, check.expected, check.actual);
        if (evidence.options.length)
          noteCheck(
            where,
            'Lösung in Optionen',
            1,
            evidence.options.filter((option) => option === answer).length,
          );
        const score = item.source?.score ?? item.score;
        if (score)
          noteCheck(
            { ...where, source: rhythmSource(score), answer: evidence.answer },
            'Sichtbare Taktmitte',
            [],
            auditBarMiddle(score),
          );
        if (item.type === 'CONTEXT_CHOICE' && item.topic === 'syncopation') {
          const key = rhythmSource(score);
          const expected = checkSync(item, evidence, where);
          const source = sources.get(key) ?? {
            answer: expected,
            erst: 0,
            wiederholung: 0,
            pitches: new Set(),
            item,
          };
          source[phase]++;
          source.pitches.add(
            auditPitch(
              score.staves[0].measures[0].voices[0].events.find(({ kind }) => kind === 'note')
                .pitch,
            ).name,
          );
          sources.set(key, source);
        }
        if (item.type === 'NOTE_NAME') {
          const { name, midi } = auditPitch(item.pitch);
          const media = feedbackMedia(item);
          const clef = midi < 60 ? 'bass' : 'treble';
          const note = (score) => score?.staves[0]?.measures[0]?.voices[0]?.events[0]?.pitch;
          noteCheck(where, 'Lösungsschlüssel', clef, media.score?.staves[0]?.clef);
          noteCheck(where, 'Ton im Lösungsbild', item.pitch, note(media.score));
          noteCheck(where, 'Antwort-ID aus Tonhöhe', name, evidence.answer);
          noteCheck(where, 'Ton im Medium der Erklärung', item.pitch, note(media.audio));
          const cue = taskCues(item).find(({ role }) => role === 'Erklärung');
          noteCheck(where, 'Ton in App-Klangquelle', item.pitch, note(cue?.source));
        }
        const description = exerciseDescription(item, 'en-GB');
        if (item.type === 'KEY_FIND') {
          const layout = layoutGrandStaff(score);
          noteCheck(
            where,
            'App-Glyphe',
            ['brace'],
            layout.items.filter(({ role }) => role === 'brace').map(({ glyph }) => glyph),
          );
          noteCheck(where, 'SMuFL U+E000', true, layoutToSvg(layout).includes('&#xE000;'));
          noteCheck(
            where,
            'en-GB Beschreibung',
            true,
            description.includes('stave') && description.includes('whole-bar rest'),
          );
          noteCheck(
            where,
            'en-GB Hinweise 1 und 2',
            true,
            evidence.text[2].hints.slice(0, 2).every((hint) => hint.includes('stave')),
          );
        }
        if (item.type === 'NOTE_PLACE')
          noteCheck(
            where,
            'en-GB Schreibfrage',
            true,
            evidence.text[2].prompt.includes('empty stave'),
          );

        const meter = item.type === 'METER_IDENTIFY' ? score.staves[0].timeSignature : null;
        if (meter) {
          const expected = meterBeats(meter.numerator, meter.denominator);
          noteCheck(where, 'Vier verschiedene Optionen', 4, new Set(evidence.options).size);
          noteCheck(
            where,
            'Fachlich eindeutiger Grundschlag',
            [answer],
            evidence.options.filter((option) => isDeepStrictEqual(meterChoice(option), expected)),
          );
          noteCheck(
            where,
            'Einzige korrekt gewertete Option',
            [answer],
            evidence.grading.filter(({ correct }) => correct).map(({ answer }) => answer),
          );
        }
        for (const [i, text] of evidence.text.entries()) {
          const locale = APP_LOCALES[i];
          const fields = {
            prompt: text.prompt,
            solution: text.solution,
            ...Object.fromEntries(text.options.map((copy, idx) => [`option ${idx + 1}`, copy])),
            ...Object.fromEntries(text.hints.map((copy, idx) => [`hint ${idx + 1}`, copy])),
            'explanation title': text.explanation.title,
            explanation: text.explanation.message,
            ...(text.context ? { context: text.context } : {}),
            ...(exerciseDescription(item, locale)
              ? { description: exerciseDescription(item, locale) }
              : {}),
          };
          for (const [field, value] of Object.entries(fields))
            language(value, locale, 'exercises', field, where);
          for (const [j, option] of evidence.options.entries()) {
            if (/^quarters:\d+\/1$/u.test(option))
              noteCheck(
                where,
                `Ganzzahloption ${option} ${locale}`,
                integerLabel(option, i),
                text.options[j],
              );
            if (meter)
              noteCheck(
                where,
                `Grundschlagoption ${option} ${locale}`,
                meterCopy(meterChoice(option), i),
                text.options[j],
              );
          }
          if (meter) {
            const remaining = evidence.options.filter((_, j) =>
              text.hints[1].includes(text.options[j]),
            );
            noteCheck(
              where,
              `Zwei Optionen in Hinweis 2 ${locale}`,
              { count: 2, includesSolution: true },
              { count: remaining.length, includesSolution: remaining.includes(answer) },
            );
          }
          if (/^quarters:\d+\/1$/u.test(answer)) {
            const expected = integerLabel(answer, i);
            noteCheck(where, `answerLabel ${locale}`, expected, text.solution);
            noteCheck(
              where,
              `Lösungstext in Erklärung ${locale}`,
              true,
              text.explanation.message.includes(expected),
            );
            const tutor = exerciseContext(tutorCatalogue, {
              locale,
              mode: 'solution',
              context: {
                source: {
                  kind: 'lesson',
                  lessonId: lesson.id,
                  contentVersion: lesson.contentVersion,
                  seed,
                  round: phase === 'erst' ? 'initial' : 'review',
                  index: 0,
                },
              },
            });
            noteCheck(where, `Tutor-Aufgabe ${locale}`, answer, tutor.solution);
            noteCheck(where, `Tutor solutionLabel ${locale}`, expected, tutor.solutionLabel);
            result.tutorLabels++;
          }
        }
      }
      if ('unavailable' in retry) continue;
      const { type, topic } = initial.item;
      const answerMustChange =
        ['KEY_FIND', 'NOTE_NAME', 'METER_IDENTIFY'].includes(type) ||
        (type === 'CONTEXT_CHOICE' && topic !== 'triplet-duration');
      if (answerMustChange)
        noteCheck(
          {
            ...base,
            phase: 'wiederholung',
            initialAnswer: initial.answer,
            repeatAnswer: retry.answer,
          },
          'Andere fachliche Antwort',
          true,
          initial.answer !== retry.answer,
        );
      if (type === 'NOTE_PLACE' && initial.answer === retry.answer) {
        spellingRepeats.push({
          ...base,
          answer: retry.answer,
          initialClef: initial.item.clef,
          repeatClef: retry.item.clef,
        });
        noteCheck(
          base,
          'Schreibwiederholung wechselt den Schlüssel bei gleicher Tonhöhe',
          true,
          initial.item.clef !== retry.item.clef,
        );
      }
      if (type === 'RHYTHM_TAP') {
        noteCheck(
          base,
          'Anderes Bild der Tippwiederholung',
          true,
          rhythmSource(initial.item.score) !== rhythmSource(retry.item.score),
        );
      }
      if (topic === 'syncopation') {
        const wrong = initial.options.find((option) => option !== initial.answer);
        const session = createLessonSession(
          { id: 'm5.fingerprint', contentVersion: 1, exercises: [spec] },
          seed,
        );
        const repeated = nextLessonExercise(answerLesson(session, wrong)).review?.items[0]?.source
          .score;
        noteCheck(base, 'Fehlerpfad und gebundene Wiederholung', retry.item.source.score, repeated);
        const changed =
          repeated && rhythmSource(initial.item.source.score) !== rhythmSource(repeated);
        if (initial.answer !== retry.answer) syncObserved.answersChanged++;
        if (changed) syncObserved.imagesChanged++;
        noteCheck({ ...base, phase: 'wiederholung' }, 'Anderes Synkopenbild', true, changed);
      }
    }
  }
  bySet.push({
    ...result,
    checks: [...result.checks],
    findings: findings.length - initialFindings,
  });
}

const coverage = [];
for (const [source, { item, pitches, ...count }] of sources) {
  for (const pitch of allPitches) {
    const transposed = structuredClone(item);
    for (const staff of transposed.source.score.staves)
      for (const { voices } of staff.measures)
        for (const { events } of voices)
          for (const event of events) if (event.kind === 'note') event.pitch = pitch;
    const name = auditPitch(pitch).name;
    checkSync(transposed, exerciseEvidence(transposed), { source, pitch: name });
    syncChoices.add(name);
  }
  coverage.push({ source, ...count, observedPitches: [...pitches].sort() });
}
noteCheck({ set: 'syncopation' }, 'Anzahl der Synkopenquellen', 9, coverage.length);

const checkedLessons = new Set(changedSets.map(({ id }) => id.replace(/\.exercises$/u, '')));
const cards = new Set([
  ...selected
    .filter(({ id }) => protocol.index.get(id).kind === 'knowledgeCards')
    .map(({ id }) => id),
  ...catalogue.lessons
    .filter(({ id }) => checkedLessons.has(id))
    .flatMap(({ introductionCardIds }) => introductionCardIds),
]);
let cardScores = 0;
for (const id of cards) {
  const { record } = protocol.index.get(id);
  for (const [index, example] of record.examples.entries()) {
    cardScores++;
    noteCheck(
      { id, example: index + 1, source: example.score },
      'Sichtbare Taktmitte (Karte)',
      [],
      auditBarMiddle(parseScore(example.score)),
    );
  }
}

const i18n = spawnSync(process.execPath, ['tools/check-translations.ts'], {
  cwd: root,
  encoding: 'utf8',
});
const output = prepareDirectory(root, [...packFolder, 'k2']);
const report = {
  bySet,
  cardScores,
  findings,
  syncObserved,
  spellingRepeats,
  coverage: coverage.sort((a, b) => a.source.localeCompare(b.source)),
  systematicPitchCount: syncChoices.size,
  systematicCombinations: coverage.length * syncChoices.size,
  language: {
    counts: languageCounts,
    findings: [...languageFindings.values()],
    exceptions: [...languageExceptions.values()],
    checkI18n: { exit: i18n.status, output: (i18n.stdout + i18n.stderr).trim() },
  },
};
writeAsset(output, 'k2-nachrechnung.json', JSON.stringify(report, null, 2) + '\n');
console.log(
  JSON.stringify({
    tasks: bySet.reduce((sum, { tasks }) => sum + tasks, 0),
    cardScores,
    findings: findings.length,
    syncObserved,
    language: {
      ...languageCounts,
      findings: languageFindings.size,
      exceptions: languageExceptions.size,
      checkI18n: i18n.status,
    },
  }),
);
