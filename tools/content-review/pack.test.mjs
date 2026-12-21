import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { catalogue } from '../../packages/content/src/authoring.ts';
import { contentMessages } from '../../packages/i18n/src/authoring-content-messages.ts';
import { reviewSheetSchema } from '../../packages/content/src/release-log-schema.ts';
import {
  answerLabel,
  chordSolutionScore,
  createRng,
  generateExercise,
  evaluateExercise,
  expectedAnswer,
  exerciseHints,
  hintText,
  inputSolutionScore,
  keyFindKeyboardRange,
  exerciseFeedback,
  exercisePrompt,
  choiceLabel,
  lessonReviewItem,
  scaleSolutionScore,
} from '../../packages/exercises/src/index.ts';
import { APP_LOCALES } from '../../packages/i18n/src/index.ts';
import {
  keyboardExampleTargets,
  keyboardLayout,
  layoutGrandStaff,
  layoutScore,
  layoutToSvg,
  parseScore,
  usesGrandStaffImage,
} from '../../packages/notation/src/index.ts';
import {
  answerViews,
  buildPack,
  escape,
  exampleHtml,
  exampleVisual,
  PACK_MARKER,
} from './pack.mjs';
import { fixtureCatalogue, fixtureMessages } from './fixture.ts';
import { recordReview } from './protocol.mjs';
import { paths, readJson, root } from './repository.mjs';
import { subsetSheet } from './subset-sheet.mjs';
import { auditBarMiddle } from './stage-two-oracle.mjs';

import { SAMPLE_SEEDS, seedItems } from './exercise-specs.ts';
import { validateContentExample } from '../validate-content-example.mjs';

const doubts = {
  schemaVersion: 1,
  entries: [
    {
      stufe: 1,
      quelle: { datei: 'fixture.md', abschnitt: 'A' },
      ids: ['m5-test.card'],
      zweifel: 'Offener Befund im Fixture',
    },
  ],
};

test('Prüfmappe der Fixture ist byteidentisch, scriptfrei und mit leerem kompatiblem Bogen', async () => {
  const options = {
    catalogue: fixtureCatalogue,
    messages: fixtureMessages,
    doubts,
    root,
    level: 1,
    unitId: 'm5-test.unit',
  };
  const first = await buildPack(options);
  assert.deepEqual(await buildPack(options), first);
  const html = first.files.get('m5-test.unit.html');
  for (const [file, text] of first.files)
    if (file.endsWith('.html')) assert.doesNotMatch(text, /<script\b/iu);
  assert.match(html, /&lt;script&gt;tag&lt;\/script&gt;/u);
  assert.match(html, /<svg\b/u);
  assert.match(html, /class="difference"/u);
  assert.match(html, /Full article content/u);
  assert.match(html, /Offener Befund im Fixture/u);
  assert.match(html, /90 BPM/u);
  const sheet = reviewSheetSchema.parse(JSON.parse(first.files.get('pruefbogen-stufe-1.json')));
  assert.equal(sheet.rows.length, 9);
  assert.ok(sheet.rows.every(({ result, remark }) => result === null && remark === ''));
  assert.equal(first.counts.examples, 8);
  const extended = await buildPack({ ...options, seeds: [1, 64] });
  assert.equal(extended.counts.examples, 2);
  assert.match(extended.files.get('m5-test.unit.html'), /data-example="[^"]+:64"/u);
  assert.equal(
    extended.files.get('pruefbogen-stufe-1.json'),
    first.files.get('pruefbogen-stufe-1.json'),
  );
});

