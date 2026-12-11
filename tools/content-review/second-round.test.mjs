import assert from 'node:assert/strict';
import test from 'node:test';
import {
  parseCsv,
  secondRoundCsv,
  secondRoundSelection,
  secondRoundSheet,
  sheetFromCsv,
} from './second-round.mjs';

const fp = (digit) => digit.repeat(64);
const row = (id, kind = 'lessons', fingerprint = fp('a')) => ({
  kind,
  id,
  contentVersion: 3,
  fingerprint,
  areas: ['fachlich', 'sprache-de'],
  result: null,
  remark: '',
});
const empty = (rows) => ({
  schemaVersion: 2,
  round: null,
  reviewer: '',
  date: null,
  reports: [],
  rows,
});
const first = (fingerprint = fp('a')) => ({
  round: 'erst',
  reviewer: 'claude-code',
  date: '2026-12-11',
  contentVersion: 3,
  fingerprint,
  reports: ['docs/quality/m5/a.md'],
});

function fakeProtocol(records) {
  const index = new Map(
    Object.entries(records).map(([id, { status }]) => [
      id,
      { kind: 'lessons', record: { id, status } },
    ]),
  );
  return {
    index,
    assess: async ({ record }) => ({
      first: [],
      second: [],
      blocked: false,
      ...records[record.id].proof,
    }),
  };
}

const scopeSheet = (rows) => ({ ...empty(rows), round: 'zweit' });

test('Auswahl: Kern-Hülle, Stufenreihenfolge, nicht bereite Zeilen getrennt', async () => {
  const protocol = fakeProtocol({
    'a.one': { status: 'in_pruefung', proof: { first: [first()] } },
    'a.draft': { status: 'entwurf', proof: {} },
    'a.blocked': { status: 'in_pruefung', proof: { first: [first()], blocked: true } },
    'a.done': { status: 'in_pruefung', proof: { first: [first()], second: [{}] } },
    'a.two': { status: 'in_pruefung', proof: { first: [first()] } },
    'a.extra': { status: 'in_pruefung', proof: { first: [first()] } },
    'a.outside': { status: 'in_pruefung', proof: { first: [first()] } },
  });
  const scope = scopeSheet(
    ['a.two', 'a.one', 'a.draft', 'a.blocked', 'a.done'].map((id) => row(id)),
  );
  const { selected, notReady, outsideScope } = await secondRoundSelection(protocol, {
    scope,
    sheets: [
      { level: 1, sheet: empty([row('a.one'), row('a.draft'), row('a.blocked')]) },
      { level: 2, sheet: empty([row('a.one'), row('a.done'), row('a.two'), row('a.extra')]) },
    ],
  });
  assert.deepEqual(
    selected.map(({ level, row: { id } }) => [level, id]),
    [
      [1, 'a.one'],
      [2, 'a.two'],
    ],
  );
  assert.deepEqual(notReady, [
    { id: 'a.draft', reason: 'Status entwurf' },
    { id: 'a.blocked', reason: 'nachbessern protokolliert' },
    { id: 'a.done', reason: 'Zweitdurchgang vorhanden' },
  ]);
  assert.deepEqual(outsideScope, ['a.extra', 'a.outside']);
  const sheet = JSON.parse(secondRoundSheet(selected));
  assert.equal(sheet.round, 'zweit');
  assert.equal(sheet.reviewer, '');
  assert.deepEqual(
    sheet.rows.map(({ id }) => id),
    ['a.one', 'a.two'],
  );
});

test('Auswahl: veraltete Mappe, fehlende Zeile und ausgefüllte Bögen werden abgewiesen', async () => {
  const protocol = fakeProtocol({
    'a.one': { status: 'in_pruefung', proof: { first: [first()] } },
    'a.two': { status: 'in_pruefung', proof: { first: [first()] } },
  });
  const scope = scopeSheet([row('a.one')]);
  await assert.rejects(
    secondRoundSelection(protocol, {
      scope,
      sheets: [{ level: 1, sheet: empty([row('a.one', 'lessons', fp('b'))]) }],
    }),
    /Stufenmappe veraltet/u,
  );
  await assert.rejects(
    secondRoundSelection(protocol, {
      scope: scopeSheet([row('a.one'), row('a.two')]),
      sheets: [{ level: 1, sheet: empty([row('a.one')]) }],
    }),
    /Nicht in den Stufenmappen: a.two/u,
  );
  await assert.rejects(
    secondRoundSelection(protocol, {
      scope,
      sheets: [{ level: 1, sheet: empty([{ ...row('a.one'), result: 'bestanden' }]) }],
    }),
    /muss leer sein/u,
  );
  await assert.rejects(
    secondRoundSelection(protocol, {
      scope: { ...scope, reviewer: 'x' },
      sheets: [{ level: 1, sheet: empty([row('a.one')]) }],
    }),
    /muss leer sein/u,
  );
  const stale = fakeProtocol({
    'a.one': { status: 'in_pruefung', proof: { first: [first(fp('b'))] } },
    'a.two': { status: 'in_pruefung', proof: { first: [first()] } },
  });
  const { selected, notReady } = await secondRoundSelection(stale, {
    scope: scopeSheet([row('a.one'), row('a.two')]),
    sheets: [{ level: 1, sheet: empty([row('a.one'), row('a.two')]) }],
  });
  assert.deepEqual(notReady, [{ id: 'a.one', reason: 'Erstdurchgang fehlt' }]);
  assert.deepEqual(
    selected.map(({ row: { id } }) => id),
    ['a.two'],
  );
  await assert.rejects(
    secondRoundSelection(fakeProtocol({}), {
      scope: scopeSheet([row('a.one')]),
      sheets: [{ level: 1, sheet: empty([row('a.one')]) }],
    }),
    /nicht im Katalog/u,
  );
});

