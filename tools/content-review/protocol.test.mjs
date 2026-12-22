import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createContentI18n } from '../../packages/i18n/src/index.ts';
import { generateExercise } from '../../packages/exercises/src/index.ts';
import { COLLECTIONS, parseCatalogue, publicCatalogue } from '../../packages/content/src/index.ts';
import { updateCatalogueStatuses } from './catalogue-status.mjs';
import { createFingerprints, reviewText } from './fingerprint.ts';
import { fixtureCatalogue, fixtureMessages } from './fixture.ts';
import { createProtocol, prepareRelease, recordReview, withStatus } from './protocol.mjs';
import { writeTransaction } from './repository.mjs';
import { validateContentExample } from '../validate-content-example.mjs';

const empty = { schemaVersion: 2, entries: [] };
const report = 'docs/quality/m5/fixture.md';
const scope = ['m5-test.lesson'];
const validate = (input) =>
  parseCatalogue(input, {
    messages: Object.fromEntries(
      Object.entries(fixtureMessages).map(([locale, content]) => [locale, { content }]),
    ),
    validateScore: validateContentExample,
  });
function fixtureRoot(t) {
  const root = mkdtempSync(join(tmpdir(), 'harmonia-review-fixture-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'docs/quality/m5'), { recursive: true });
  writeFileSync(join(root, report), '# Test fixture\n');
  return root;
}
async function subjects(root) {
  const protocol = createProtocol(fixtureCatalogue, fixtureMessages, empty, root);
  return Promise.all([...protocol.closure(scope).references.values()].map(protocol.subject));
}
function proof(row, round, overrides) {
  return {
    ...row,
    round,
    reviewer: round === 'erst' ? 'Runde A' : 'Runde B',
    date: '2026-12-03',
    reports: [report],
    result: 'bestanden',
    ...overrides,
  };
}

test('Prüfwert bindet Datensatz, transitive Texte, Glossar, Noten und Generator bei kanonischer Reihenfolge', async () => {
  const card = fixtureCatalogue.knowledgeCards[0];
  const set = fixtureCatalogue.exerciseSets[0];
  const compute = (
    kind,
    record,
    messages = fixtureMessages,
    factory = createContentI18n,
    generate = generateExercise,
  ) => createFingerprints(fixtureCatalogue, reviewText(messages, factory), generate)(kind, record);
  const base = await compute('knowledgeCards', card);
  const reordered = Object.fromEntries(Object.entries(card).reverse());
  assert.equal(await compute('knowledgeCards', { ...reordered, status: 'freigegeben' }), base);
  assert.notEqual(await compute('knowledgeCards', { ...card, contentVersion: 2 }), base);
  const edited = structuredClone(fixtureMessages);
  edited.de.m5Test.sourceBody = 'Neue Textquelle. $t(glossary:measure_one)';
  assert.notEqual(await compute('knowledgeCards', card, edited), base);
  const glossary = (locale, messages) => {
    const i18n = createContentI18n(locale, messages);
    i18n.addResource(locale, 'glossary', 'measure_one', 'Geänderter Glossareintrag');
    return i18n;
  };
  assert.notEqual(await compute('knowledgeCards', card, fixtureMessages, glossary), base);
  for (const change of [{ score: 'treble 4/4 | D4/4 E4/4 F4/4 G4/4' }, { pulse: { bpm: 77 } }])
    assert.notEqual(
      await compute('knowledgeCards', { ...card, examples: [{ ...card.examples[0], ...change }] }),
      base,
    );

  const changedGenerator = (spec, rng) => {
    const item = generateExercise(spec, rng);
    return { ...item, choices: [...item.choices].reverse() };
  };
  assert.notEqual(
    await compute('exerciseSets', set, fixtureMessages, createContentI18n, changedGenerator),
    await compute('exerciseSets', set),
  );
});

test('Hülle und Katalog melden dieselben fehlenden Kanten, einschließlich Text und Artikel', async (t) => {
  const root = fixtureRoot(t);
  const protocol = createProtocol(validate(fixtureCatalogue), fixtureMessages, empty, root);
  const closure = protocol.closure(scope);
  assert.equal(closure.references.size, 9);
  assert.ok(closure.dependencies.get('m5-test.lesson').has('m5-test.article'));
  assert.ok(closure.dependencies.get('m5-test.card').has('m5-test.source'));
  assert.throws(
    () => validate(withStatus(fixtureCatalogue, new Set(scope), 'freigegeben')),
    (error) => {
      for (const id of closure.dependencies.get('m5-test.lesson'))
        assert.match(error.message, new RegExp(`verweist auf entwurf ${id}`, 'u'));
      return true;
    },
  );
  const damaged = { ...fixtureCatalogue, skills: [] };
  const broken = createProtocol(damaged, fixtureMessages, empty, root).closure(scope);
  for (const issue of broken.problems)
    assert.throws(
      () => validate(damaged),
      (error) => error.message.includes(issue),
    );
  const missingTextOwner = withStatus(
    fixtureCatalogue,
    new Set([...closure.references.keys()].filter((id) => id !== 'm5-test.source')),
    'freigegeben',
  );
  assert.throws(
    () => validate(missingTextOwner),
    /freigegebener Text verweist auf ungeprüften Inhalt content.m5Test.sourceBody/u,
  );
});

test('Erstdurchgang aktualisiert Status erst nach Verifikation jeder Zeile und des Berichts', async (t) => {
  const root = fixtureRoot(t);
  const rows = await subjects(root);
  const input = {
    schemaVersion: 2,
    round: 'erst',
    reviewer: 'Runde A',
    date: '2026-12-03',
    reports: [report],
    rows: rows.map((row) => ({
      ...row,
      result: row.id === scope[0] ? 'bestanden' : null,
      remark: '',
    })),
  };
  const imported = await recordReview(fixtureCatalogue, fixtureMessages, empty, root, input);
  assert.equal(imported.log.entries.length, 1);
  assert.equal(imported.catalogue.lessons[0].status, 'in_pruefung');
  assert.equal(fixtureCatalogue.lessons[0].status, 'entwurf');
  const stale = structuredClone(input);
  stale.rows[1].fingerprint = '0'.repeat(64);
  await assert.rejects(
    recordReview(fixtureCatalogue, fixtureMessages, empty, root, stale),
    (error) => error.message.includes(stale.rows[1].id),
  );
  await assert.rejects(
    recordReview(fixtureCatalogue, fixtureMessages, empty, root, {
      ...input,
      reports: ['docs/quality/m5/fehlend.md'],
    }),
    /Prüfbericht fehlt/u,
  );
  await assert.rejects(
    recordReview(imported.catalogue, fixtureMessages, imported.log, root, {
      ...input,
      round: 'zweit',
      reviewer: ' runde   A ',
    }),
    /ander(?:e|er) Prüfkennung/u,
  );
  const negative = await recordReview(imported.catalogue, fixtureMessages, imported.log, root, {
    ...input,
    round: 'zweit',
    reviewer: 'Runde B',
    rows: input.rows.map((row) => ({ ...row, result: row.result ? 'nachbessern' : null })),
  });
  assert.equal(negative.catalogue.lessons[0].status, 'entwurf');
  const pending = withStatus(fixtureCatalogue, new Set(scope), 'in_pruefung');
  await assert.rejects(
    createProtocol(pending, fixtureMessages, empty, root).checkStatuses(),
    /Erstdurchgang fehlt/u,
  );
});

test('apply verlangt zwei unabhängige frische Durchgänge für die ganze Hülle und respektiert nachbessern', async (t) => {
  const root = fixtureRoot(t);
  const rows = await subjects(root);
  const entries = rows.flatMap((row) => [proof(row, 'erst'), proof(row, 'zweit')]);
  const apply = (entries, catalogue = fixtureCatalogue) =>
    prepareRelease(catalogue, fixtureMessages, { ...empty, entries }, root, scope, validate);
  const target = rows.find((row) => row.id === scope[0]);
  const other = entries.filter((row) => !(row.id === target.id && row.round === 'zweit'));
  await assert.rejects(apply(other), /Zweitdurchgang fehlt/u);
  await assert.rejects(
    apply([...other, proof(target, 'zweit', { reviewer: 'RUNDE A' })]),
    /ander(?:e|er) Prüfkennung/u,
  );
  await assert.rejects(
    apply([...entries, proof(target, 'zweit', { result: 'nachbessern' })]),
    /nachbessern protokolliert/u,
  );
  await assert.rejects(
    apply([...other, proof(target, 'zweit', { fingerprint: '0'.repeat(64) })]),
    /Prüfwert veraltet/u,
  );
  await assert.rejects(apply(entries, { ...fixtureCatalogue, units: [] }), /unbekannte Referenz/u);
  await assert.rejects(
    apply(entries.filter((row) => row.id !== 'm5-test.source')),
    /m5-test.source:.*Erstdurchgang fehlt/u,
  );

  const released = await apply(entries);
  assert.ok(
    COLLECTIONS.every((kind) => released[kind].every((row) => row.status === 'freigegeben')),
  );
  assert.equal(publicCatalogue(released).lessons.length, 1);
  await createProtocol(released, fixtureMessages, { ...empty, entries }, root).checkStatuses();
  const changed = structuredClone(released);
  changed.knowledgeCards[0].examples[0].score = 'treble 4/4 | D4/4 E4/4 F4/4 G4/4';
  await assert.rejects(
    createProtocol(changed, fixtureMessages, { ...empty, entries }, root).checkStatuses(),
    /m5-test.card: Prüfwert veraltet/u,
  );
  rmSync(join(root, report));
  await assert.rejects(
    createProtocol(released, fixtureMessages, { ...empty, entries }, root).checkStatuses(),
    /Prüfbericht fehlt/u,
  );
});

test('vorläufige Freigabe (ADR 0090) ersetzt nur den Zweitdurchgang für erfasste, unveränderte Datensätze', async (t) => {
  const root = fixtureRoot(t);
  const decision = 'docs/decisions/0090-fixture.md';
  mkdirSync(join(root, 'docs/decisions'), { recursive: true });
  writeFileSync(join(root, decision), '# Fixture\n');
  const rows = await subjects(root);
  const ids = rows.map((row) => row.id);
  const first = rows.map((row) => proof(row, 'erst'));
  const waiver = (overrides) => ({
    decision,
    decidedBy: 'Fixture',
    date: '2026-12-03',
    reports: [report],
    ids,
    ...overrides,
  });
  const apply = (entries, provisionalReleases, catalogue = fixtureCatalogue) =>
    prepareRelease(
      catalogue,
      fixtureMessages,
      { ...empty, entries, provisionalReleases },
      root,
      scope,
      validate,
    );
  await assert.rejects(apply(first, undefined), /Zweitdurchgang fehlt/u);
  const target = scope[0];
  await assert.rejects(
    apply(first, [waiver({ ids: ids.filter((id) => id !== target) })]),
    new RegExp(`${target}: Zweitdurchgang fehlt`, 'u'),
  );
  await assert.rejects(apply(first, [waiver({ date: '2026-12-02' })]), /Zweitdurchgang fehlt/u);
  await assert.rejects(
    apply([...first, { ...first[0], result: 'nachbessern' }], [waiver()]),
    /nachbessern protokolliert/u,
  );
  await assert.rejects(
    apply(first, [waiver({ decision: 'docs/decisions/0099-fehlt.md' })]),
    /Entscheidung fehlt/u,
  );
  await assert.rejects(
    apply(
      first.filter((row) => row.id !== 'm5-test.source'),
      [waiver()],
    ),
    /m5-test.source:.*Erstdurchgang fehlt/u,
  );

  const log = { ...empty, entries: first, provisionalReleases: [waiver()] };
  const plan = await createProtocol(fixtureCatalogue, fixtureMessages, log, root).plan(scope);
  assert.ok(plan.entries.every((entry) => entry.ready && entry.provisional));
  const released = await apply(first, [waiver()]);
  assert.equal(publicCatalogue(released).lessons.length, 1);
  await createProtocol(released, fixtureMessages, log, root).checkStatuses();
  const changed = structuredClone(released);
  changed.knowledgeCards[0].examples[0].score = 'treble 4/4 | D4/4 E4/4 F4/4 G4/4';
  await assert.rejects(
    createProtocol(changed, fixtureMessages, log, root).checkStatuses(),
    /m5-test.card: (Erstdurchgang fehlt|Prüfwert veraltet)/u,
  );
});

test('fehlgeschlagene Publikation stellt die Originaldateien wieder her', (t) => {
  const root = fixtureRoot(t);
  const catalogue = join(root, 'catalogue.json');
  const published = join(root, 'published.json');
  writeFileSync(catalogue, 'Entwurf');
  writeFileSync(published, 'Leer');
  assert.throws(
    () =>
      writeTransaction(
        [[catalogue, 'Freigegeben']],
        () => {
          writeFileSync(published, 'Ein Teilergebnis');
          throw new Error('Testfehler');
        },
        [published],
      ),
    /Testfehler/u,
  );
  assert.equal(readFileSync(catalogue, 'utf8'), 'Entwurf');
  assert.equal(readFileSync(published, 'utf8'), 'Leer');
});

test('Statusänderungen lassen Formatierung und alle anderen Katalogfelder bytegleich', () => {
  const text = JSON.stringify(fixtureCatalogue, null, '\t') + '\n';
  const updated = withStatus(fixtureCatalogue, new Set(['m5-test.area']), 'in_pruefung');
  assert.equal(updateCatalogueStatuses(text, fixtureCatalogue), text);
  assert.equal(updateCatalogueStatuses(text, updated), text.replace('"entwurf"', '"in_pruefung"'));
  const allReleased = Object.fromEntries(
    COLLECTIONS.map((kind) => [
      kind,
      fixtureCatalogue[kind].map((record) => ({ ...record, status: 'freigegeben' })),
    ]),
  );
  assert.equal(
    updateCatalogueStatuses(text, allReleased),
    text.replaceAll('"entwurf"', '"freigegeben"'),
  );
});