test('zehn Stichproben aus beiden echten Prüfmappen stimmen mit direkter Generator- und Engineprüfung überein', async () => {
  const rng = createRng('m5-unabhaengige-stichprobe-v1');
  for (const level of [1, 2]) {
    const { files, counts } = await buildPack({
      catalogue,
      messages: contentMessages,
      doubts: { entries: [] },
      root,
      level,
    });
    const samples = [];
    for (const [file, html] of files) {
      if (!file.endsWith('.html') || file === 'index.html') continue;
      const matches = [...html.matchAll(/data-example="([^"]+)"/gu)];
      for (const [index, match] of matches.entries())
        samples.push({ id: match[1], markup: html.slice(match.index, matches[index + 1]?.index) });
    }
    assert.equal(samples.length, counts.examples);
    // Werkzeugbefund W: Auch freie Eingaben haben einen lesbaren Lösungstext.
    for (const [file, text] of files)
      if (file.endsWith('.html'))
        assert.doesNotMatch(text, /Unbekannte Antwort|Unknown answer/u, file);
    if (level === 1) {
      // Ansichten, die die App erst bei der Eingabe oder nach der Wertung zeigt.
      const html = (name) => files.get(`${name}.html`);
      assert.match(html('notation.l1.keyboard'), /class="keyboard"[^>]*>.*data-marked="1"/su);
      assert.match(html('notation.l1.keyboard'), /Eingabeklaviatur/u);
      assert.match(html('intervals.l1.first-qualities'), /Klaviatur zur Halbtonfrage/u);
      assert.match(html('notation.l1.keyboard'), /Lösungsbild nach Wertung/u);
      assert.match(html('aural.l1.pulse-rhythm'), /Ausschnitt 1 \(nach Wertung\)/u);
      assert.match(html('aural.l1.pitch-intervals'), /Notenbild nach Wertung/u);
    } else assertStageTwoViews(files, samples);
    for (let selection = 0; selection < 5; selection++) {
      const row = rng.pick(samples);
      samples.splice(samples.indexOf(row), 1);
      const [setId, index, seed] = row.id.split(':');
      const set = catalogue.exerciseSets.find((entry) => entry.id === setId);
      const spec = set.exercises[Number(index)].spec;
      const original = generateExercise(spec, createRng(Number(seed)));
      const retry = lessonReviewItem(
        { id: 'm5-independent-test', contentVersion: 1, exercises: [spec] },
        Number(seed),
        0,
      );
      const [first, repeated] = row.markup.split('<details class="retry">');
      assertProof(original, first);
      assertProof(retry, repeated);
    }
  }
  function assertProof(item, markup) {
    const derived = expectedAnswer(item);
    const result = evaluateExercise(item, derived);
    assert.ok(result.validAnswer && result.correct, item.type);
    assert.ok(markup.includes(`data-answer="${escape(result.expected)}"`));
    for (const locale of APP_LOCALES) {
      const feedback = exerciseFeedback(item, result, locale);
      for (const proof of [
        exercisePrompt(item, locale),
        answerLabel(item, result.expected, locale),
        ...item.choices.map((id) => choiceLabel(item, id, locale)),
        ...[1, 2, 3].map((level) => hintText(item, exerciseHints(item, level), locale)),
        feedback.title,
        feedback.message,
      ])
        assert.ok(markup.includes(escape(proof)), `${item.type} ${locale}: ${proof}`);
    }
  }
});

function assertStageTwoViews(files, samples) {
  const firstView = (predicate) => {
    for (const { id, markup } of samples) {
      const [setId, index, seed] = id.split(':');
      if (seed !== '1') continue;
      const { spec } = catalogue.exerciseSets.find((entry) => entry.id === setId).exercises[index];
      if (predicate(spec)) return { item: generateExercise(spec, createRng(1)), markup };
    }
    assert.fail('Spezifikation fehlt in der Mappe der Stufe 2');
  };
  const grand = firstView(
    (spec) => spec.type === 'KEY_FIND' && spec.params.presentation === 'grand-staff',
  );
  assert.ok(
    grand.markup.includes(
      `data-view="grand-staff">${layoutToSvg(layoutGrandStaff(grand.item.score))}`,
    ),
  );
  const twoStaves = catalogue.knowledgeCards
    .filter((card) => card.id.startsWith('notation.l2.clefs-registers.'))
    .flatMap((card) => card.examples)
    .map(({ score }) => parseScore(score))
    .find((score) => score.staves.length === 2);
  assert.ok(twoStaves);
  assert.ok(
    files
      .get('notation.l2.clefs-registers.html')
      .includes(layoutToSvg(layoutGrandStaff(twoStaves))),
  );

  for (const [type, solution] of [
    ['NOTE_PLACE', inputSolutionScore],
    ['INTERVAL_BUILD', inputSolutionScore],
    ['CHORD_BUILD', chordSolutionScore],
    ['SCALE_BUILD', scaleSolutionScore],
  ]) {
    const { item, markup } = firstView((spec) => spec.type === type);
    const image = layoutToSvg(layoutScore(solution(item), { endBarline: 'final' }));
    assert.ok(markup.includes(`data-view="solution"><div class="score">${image}`), type);
  }
  const completion = firstView(
    (spec) => spec.type === 'LISTENING_CHOICE' && spec.params.question === 'rhythm-completion',
  );
  for (const score of completion.item.candidates) {
    const cell = layoutToSvg(layoutScore(score, { endBarline: 'none', showTimeSignature: false }));
    assert.ok(
      completion.markup.includes(`data-view="listening-option"><div class="score">${cell}`),
    );
  }
}

