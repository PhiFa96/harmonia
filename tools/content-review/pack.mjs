import { RELEASE_SCHEMA_VERSION } from '../../packages/content/src/release-log-schema.ts';
import { APP_LOCALES } from '../../packages/i18n/src/index.ts';
import {
  chordSolutionScore,
  feedbackMedia,
  formatPitch,
  inputSolutionScore,
  inputTarget,
  keyFindKeyboardRange,
  intervalReadingKeyboardRange,
  isAuralExercise,
  isIntervalReadingItem,
  pitchInputLabel,
  scaleSolutionScore,
  signatureNoteLabel,
  satbAnswer,
  satbScore,
  signatureSolutionScore,
} from '../../packages/exercises/src/index.ts';
import { notationSystem } from '../../packages/i18n/src/index.ts';
import {
  durationSymbolLayout,
  barlineSymbolLayout,
  keyboardExampleTargets,
  keyboardLabel,
  keyboardLayout,
  keyboardMidi,
  keyboardPitch,
  layoutGrandStaff,
  layoutScore,
  parseScore,
  scoreTimeline,
  usesGrandStaffImage,
} from '../../packages/notation/src/index.ts';
import { layoutToSvg } from '../../packages/notation/src/svg.ts';
import { authoredSpecs, DEFAULT_BPM, SAMPLE_SEEDS, sampleExercise } from './fingerprint.ts';
import { createProtocol } from './protocol.mjs';
import { microphoneExercise } from '../../packages/content/src/release-scope.ts';

import { exampleCue, taskCues } from './sound-cues.ts';