const selected = [
  { level: 1, row: row('a.one'), first: [first()] },
  { level: 2, row: row('a.two', 'exerciseSets', fp('c')), first: [first(fp('c'))] },
];
const prepared = JSON.parse(secondRoundSheet(selected));
const options = {
  reviewer: 'Fachprüfung A',
  date: '2026-12-20',
  reports: ['docs/quality/m5/z.md'],
};

function filledCsv(results) {
  const [header, ...lines] = parseCsv(secondRoundCsv(selected));
  return [
    header,
    ...lines.map((cells, index) => {
      const copy = [...cells];
      [copy[6], copy[7]] = results[index];
      return copy;
    }),
  ]
    .map((cells) =>
      cells
        .map((value) => (/[";\n]/u.test(value) ? `"${value.replaceAll('"', '""')}"` : value))
        .join(';'),
    )
    .join('\n');
}

test('CSV: Hin- und Rückweg mit Anführungszeichen, Zeilenumbruch und offenen Zeilen', () => {
  const csv = secondRoundCsv(selected);
  assert.ok(csv.startsWith('\uFEFFStufe;Art;ID;'));
  const output = JSON.parse(
    sheetFromCsv(
      filledCsv([
        ['Bestanden', ''],
        ['nachbessern', 'Hinweis „x“; zweite\nZeile mit "Zitat"'],
      ]),
      prepared,
      options,
    ),
  );
  assert.equal(output.round, 'zweit');
  assert.equal(output.reviewer, 'Fachprüfung A');
  assert.deepEqual(
    output.rows.map(({ result, remark }) => [result, remark]),
    [
      ['bestanden', ''],
      ['nachbessern', 'Hinweis „x“; zweite\nZeile mit "Zitat"'],
    ],
  );
  const partial = JSON.parse(
    sheetFromCsv(
      filledCsv([
        ['bestanden', ''],
        ['', ''],
      ]),
      prepared,
      options,
    ),
  );
  assert.equal(partial.rows[1].result, null);
});

test('CSV: Fehler werden benannt', () => {
  assert.throws(
    () =>
      sheetFromCsv(
        filledCsv([
          ['ok', ''],
          ['', ''],
        ]),
        prepared,
        options,
      ),
    /Ergebnis muss/u,
  );
  assert.throws(
    () =>
      sheetFromCsv(
        filledCsv([
          ['nachbessern', ''],
          ['', ''],
        ]),
        prepared,
        options,
      ),
    /braucht eine Bemerkung/u,
  );
  assert.throws(
    () =>
      sheetFromCsv(
        filledCsv([
          ['', ''],
          ['', ''],
        ]),
        prepared,
        options,
      ),
    /Kein Ergebnis/u,
  );
  assert.throws(
    () =>
      sheetFromCsv(
        filledCsv([
          ['bestanden', ''],
          ['', ''],
        ]),
        prepared,
        {
          ...options,
          reviewer: ' Claude-Code ',
          firstReviewers: ['claude-code'],
        },
      ),
    /andere Prüfkennung/u,
  );
  const changed = filledCsv([
    ['bestanden', ''],
    ['', ''],
  ]).replace(fp('c'), fp('d'));
  assert.throws(() => sheetFromCsv(changed, prepared, options), /Prüfwert verändert/u);
  const lines = filledCsv([
    ['bestanden', ''],
    ['', ''],
  ]).split('\n');
  assert.throws(
    () => sheetFromCsv(lines.slice(0, 2).join('\n'), prepared, options),
    /fehlt in der CSV/u,
  );
  assert.throws(() => sheetFromCsv([...lines, lines[1]].join('\n'), prepared, options), /doppelt/u);
  assert.throws(
    () =>
      sheetFromCsv(
        filledCsv([
          ['bestanden', ''],
          ['', ''],
        ]),
        prepared,
        { ...options, reports: [] },
      ),
    /Bericht fehlt/u,
  );
});

test('CSV: Komma als Trenner aus der Kopfzeile', () => {
  assert.deepEqual(parseCsv('A,B\r\n"x,y",2\r\n'), [
    ['A', 'B'],
    ['x,y', '2'],
  ]);
});