test('Register belegt die verlangten Quelldateien und verweist auf reale Katalog-IDs', () => {
  const register = readJson(join(root, 'docs/quality/m5/offene-zweifel.json'));
  const allIds = new Set(
    Object.values(catalogue)
      .filter(Array.isArray)
      .flat()
      .map(({ id }) => id),
  );
  const sources = new Set(register.entries.map(({ quelle }) => quelle.datei));
  assert.equal(sources.size, 9);
  for (const row of register.entries) {
    assert.ok(
      row.ids.every((id) => allIds.has(id)),
      row.zweifel,
    );
    assert.ok(row.ids.length || row.zuordnung === 'unsicher');
  }
});

test('Bundle-Prüfung sperrt versehentlich kopierte Prüfmappe', (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'harmonia-review-bundle-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  writeFileSync(join(directory, 'prod.js'), 'console.log("app");');
  writeFileSync(join(directory, 'renamed.html'), `<meta name="${PACK_MARKER}">`);
  const result = spawnSync(process.execPath, ['tools/check-public-bundle.mjs', directory], {
    cwd: root,
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr.toString(), /Interne M5-Prüfmappe im öffentlichen Export/u);
});

test('Prüfmappe zeichnet Katalogbeispiele nach derselben Regel wie Einführung und Artikel', () => {
  const examples = [
    ...catalogue.knowledgeCards.flatMap((card) => card.examples),
    ...catalogue.knowledgeArticles.flatMap((article) =>
      article.sections.flatMap((section) => section.examples),
    ),
  ];
  const parts = examples.filter((example) => example.staffPresentation === 'parts');
  // Vier Kontrapunkt- und ein Prozessbeispiel (Stufe 5) sowie seit M5 N-BG3 Backbeat,
  // Streicher, Holzbläser und Partitur (Stufe 3), je als Karte und im Artikel. Seit M5 N-B4
  // zehn weitere aus Stufe 4: Akkolade, Sextakkord, Aussetzung, Teiltöne, Stimmabstand,
  // zwei Transpositionen, II–V–I, Leadsheet und Alberti-Bass.
  assert.equal(parts.length, 38);
  let grand = 0;
  for (const example of examples) {
    const score = parseScore(example.score);
    const html = exampleVisual(score, example.staffPresentation);
    // Ein gemeinsames Notenbild wie GrandStaffView beziehungsweise ScoreView in der App.
    assert.equal(html.match(/<svg\b/gu)?.length, 1, example.captionKey);
    const expected = usesGrandStaffImage(score, example.staffPresentation);
    assert.equal(html.includes('class="score grand-staff"'), expected, example.captionKey);
    if (expected) grand++;
  }
  assert.ok(grand > 0);
  for (const example of parts)
    assert.doesNotMatch(exampleVisual(parseScore(example.score), 'parts'), /grand-staff/u);
  const single = parseScore('treble | 4/4 | C4/1\nbass | 4/4 | r/1');
  assert.match(exampleVisual(single, undefined), /class="score grand-staff"/u);
  assert.doesNotMatch(exampleVisual(single, 'parts'), /grand-staff/u);
});

test('alle Katalog-Klaviaturen zeigen in App, Prüfmappe und Validierung dasselbe Lernbild', () => {
  const examples = [
    ...catalogue.knowledgeCards.flatMap(({ examples }) => examples),
    ...catalogue.knowledgeArticles.flatMap(({ sections }) =>
      sections.flatMap(({ examples }) => examples),
    ),
  ].filter(({ keyboard }) => keyboard);
  assert.ok(examples.some(({ score }) => parseScore(score).staves.length === 2));
  assert.ok(examples.some(({ score }) => parseScore(score).staves.length === 1));
  for (const example of examples) {
    const { score: source, keyboard, staffPresentation, pulse, captionKey } = example;
    const score = parseScore(source);
    // Diese Auswahl und Tastenliste verwenden LessonIntroduction, ArticleExample und KeyboardExample.
    const image = usesGrandStaffImage(score, staffPresentation, true) ? 'grand' : 'score';
    const { midi, outside } = keyboardExampleTargets(score, keyboard);
    assert.deepEqual(outside, [], captionKey);
    assert.deepEqual(
      validateContentExample(source, keyboard, pulse, staffPresentation),
      {
        image,
        midi,
      },
      captionKey,
    );
    const html = exampleHtml(example, { columns: () => [] }, '', captionKey);
    assert.equal(html.includes('data-view="grand-staff"'), image === 'grand', captionKey);
    assertReviewKeyboard(html, keyboard, midi, captionKey);
  }
});

test('alle 64 Prüfseeds der KEY_FIND-Sätze haben in App und Prüfmappe denselben Eingabeausschnitt', () => {
  let checked = 0;
  for (const set of catalogue.exerciseSets) {
    for (const { spec } of set.exercises) {
      if (spec.type !== 'KEY_FIND') continue;
      for (const seed of SAMPLE_SEEDS) {
        const { initial, retry } = seedItems(spec, seed);
        for (const item of [initial, retry]) {
          if (item.type !== 'KEY_FIND') continue;
          const range = keyFindKeyboardRange(item);
          const target = Number(expectedAnswer(item).slice('key:'.length));
          const legacyRange =
            item.keyboardRange ??
            (target >= 60 && target <= 76
              ? { first: 60, last: 76 }
              : target >= 48 && target <= 84
                ? { first: 48, last: 84 }
                : { first: 21, last: 108 });
          const label = `${set.id}:${seed}`;
          assert.deepEqual(range, legacyRange, label);
          const html = answerViews(item);
          assert.ok(html.includes(`Eingabeklaviatur ${range.first}–${range.last},`), label);
          assertReviewKeyboard(html, range, [target], label);
          checked++;
        }
      }
    }
  }
  assert.ok(checked >= 64);
});

function assertReviewKeyboard(html, range, midi, label) {
  const { keys } = keyboardLayout(range);
  const ordered = [...keys.filter(({ black }) => !black), ...keys.filter(({ black }) => black)];
  const keyboards = [...html.matchAll(/class="keyboard"[^>]*>(.*?)<\/svg>/gsu)];
  assert.equal(keyboards.length, APP_LOCALES.length, label);
  for (const [, keyboard] of keyboards) {
    const rects = [...keyboard.matchAll(/<rect\b[^>]*>/gu)];
    assert.equal(rects.length, ordered.length, label);
    assert.deepEqual(
      rects
        .flatMap(([rect], i) => (rect.includes('data-marked="1"') ? [ordered[i].midi] : []))
        .sort((a, b) => a - b),
      [...midi].sort((a, b) => a - b),
      label,
    );
  }
}

test('K2-Teilbogen behält die Originalzeilen und der Import weist veraltete Testwerte ab', async () => {
  const temp = mkdtempSync(join(tmpdir(), 'harmonia-k2-sheet-'));
  const logBytes = readFileSync(paths.log);
  const existing = JSON.parse(logBytes);
  try {
    copyFileSync(paths.log, join(temp, 'release-log.json'));
    const provisional = existing.provisionalReleases ?? [];
    for (const report of new Set([
      ...existing.entries.flatMap(({ reports }) => reports),
      ...provisional.flatMap(({ reports, decision }) => [...reports, decision]),
    ])) {
      mkdirSync(dirname(join(temp, report)), { recursive: true });
      copyFileSync(join(root, report), join(temp, report));
    }
    const report = 'docs/quality/m5/k2-import-test.md';
    writeFileSync(join(temp, report), 'Temporärer, synthetischer Importtest\n');
    const { files } = await buildPack({
      catalogue,
      messages: contentMessages,
      doubts,
      root,
      level: 2,
      font: '',
      seeds: [],
    });
    const data = readJson(join(root, 'docs/quality/m5/stufe-2/k2-nachpruefung.json'));
    const full = files.get('pruefbogen-stufe-2.json');
    const fullRows = new Map(JSON.parse(full).rows.map((row) => [row.id, row]));
    const selection = data.rows
      .filter(
        ({ class: classification, id }) => ['A', 'B'].includes(classification) && fullRows.has(id),
      )
      .map((row) => ({
        ...row,
        newFingerprint: fullRows.get(row.id).fingerprint,
      }));
    const subset = subsetSheet(full, selection);
    const sheet = JSON.parse(subset);
    assert.deepEqual(Object.keys(sheet), Object.keys(JSON.parse(full)));
    assert.equal(sheet.rows.length, selection.length);
    for (const row of sheet.rows)
      assert.ok(
        full.includes(
          JSON.stringify(row, null, 2)
            .split('\n')
            .map((line) => '    ' + line)
            .join('\n'),
        ),
      );
    Object.assign(sheet, {
      round: 'erst',
      reviewer: 'import-test',
      date: '2099-01-01',
      reports: [report],
    });
    for (const row of sheet.rows) {
      row.result = 'bestanden';
      row.remark = 'Synthetischer Importtest';
    }
    const log = readJson(join(temp, 'release-log.json'));
    const result = await recordReview(catalogue, contentMessages, log, temp, sheet);
    assert.equal(result.count, sheet.rows.length);
    assert.equal(result.log.entries.length, log.entries.length + result.count);
    const id = sheet.rows[0].id;
    sheet.rows[0].fingerprint = '0'.repeat(64);
    await assert.rejects(recordReview(catalogue, contentMessages, log, temp, sheet), {
      message: `Prüfbogen veraltet, unbekannt oder doppelt: ${id}`,
    });
    assert.ok(readFileSync(join(temp, 'release-log.json')).equals(logBytes));
    assert.ok(readFileSync(paths.log).equals(logBytes));
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test('Taktmitte im 4/4: Halbe und punktierte Halbe auf Zählzeit 2 sind zulässig, verdeckende Pausen und Synkopen nicht', () => {
  const audit = (source) => auditBarMiddle(parseScore(`treble | 4/4 | ${source}`));
  for (const allowed of [
    'G4/8. G4/16 G4/2.',
    'G4/8{3:2} G4/8{3:2} G4/8{3:2} G4/2.',
    'G4/4 G4/2 G4/4',
    'G4/2. G4/4',
    'G4/2 G4/2',
    'G4/4 G4/8 G4/8~ G4/2',
    'r/1',
  ])
    assert.deepEqual(audit(allowed), [], allowed);
  for (const [hidden, kind, startQuarter] of [
    ['G4/4 G4/8 r/4 G4/8 G4/4', 'rest', 1.5],
    ['G4/4 r/2 G4/4', 'rest', 1],
    ['G4/4 G4/8 G4/4 G4/8 G4/4', 'note', 1.5],
  ]) {
    const violations = audit(hidden);
    assert.equal(violations.length, 1, hidden);
    assert.equal(violations[0].kind, kind, hidden);
    assert.equal(violations[0].startQuarter, startQuarter, hidden);
  }
});