export const PACK_MARKER = 'harmonia-m5-private-review-pack';
export const PACK_SEEDS = SAMPLE_SEEDS.slice(0, 8);
const tags = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escape = (value) => String(value).replace(/[&<>"']/gu, (char) => tags[char]);
const inline = (value) => `<code>${escape(value)}</code>`;
const labels = ['Deutsch', 'English (US)', 'English (UK)'];

function columns(values) {
  return `<div class="columns">${values
    .map(
      (value, i) =>
        `<div lang="${APP_LOCALES[i]}"${i > 0 && values[1] !== values[2] ? ' class="difference"' : ''}>
    <span class="locale">${labels[i]}</span><div class="copy">${escape(value)}</div></div>`,
    )
    .join('')}</div>`;
}
const title = (record, translations) => columns(translations.columns(record.titleKey));
function scoreSvg(score, options) {
  return `<div class="score">${layoutToSvg(layoutScore(score, options))}</div>`;
}
function grandStaffSvg(score) {
  return `<div class="score grand-staff" data-view="grand-staff">${layoutToSvg(layoutGrandStaff(score))}</div>`;
}

function solutionScore(item, answer) {
  switch (item.type) {
    case 'VOICE_LEADING': {
      // Die Engine-Aussetzung ist eine mögliche Lösung; die App wertet nach Regeln, nicht gegen sie.
      const slices = answer === undefined ? undefined : satbAnswer(item, answer);
      return slices ? satbScore(slices, item.fifths) : undefined;
    }
    case 'NOTE_PLACE':
    case 'INTERVAL_BUILD':
      return inputSolutionScore(item);
    case 'SCALE_BUILD':
      return scaleSolutionScore(item);
    case 'KEYSIG_BUILD':
      return signatureSolutionScore(item);
    case 'CHORD_BUILD':
      return chordSolutionScore(item);
    default:
      return feedbackMedia(item).score;
  }
}
/**
 * Statische Nachbildung von KeyboardExample/PianoKeyboard aus derselben Layoutfunktion:
 * markierte Tasten aus dem Notenbild beziehungsweise der Zieltaste, Beschriftung je Sprache.
 */
function keyboardSvg(midi, range, { showOctaves = false } = {}) {
  const layout = keyboardLayout(range);
  const active = new Set(midi);
  const ordered = [
    ...layout.keys.filter((key) => !key.black),
    ...layout.keys.filter((key) => key.black),
  ];
  return `<div class="keyboards">${APP_LOCALES.map((locale, i) => {
    const keys = ordered
      .map((key) => {
        const marked = active.has(key.midi);
        const height = key.black ? layout.blackHeight : layout.height;
        const pitch = keyboardPitch(key.midi);
        const label = showOctaves
          ? keyboardLabel(pitch, notationSystem(locale))
          : signatureNoteLabel(pitch, locale);
        return `<rect x="${key.left}" width="${key.width}" height="${height}" fill="${marked ? '#154b89' : key.black ? '#192637' : '#ffffff'}" stroke="${marked ? '#ffffff' : '#4b546b'}" stroke-width="2"${marked ? ' data-marked="1"' : ''}/>${
          marked
            ? `<circle cx="${key.left + key.width / 2}" cy="${height - (key.black ? 24 : 40)}" r="8" fill="#ffffff"/>`
            : ''
        }${
          key.black
            ? ''
            : `<text x="${key.left + key.width / 2}" y="${height - 12}" text-anchor="middle" font-size="28" font-weight="bold" fill="${marked ? '#ffffff' : '#192637'}">${escape(label)}</text>`
        }`;
      })
      .join('');
    return `<figure lang="${locale}"><figcaption class="locale">${labels[i]}</figcaption><svg xmlns="http://www.w3.org/2000/svg" role="img" class="keyboard" viewBox="0 0 ${layout.width} ${layout.height}" width="${Math.min(layout.width, 640)}">${keys}</svg></figure>`;
  }).join('')}</div>`;
}

/** Ansichten, die die App erst nach der Wertung oder mit Hinweis 3 beziehungsweise als Eingabe zeigt. */
export function answerViews(item, answer) {
  const views = [];
  if (item.type === 'LISTENING_CHOICE' && !item.candidates)
    views.push(
      ...item.clips.map(
        (score, i) =>
          `<figure>${scoreSvg(
            score,
            item.question === 'rhythm-completion'
              ? { endBarline: 'none', showTimeSignature: false }
              : { endBarline: 'final' },
          )}<figcaption>Ausschnitt ${i + 1} (nach Wertung)</figcaption></figure>`,
      ),
    );
  if (isIntervalReadingItem(item) && item.question === 'semitones') {
    const range = intervalReadingKeyboardRange(item);
    views.push(
      `<figure>${keyboardSvg(keyboardExampleTargets(item.score, range).midi, range)}<figcaption>Klaviatur zur Halbtonfrage</figcaption></figure>`,
    );
  }
  if (item.type === 'KEY_FIND') {
    const range = keyFindKeyboardRange(item);
    views.push(
      `<figure>${keyboardSvg([keyboardMidi(inputTarget(item))], range)}<figcaption>Eingabeklaviatur ${range.first}–${range.last}, markiert: Zieltaste der Korrekturansicht</figcaption></figure>`,
    );
  }
  if (
    'score' in item &&
    isAuralExercise(item) &&
    item.type !== 'LISTENING_CHOICE' &&
    !['RHYTHM_TAP', 'SIGHT_SING', 'SING_INTERVAL', 'CHOIR_PART'].includes(item.type)
  )
    views.push(
      `<figure>${scoreSvg(item.score, { endBarline: 'final' })}<figcaption>Notenbild nach Wertung</figcaption></figure>`,
    );
  const solution = solutionScore(item, answer);
  if (solution)
    views.push(
      item.type === 'VOICE_LEADING'
        ? `<figure data-view="solution">${scoreSvg(solution, { endBarline: 'final' })}<figcaption>Engine-Aussetzung (eine mögliche Lösung) nach Wertung</figcaption></figure>`
        : `<figure data-view="solution">${scoreSvg(solution, { endBarline: 'final' })}<figcaption>Lösungsbild nach Wertung</figcaption></figure>`,
    );
  return views.length ? `<h5>Ansichten nach Wertung und Eingabe</h5>${views.join('')}` : '';
}

function timeline({ role, bpm, tones, durationSeconds, incomplete }) {
  if (incomplete) return `<p>${role}: unvollständiges Notenbild ohne abspielbare Partitur.</p>`;
  return `<details><summary>${role} · ${bpm} BPM · ${durationSeconds.toFixed(3)} s</summary>
  <table><thead><tr><th>Einsatz (s)</th><th>Dauer (s)</th><th>Tonhöhe</th>${labels.map((label) => `<th>${label}</th>`).join('')}</tr></thead>
  <tbody>${tones
    .map(
      ({ pitch, onsetSeconds, durationSeconds: length }) => `<tr>
  <td>${onsetSeconds.toFixed(3)}</td><td>${length.toFixed(3)}</td><td>${escape(formatPitch(pitch))}</td>
  ${APP_LOCALES.map((locale) => `<td lang="${locale}">${escape(pitchInputLabel(pitch, locale))}</td>`).join('')}</tr>`,
    )
    .join('')}</tbody></table></details>`;
}

/**
 * Gleiche Darstellungsregel wie LessonIntroduction/ArticleExample: begrenztes großes Lernbild
 * (GrandStaffView) oder allgemeiner Notensatz (ScoreView mit Schlussstrich).
 */
export function exampleVisual(score, staffPresentation, keyboard) {
  return usesGrandStaffImage(score, staffPresentation, Boolean(keyboard))
    ? grandStaffSvg(score)
    : scoreSvg(score, { endBarline: 'final' });
}

export function exampleHtml(example, translations, audio, id) {
  const score = parseScore(example.score);
  const bpm = example.pulse?.bpm ?? DEFAULT_BPM;
  const visual = exampleVisual(score, example.staffPresentation, example.keyboard);
  const keyboard = example.keyboard
    ? keyboardSvg(keyboardExampleTargets(score, example.keyboard).midi, example.keyboard, {
        showOctaves: example.keyboard.showOctaves ?? false,
      })
    : '';
  return `<figure data-example-source="${escape(id)}">${keyboard}${visual}<figcaption>${columns(translations.columns(example.captionKey))}</figcaption>
  ${timeline({ role: example.pulse ? 'Partiturquelle des Pulsbeispiels' : 'Notenbeispiel', bpm, ...scoreTimeline(score, { bpm }) })}
  ${audio}
  <details><summary>Quelle und Parameter</summary><pre>${escape(JSON.stringify(example, null, 2))}</pre></details></figure><!-- Ende des Beispiels -->`;
}

function questionImages(item) {
  if (item.type === 'KEY_FIND' && item.presentation === 'step')
    return keyboardSvg(
      [keyboardMidi(item.score.staves[0].measures[0].voices[0].events[0].pitch)],
      keyFindKeyboardRange(item),
    );
  if (item.type === 'LISTENING_CHOICE')
    return [
      ...(item.promptScore ? [scoreSvg(item.promptScore, { endBarline: 'none' })] : []),
      ...(item.candidates ?? []).map(
        (score, i) =>
          `<figure data-view="listening-option">${scoreSvg(
            score,
            item.question === 'rhythm-completion'
              ? { endBarline: 'none', showTimeSignature: false }
              : { endBarline: 'final' },
          )}<figcaption>${i + 1}</figcaption></figure>`,
      ),
    ].join('');
  if (item.type === 'KEY_FIND' && item.presentation === 'grand-staff')
    return grandStaffSvg(item.score);
  if (item.type === 'CONTEXT_CHOICE')
    return item.source.kind === 'score' ? scoreSvg(item.source.score, { endBarline: 'final' }) : '';
  if (item.type === 'KNOWLEDGE_MC') {
    if (item.barlineGlyph) return layoutToSvg(barlineSymbolLayout(item.barlineGlyph));
    if (item.presentation === 'symbol' && 'duration' in item.fact)
      return layoutToSvg(
        durationSymbolLayout(item.fact.duration, item.fact.topic === 'rests' ? 'rest' : 'note'),
      );
    if (item.gap)
      return `<div class="symbols">${item.gap.events
        .map(({ kind, duration }) => layoutToSvg(durationSymbolLayout(duration, kind)))
        .join('')}<span>?</span></div>`;
  }
  if (
    !('score' in item) ||
    (item.type === 'NOTE_NAME' && item.presentation === 'octave-name') ||
    (item.type === 'KEY_FIND' && item.presentation === 'name') ||
    (item.type === 'RHYTHM_TAP' && item.presentation === 'pulse') ||
    (isAuralExercise(item) &&
      !['RHYTHM_TAP', 'SIGHT_SING', 'SING_INTERVAL', 'CHOIR_PART'].includes(item.type))
  )
    return '';
  return scoreSvg(item.score, { endBarline: 'final' });
}

function task(evidence, audio, phase) {
  const { item, answer, options, text, sound } = evidence;
  return `<div class="question" data-phase="${phase}">${questionImages(item)}
  ${answerViews(item, answer)}
  ${columns(text.map((locale) => locale.prompt))}
  ${text.some((locale) => locale.context) ? columns(text.map((locale) => locale.context)) : ''}
  ${sound
    .map((entry) =>
      timeline(
        item.type === 'LISTENING_CHOICE'
          ? entry
          : {
              ...entry,
              role:
                entry.role === 'Frage'
                  ? 'Partiturquelle der Aufgabe'
                  : 'Partiturquelle der Erklärung',
            },
      ),
    )
    .join('')}
  ${audio}
  <h5>Optionen</h5>
  ${
    options.length
      ? `<ol>${options.map((option, i) => `<li>${inline(option)}${columns(text.map((locale) => locale.options[i]))}</li>`).join('')}</ol>`
      : '<p>Freie oder interaktive Eingabe.</p>'
  }
  <h5>Engine-Lösung <code data-answer="${escape(answer)}">${escape(answer)}</code></h5>
  ${columns(text.map((locale) => locale.solution))}
  <h5>Hinweise</h5><ol>${evidence.hints
    .map((_, i) => `<li>${columns(text.map((locale) => locale.hints[i]))}</li>`)
    .join('')}</ol>
  <h5>Erklärung</h5>${columns(text.map((locale) => `${locale.explanation.title}\n${locale.explanation.message}`))}
  </div><!-- Ende der Aufgabenansicht -->`;
}

function exampleTask(setId, index, spec, seed, audio) {
  const { initial, retry } = sampleExercise(spec, seed);
  return `<details class="task" data-example="${escape(`${setId}:${index}:${seed}`)}"><summary>Seed ${seed}</summary>
  ${task(initial, audio(setId, `s${index + 1}-seed${seed}-erst`, taskCues(initial.item), seed), 'erst')}<details class="retry"><summary>Fehlerwiederholung</summary>
  ${'unavailable' in retry ? `<p>${escape(retry.unavailable)}</p>` : task(retry, audio(setId, `s${index + 1}-seed${seed}-wiederholung`, taskCues(retry.item), seed), 'wiederholung')}</details></details>`;
}

function document(heading, text, font) {
  return `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="${PACK_MARKER}" content="1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src data:; media-src 'self' file:">
<title>${escape(heading)}</title>
<style>
${font ? `@font-face{font-family:Bravura;src:url('data:font/woff2;base64,${font}') format('woff2')}` : ''}
:root{color-scheme:light;font:16px/1.5 system-ui;color:#192637;background:#f2f5f8}
body{max-width:90rem;margin:auto;padding:1.75rem}a{color:#154b89}
h1,h2,h3,h4,h5{line-height:1.28;margin:1.1em 0 .45em}h5{font-size:1rem}
section,article,.question,figure{padding:.8rem;margin:.75rem 0;background:white;border:1px solid #ced9e4;border-radius:.4rem}
.columns{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem;margin:.4rem 0}
.columns>div{border:1px solid #ced9e4;border-radius:.25rem;padding:.45rem;background:#fff}
.columns>.difference{background:#fff3cb;border-color:#bf8b17}
.locale{font-size:.77rem;font-weight:bold;color:#4b546b}.copy{white-space:pre-wrap;overflow-wrap:anywhere}
.score{overflow:auto}.keyboards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem}.keyboards svg{max-width:100%;height:auto}.symbols{display:flex;align-items:center;gap:1rem}code,pre{overflow-wrap:anywhere;white-space:pre-wrap}
details{margin:.5rem 0}summary{cursor:pointer;font-weight:600}
table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:.3rem;border-bottom:1px solid #ced9e4}
@media (max-width:580px){body{padding:.5rem}.columns>div{padding:.2rem}.columns{font-size:.86rem;gap:.2rem}}
</style></head><body><main><h1>${escape(heading)}</h1>${text}</main></body></html>\n`;
}

/** Einheiten, deren Lektionen eine Mikrofonaufgabe enthalten (ADR 0088/0089). */
export function microphoneUnits(catalogue) {
  const sets = new Map(catalogue.exerciseSets.map((set) => [set.id, set]));
  return new Set(
    catalogue.lessons
      .filter((lesson) =>
        lesson.exerciseSetIds.some((id) =>
          sets.get(id)?.exercises.some(({ spec }) => microphoneExercise(spec.type)),
        ),
      )
      .map((lesson) => lesson.unitId),
  );
}

export async function buildPack({
  catalogue,
  messages,
  doubts,
  root,
  level,
  unitId,
  font,
  seeds = PACK_SEEDS,
  soundIndex,
  soundPrefix = 'klang',
}) {
  const protocol = createProtocol(
    catalogue,
    messages,
    { schemaVersion: RELEASE_SCHEMA_VERSION, entries: [] },
    root,
  );
  const { translations } = protocol;
  const levels = new Set(
    catalogue.levels.filter((entry) => entry.number === level).map((entry) => entry.id),
  );
  // ADR 0089: Einheiten mit Mikrofonaufgaben (derzeit nur `aural.l4.choir`) gehören nicht zum
  // M5-Prüfumfang; sie bleiben als Entwurf im Katalog und kehren mit einem Mikrofon-Release zurück.
  const excludedUnits = microphoneUnits(catalogue);
  const units = catalogue.units.filter(
    (unit) =>
      levels.has(unit.levelId) && !excludedUnits.has(unit.id) && (!unitId || unit.id === unitId),
  );
  if (!units.length)
    throw new Error(`Keine Einheit für Stufe ${level}${unitId ? ` mit ID ${unitId}` : ''}`);
  const unitIds = new Set(units.map((unit) => unit.id));
  const lessons = catalogue.lessons.filter((lesson) => unitIds.has(lesson.unitId));
  const scope = protocol.closure([...units, ...lessons].map(({ id }) => id));
  if (scope.problems.length) throw new Error(scope.problems.join('\n'));
  const byId = new Map();
  for (const id of [...scope.references.keys()].sort())
    byId.set(id, await protocol.subject(scope.references.get(id)));

  const soundJobs = new Map();
  let pageName = 'index.html';
  function audio(recordId, token, cues, seed = null) {
    return cues
      .map((cue, index) => {
        const row = byId.get(recordId);
        const key = `m5-klang-${row.id}-${token}-${index + 1}-${row.fingerprint}`;
        if (!soundJobs.has(key))
          soundJobs.set(key, {
            key,
            recordId: row.id,
            kind: row.kind,
            fingerprint: row.fingerprint,
            token,
            cue,
            seed,
            page: pageName,
          });
        const entry = soundIndex?.[key];
        if (!entry) return '';
        return `<section id="${escape(key)}"><p>${escape(cue.role)} · ${escape(entry.result)} · ${escape(entry.reason)}</p>
      <audio controls preload="none" src="${escape(soundPrefix + '/' + entry.file)}"></audio>
      <details><summary>Messwerte</summary><p>${entry.durationSeconds.toFixed(3)} s · Spitze ${entry.levels.peakDbfs ?? '−∞'} dBFS · RMS ${entry.levels.rmsDbfs ?? '−∞'} dBFS ·
      ${entry.checkedPitch} einzeln geprüfte Tonhöhen bei ${entry.onsets} erwarteten Einsätzen</p>
      ${
        entry.issues.length
          ? `<ul>${entry.issues
              .map(
                ({ kind, ...value }) =>
                  `<li>${escape(kind)} · ${inline(JSON.stringify(value))}</li>`,
              )
              .join('')}</ul>`
          : ''
      }
      <p><a href="${escape(soundPrefix + '/' + entry.analysis)}">Vollständige Messwerte (JSON)</a></p></details></section>`;
      })
      .join('');
  }

  function doubtList(entries) {
    return entries.length
      ? `<ul class="doubts">${entries
          .map(
            (doubt) => `<li>${escape(doubt.zweifel)}
    <small> · ${escape(doubt.quelle.datei)} · ${escape(doubt.quelle.abschnitt)}${doubt.zuordnung === 'unsicher' ? ' · Zuordnung unsicher' : ''}</small>
    </li>`,
          )
          .join('')}</ul>`
      : '';
  }
  function meta(record) {
    const row = byId.get(record.id);
    return `<p data-record="${escape(row.id)}">${inline(row.id)} · v${row.contentVersion}<br>SHA-256 ${inline(row.fingerprint)}</p>
    ${doubtList(doubts.entries.filter((doubt) => doubt.ids.includes(record.id)))}`;
  }
  function recordExample(record, example, token) {
    return exampleHtml(
      example,
      translations,
      audio(record.id, token, [exampleCue(example)]),
      `${record.id}:${token}`,
    );
  }
  function cardHtml(card) {
    return `<article><h4>Einführungskarte</h4>${title(card, translations)}${meta(card)}
    ${columns(translations.columns(card.bodyKey))}
    ${card.examples.map((example, i) => recordExample(card, example, `beispiel${i + 1}`)).join('')}</article>`;
  }
  function articleHtml(article) {
    return `<article><h3>Wissensartikel</h3>${title(article, translations)}${meta(article)}
    ${article.sections
      .map(
        (section, sectionIndex) => `<section>${columns(translations.columns(section.headingKey))}
    ${columns(translations.columns(section.bodyKey))}
    ${section.examples.map((example, i) => recordExample(article, example, `abschnitt${sectionIndex + 1}-beispiel${i + 1}`)).join('')}</section>`,
      )
      .join('')}</article>`;
  }
  function skillLabel(skill) {
    return `<div>${inline(skill.id)}${title(skill, translations)}</div>`;
  }
  function graph(id) {
    const skill = protocol.index.get(id).record;
    const prerequisites = skill.prerequisites.map((id) => protocol.index.get(id).record);
    const successors = catalogue.skills.filter((candidate) => candidate.prerequisites.includes(id));
    return `<article>${title(skill, translations)}${meta(skill)}
    <h4>Voraussetzungen</h4>${prerequisites.map(skillLabel).join('') || '<p>Keine</p>'}
    <h4>Nachfolger</h4>${successors.map(skillLabel).join('') || '<p>Keine</p>'}</article>`;
  }
  function lessonHtml(lesson) {
    const tasks = authoredSpecs(catalogue, lesson);
    return `<section><h2>Lektion</h2>${title(lesson, translations)}${meta(lesson)}
    ${lesson.introductionCardIds.map((id) => cardHtml(protocol.index.get(id).record)).join('')}
    ${lesson.exerciseSetIds
      .map((id) => {
        const set = protocol.index.get(id).record;
        return `<article><h3>Übungssatz</h3>${title(set, translations)}${meta(set)}
      ${tasks
        .filter((entry) => entry.setId === id)
        .map(
          ({ index, spec, count }) =>
            `<section><h4>${escape(spec.type)} · Spezifikation ${index + 1} · ${count} im Übungssatz</h4>
        ${seeds.map((seed) => exampleTask(id, index, spec, seed, audio)).join('')}</section>`,
        )
        .join('')}</article>`;
      })
      .join('')}</section>`;
  }
  const byKind = (kind) => [...scope.references.values()].filter((row) => row.kind === kind);
  const files = new Map();
  for (const unit of units) {
    pageName = `${unit.id}.html`;
    const unitLessons = lessons.filter((lesson) => lesson.unitId === unit.id);
    const unitArticles = [...new Set(unitLessons.flatMap(protocol.articlesFor))];
    const skills = [...new Set(unitLessons.flatMap((lesson) => lesson.skillIds))];
    files.set(
      `${unit.id}.html`,
      document(
        `Stufe ${level} · ${unit.id}`,
        `<p><a href="index.html">Übersicht</a></p>${title(unit, translations)}${meta(unit)}
      <section><h2>Fähigkeitsgraph</h2>${skills.map(graph).join('')}</section>
      ${unitLessons.map(lessonHtml).join('')}${unitArticles.map(articleHtml).join('')}`,
        font,
      ),
    );
  }
  const rows = [...byId.values()].map((row) => ({ ...row, result: null, remark: '' }));
  const counts = {
    units: units.length,
    lessons: lessons.length,
    specifications: lessons.reduce(
      (count, lesson) => count + authoredSpecs(catalogue, lesson).length,
      0,
    ),
    examples: 0,
    cards: byKind('knowledgeCards').length,
    articles: byKind('knowledgeArticles').length,
    rows: rows.length,
    excludedUnits: catalogue.units
      .filter((unit) => levels.has(unit.levelId) && excludedUnits.has(unit.id))
      .map((unit) => unit.id),
  };
  counts.examples = counts.specifications * seeds.length;
  const sheetName = `pruefbogen-stufe-${level}.json`;
  const sheet = {
    schemaVersion: RELEASE_SCHEMA_VERSION,
    round: null,
    reviewer: '',
    date: null,
    reports: [],
    rows,
  };
  files.set(sheetName, JSON.stringify(sheet, null, 2) + '\n');

  const shown = new Set([
    ...units.map((unit) => unit.id),
    ...lessons.flatMap((lesson) => [
      lesson.id,
      ...lesson.skillIds,
      ...lesson.introductionCardIds,
      ...lesson.exerciseSetIds,
      ...protocol.articlesFor(lesson).map((article) => article.id),
    ]),
  ]);
  const indirect = [...scope.references.values()].filter(({ record }) => !shown.has(record.id));
  pageName = 'index.html';
  const indirectHtml = indirect
    .map(({ kind, record }) =>
      kind === 'knowledgeCards'
        ? cardHtml(record)
        : kind === 'knowledgeArticles'
          ? articleHtml(record)
          : `<article>${title(record, translations)}${meta(record)}</article>`,
    )
    .join('');
  const rankedSounds = [...soundJobs.values()].flatMap((job) =>
    soundIndex?.[job.key] ? [{ job, analysis: soundIndex[job.key] }] : [],
  );
  const countsByResult = ['ok', 'befund', 'nicht prüfbar'].map(
    (state) =>
      `${state} ${rankedSounds.filter(({ analysis }) => analysis.result === state).length}`,
  );
  const summary = rankedSounds.length
    ? `
    <h2>Klangbelege</h2><p>${countsByResult.join(' · ')} · <a href="${escape(soundPrefix)}/hoerliste-stufe-${level}.json">Hörliste für M6</a></p>
    <details><summary>Alle Messbefunde</summary><table><thead><tr><th>Datensatz und Klang</th><th>Art</th><th>Messwert</th></tr></thead><tbody>
    ${rankedSounds
      .flatMap(({ job, analysis }) =>
        analysis.issues.map(
          ({ kind, ...value }) =>
            `<tr><td><a href="${escape(job.page)}#${escape(job.key)}">${escape(job.recordId)} · ${escape(job.token)} · ${escape(job.cue.role)}</a></td><td>${escape(kind)}</td><td>${inline(JSON.stringify(value))}</td></tr>`,
        ),
      )
      .join('')}</tbody></table></details>`
    : '';
  files.set(
    'index.html',
    document(
      `Prüfmappe · Stufe ${level}`,
      `
    <p><a href="${sheetName}">Prüfbogen herunterladen</a>. Gelb markiert Unterschiede zwischen en-US und en-GB.</p>
    <ul>${units.map((unit) => `<li><a href="${unit.id}.html">${escape(translations.columns(unit.titleKey)[0])}</a> ${inline(unit.id)}</li>`).join('')}</ul>
    ${counts.excludedUnits.length ? `<p>Nicht im Prüfumfang (Mikrofonaufgaben, ADR 0089): ${counts.excludedUnits.map(inline).join(', ')}</p>` : ''}
    ${summary}
    <h2>Weitere Abhängigkeiten</h2>${indirectHtml}
    <h2>Quellenbefunde ohne Zuordnung in dieser Mappe</h2>${doubtList(
      doubts.entries.filter(
        (entry) =>
          (!entry.stufe || entry.stufe === level) &&
          !entry.ids.some((id) => scope.references.has(id)),
      ),
    )}
    <details><summary>Alle Prüfwerte (${rows.length})</summary><ul>${rows
      .map((row) => `<li>${inline(row.id)} · ${inline(row.fingerprint)}</li>`)
      .join('')}</ul></details>`,
      font,
    ),
  );
  return { files, counts, soundJobs };
}
