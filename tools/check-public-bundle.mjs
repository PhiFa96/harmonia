import { CERTIFICATE_REVIEW_MESSAGES } from '../packages/i18n/src/certificate-review.ts';
import { AI_REVIEW_MESSAGES } from '../packages/i18n/src/ai-act-review.ts';
import { LICENSE_MESSAGES } from '../packages/i18n/src/school-license.ts';
import { QUIZ_MESSAGES } from '../packages/i18n/src/school-quiz.ts';
// Prüft den tatsächlichen Produktions-Export, einschließlich escapeter JavaScript-Strings.
import { closeSync, openSync, readdirSync, readFileSync, readSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';
import { catalogue } from '../packages/content/src/authoring.ts';
import { publicCatalogue, textAt, textKeys, COLLECTIONS } from '../packages/content/src/index.ts';
import { contentMessages } from '../packages/i18n/src/authoring-content-messages.ts';
import { RESOURCES } from '../packages/i18n/src/index.ts';
import historyDraft from '../packages/i18n/src/history-journey-draft.json' with { type: 'json' };
import { historyJourneyMessages } from '../packages/i18n/src/history-journey-draft.ts';
import { createHistoryJourneyText } from '../packages/i18n/src/history-journey-text.ts';
import { pieceMessages } from '../packages/i18n/src/pieces-draft.ts';
import { pieces } from '../packages/content/src/pieces-draft.ts';
import { pieces as publishedPieces } from '../packages/content/src/pieces-published.ts';
import { historyStops } from '../packages/content/src/history-journey-draft.ts';
import { SCHOOL_DRAFT_MESSAGES } from '../packages/i18n/src/school-draft.ts';
import { ASSIGNMENT_MESSAGES } from '../packages/i18n/src/school-assignments.ts';
import { CERTIFICATE_DRAFT_MESSAGES } from '../packages/i18n/src/certificate-draft.ts';
import levelFiveDraft from '../packages/i18n/src/messages/level-five-exercise.json' with { type: 'json' };

import { SOUND_MARKER } from './content-review/sound-marker.mjs';

const directory = resolve(process.argv[2] ?? 'apps/mobile/dist');
const published = publicCatalogue(catalogue);
const allowedKeys = new Set(textKeys(published));
const allowedTexts = new Set();
// Diese beiden Qualitätsnamen werden unabhängig vom Kursinhalt bereits von der
// öffentlichen P3.13-Akkord-Engine für freie Übungen ausgeliefert.
for (const term of ['Mollseptakkord', 'Dominantseptakkord']) allowedTexts.add(term);
// Allgemeine UI-/Glossarbegriffe sind schon öffentlich (z. B. „Dreiklänge“).
// Die Standard-Ressourcen laden nur veröffentlichte Inhaltstexte, niemals Authoring-Daten.
const resources = [RESOURCES];
while (resources.length > 0) {
  const value = resources.pop();
  if (typeof value === 'string') allowedTexts.add(value);
  else if (value && typeof value === 'object') resources.push(...Object.values(value));
}
for (const content of Object.values(contentMessages))
  for (const key of allowedKeys) allowedTexts.add(textAt({ content }, key));
const forbidden = new Map();
for (const [locale, messages] of Object.entries(CERTIFICATE_REVIEW_MESSAGES))
  for (const [key, text] of Object.entries(messages))
    if (!allowedTexts.has(text)) forbidden.set(text, `P4.18 review ${locale}.${key}`);
forbidden.set(
  'official-explorer-2026-07-27; direct-eur-lex-pending',
  'P4.17 internal legal inventory',
);
for (const [locale, messages] of Object.entries(AI_REVIEW_MESSAGES))
  for (const [key, text] of Object.entries(messages))
    if (!allowedTexts.has(text)) forbidden.set(text, `P4.17 ${locale}.${key}`);
forbidden.set('license_invoices', 'P4.16 private invoices');
for (const [locale, messages] of Object.entries(LICENSE_MESSAGES))
  for (const [key, text] of Object.entries(messages))
    if (text.trim() && !allowedTexts.has(text)) forbidden.set(text, `P4.16 ${locale}.${key}`);
forbidden.set('quiz_material', 'P4.15 private quiz material');
for (const [locale, messages] of Object.entries(QUIZ_MESSAGES))
  for (const [key, text] of Object.entries(messages))
    if (text.trim() && !allowedTexts.has(text)) forbidden.set(text, `P4.15 ${locale}.${key}`);
forbidden.set('assignment_material', 'P4.14 private material');
for (const [locale, messages] of Object.entries(ASSIGNMENT_MESSAGES))
  for (const [key, text] of Object.entries(messages))
    if (text.trim() && !allowedTexts.has(text)) forbidden.set(text, `P4.14 ${locale}.${key}`);
forbidden.set('school_draft', 'P4.13 local schema');
for (const [locale, messages] of Object.entries(SCHOOL_DRAFT_MESSAGES))
  for (const [key, text] of Object.entries(messages))
    if (text.trim() && !allowedTexts.has(text)) forbidden.set(text, `P4.13 ${locale}.${key}`);
for (const id of ['certificate-draft-1', 'certificate-draft-2']) forbidden.set(id, `P4.18 ${id}`);
for (const [locale, messages] of Object.entries(CERTIFICATE_DRAFT_MESSAGES))
  for (const [key, text] of Object.entries(messages))
    if (!allowedTexts.has(text)) forbidden.set(text, `P4.18 ${locale}.${key}`);
for (const collection of COLLECTIONS)
  for (const record of catalogue[collection])
    if (record.status !== 'freigegeben') forbidden.set(record.id, record.id);
for (const key of textKeys(catalogue))
  if (!allowedKeys.has(key))
    for (const content of Object.values(contentMessages)) {
      const text = textAt({ content }, key);
      if (text && !allowedTexts.has(text)) forbidden.set(text, key);
    }
for (const [locale, stories] of Object.entries(historyDraft))
  for (const [era, copy] of Object.entries(stories))
    for (const [field, value] of Object.entries(copy))
      for (const text of Array.isArray(value) ? value : [value])
        if (typeof text === 'string' && text.trim() && !allowedTexts.has(text))
          forbidden.set(text, `P4.12 ${locale}.${era}.${field}`);
// A build could contain already-rendered copy without retaining its raw glossary
// references. Check those complete values as well, in all three resolved locales.
for (const [locale, stories] of Object.entries(historyJourneyMessages)) {
  const translate = createHistoryJourneyText(locale, historyJourneyMessages);
  for (const era of Object.keys(stories))
    for (const [field, value] of Object.entries(translate(era)))
      for (const text of Array.isArray(value) ? value : [value])
        if (text.trim() && !allowedTexts.has(text))
          forbidden.set(text, `P4.12 rendered ${locale}.${era}.${field}`);
}
// A shared approved score may legitimately be present independently of a draft.
const publicScores = new Set([
  ...published.knowledgeCards.flatMap((card) => card.examples.map((example) => example.score)),
  ...published.knowledgeArticles.flatMap((article) =>
    article.sections.flatMap((section) => section.examples.map((example) => example.score)),
  ),
]);
for (const stop of historyStops)
  for (const field of ['sceneScore', 'listeningScore'])
    if (!publicScores.has(stop[field])) forbidden.set(stop[field], `P4.12 ${stop.id}.${field}`);
// Musikstücke (ADR 0097): Texte und Noten bleiben bis zur Freigabe außerhalb des Exports.
for (const piece of pieces.filter(({ id }) => !publishedPieces.some((entry) => entry.id === id))) {
  if (!publicScores.has(piece.score)) forbidden.set(piece.score, `Stück ${piece.id}`);
  for (const [locale, messages] of Object.entries(pieceMessages))
    for (const [field, text] of Object.entries(messages.pieces?.[piece.id] ?? {}))
      if (!allowedTexts.has(text)) forbidden.set(text, `Stück ${locale}.${piece.id}.${field}`);
}
const files = [];
// P4.19 teaching prompts are draft content too, even though Node's authoring
// tools load them as exercise messages. Metro removes them from production.
for (const [locale, messages] of Object.entries(levelFiveDraft))
  for (const [key, value] of Object.entries(messages))
    if (
      /^(contextQuestion_|contextHint[12]_|contextExplain_|knowledgeHistoryDefinition_|levelFive(Saving|Saved|Empty|Memory|Resume|Discard|Reload|Outdated|Conflict|LoadError|SaveError)$)/.test(
        key,
      )
    )
      forbidden.set(value, `P4.19 ${locale}.${key}`);
const privatePackMarker = 'harmonia-m5-private-review-pack';
forbidden.set(privatePackMarker, 'M5-Prüfmappe');
forbidden.set(SOUND_MARKER, 'M5-Klangbeleg');
function soundMarkerInHeader(file) {
  const descriptor = openSync(file, 'r');
  try {
    const header = Buffer.alloc(512);
    const bytes = readSync(descriptor, header, 0, header.length, 0);
    return header.subarray(0, bytes).includes(SOUND_MARKER);
  } finally {
    closeSync(descriptor);
  }
}
function visit(path) {
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    const full = resolve(path, entry.name);
    if (entry.isDirectory()) visit(full);
    else if (entry.isFile()) {
      if (
        /^m5-klang-.+\.(?:wav|flac|json)$/iu.test(entry.name) ||
        /^(?:klang-index|hoerliste-stufe-[12])\.json$/u.test(entry.name) ||
        (/\.(?:wav|flac)$/iu.test(entry.name) && soundMarkerInHeader(full))
      )
        throw new Error(`Interner M5-Klangbeleg im öffentlichen Export: ${full}`);
      if (
        /^pruefbogen-stufe-[12]\.json$/u.test(entry.name) ||
        (/\.html?$/iu.test(entry.name) && readFileSync(full, 'utf8').includes(privatePackMarker))
      )
        throw new Error(`Interne M5-Prüfmappe im öffentlichen Export: ${full}`);
      if (entry.name.endsWith('.js')) files.push(full);
    }
  }
}
visit(directory);
if (files.length === 0)
  throw new Error('Kein JavaScript-Bundle gefunden. Zuerst den Produktions-Export bauen.');
for (const file of files) {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    false,
    ts.ScriptKind.JS,
  );
  const nodes = [source];
  while (nodes.length > 0) {
    const node = nodes.pop();
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const key = forbidden.get(node.text);
      if (key) throw new Error(`Entwurfsinhalt im öffentlichen Bundle gefunden: ${key}`);
    }
    ts.forEachChild(node, (child) => {
      nodes.push(child);
    });
  }
}
console.log(
  `Öffentlichen Export geprüft: ${files.length} JavaScript-Dateien ohne unveröffentlichte Katalog-IDs oder Inhaltstexte.`,
);
