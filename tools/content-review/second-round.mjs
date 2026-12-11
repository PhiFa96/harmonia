import { reviewSheetSchema } from '../../packages/content/src/release-log-schema.ts';
import { reviewerIdentity } from './protocol.mjs';

function assertEmpty(sheet, round) {
  reviewSheetSchema.parse(sheet);
  if (
    sheet.round !== round ||
    sheet.reviewer ||
    sheet.date !== null ||
    sheet.reports.length ||
    sheet.rows.some(({ result, remark }) => result !== null || remark)
  )
    throw new Error('Der Prüfbogen muss leer sein');
}

/**
 * Select the rows a second, independent reviewer has to judge.
 *
 * The scope is the empty second-round sheet of the release closure
 * (`content:publish --dry-run --second-review-sheet`, R7). The level sheets of the
 * review packs give the order and the level of each row; a row listed in several
 * level sheets appears once. A row is ready when its record is `in_pruefung` with
 * a passed first review on the current fingerprint, without a current
 * `nachbessern` and without a second review.
 */
export async function secondRoundSelection(protocol, { scope, sheets }) {
  assertEmpty(scope, 'zweit');
  const inScope = new Map(scope.rows.map((row) => [row.id, row]));
  if (inScope.size !== scope.rows.length) throw new Error('Doppelte ID im Zweitbogen');
  const selected = [];
  const notReady = [];
  const seen = new Set();
  for (const { level, sheet } of sheets) {
    assertEmpty(sheet, null);
    for (const row of sheet.rows) {
      if (seen.has(row.id) || !inScope.has(row.id)) continue;
      seen.add(row.id);
      const target = inScope.get(row.id);
      if (
        target.kind !== row.kind ||
        target.contentVersion !== row.contentVersion ||
        target.fingerprint !== row.fingerprint ||
        target.areas.join() !== row.areas.join()
      )
        throw new Error(`${row.id}: Stufenmappe veraltet, Mappe neu erzeugen`);
      const reference = protocol.index.get(row.id);
      if (!reference) throw new Error(`${row.id}: nicht im Katalog`);
      const proof = await protocol.assess(reference);
      const first = proof.first.filter(
        (entry) =>
          entry.fingerprint === row.fingerprint && entry.contentVersion === row.contentVersion,
      );
      const reason =
        reference.record.status !== 'in_pruefung'
          ? `Status ${reference.record.status}`
          : proof.blocked
            ? 'nachbessern protokolliert'
            : proof.second.length
              ? 'Zweitdurchgang vorhanden'
              : !first.length
                ? 'Erstdurchgang fehlt'
                : null;
      if (reason) notReady.push({ id: row.id, reason });
      else selected.push({ level, row: target, first });
    }
  }
  const unplaced = [...inScope.keys()].filter((id) => !seen.has(id));
  if (unplaced.length) throw new Error(`Nicht in den Stufenmappen: ${unplaced.join(', ')}`);
  const outsideScope = [...protocol.index.values()]
    .filter(({ record }) => record.status === 'in_pruefung' && !inScope.has(record.id))
    .map(({ record }) => record.id);
  if (!selected.length) throw new Error('Keine Zeile für den Zweitdurchgang');
  return { selected, notReady, outsideScope };
}

export function secondRoundSheet(selected) {
  return (
    JSON.stringify(
      {
        schemaVersion: 2,
        round: 'zweit',
        reviewer: '',
        date: null,
        reports: [],
        rows: selected.map(({ row }) => row),
      },
      null,
      2,
    ) + '\n'
  );
}

const COLUMNS = [
  'Stufe',
  'Art',
  'ID',
  'Version',
  'Bereiche',
  'Erstbericht',
  'Ergebnis',
  'Bemerkung',
  'Prüfwert',
];

function cell(value) {
  const text = String(value);
  return /[";\r\n]/u.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** Spreadsheet version for people: UTF-8 with BOM and semicolons for German Excel. */
export function secondRoundCsv(selected) {
  const lines = [COLUMNS.join(';')];
  for (const { level, row, first } of selected) {
    const reports = [...new Set(first.flatMap((entry) => entry.reports))].join(' ');
    lines.push(
      [
        level,
        row.kind,
        row.id,
        row.contentVersion,
        row.areas.join(' '),
        reports,
        '',
        '',
        row.fingerprint,
      ]
        .map(cell)
        .join(';'),
    );
  }
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

/** Minimal RFC 4180 reader with `;` or `,` as separator, taken from the header line. */
export function parseCsv(input) {
  const text = input.replace(/^\uFEFF/u, '');
  const header = text.slice(0, text.search(/\r?\n|$/u));
  const separator = header.includes(';') ? ';' : ',';
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"' && field === '') quoted = true;
    else if (char === separator) {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[index + 1] === '\n') index += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += char;
  }
  if (quoted) throw new Error('CSV: Anführungszeichen nicht geschlossen');
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((value) => value.trim() !== ''));
}

const RESULTS = new Map([
  ['bestanden', 'bestanden'],
  ['nachbessern', 'nachbessern'],
  ['', null],
]);

/**
 * Turn the filled spreadsheet back into a second-round review sheet for
 * `pnpm content:review --record`. Every row of the prepared sheet must be present
 * with unchanged kind, version and fingerprint; empty results stay open.
 */
export function sheetFromCsv(csv, prepared, { reviewer, date, reports, firstReviewers = [] }) {
  assertEmpty(prepared, 'zweit');
  const name = reviewer?.trim();
  if (!name) throw new Error('Prüfkennung fehlt');
  if (firstReviewers.some((first) => reviewerIdentity(first) === reviewerIdentity(name)))
    throw new Error('Der Zweitdurchgang braucht eine andere Prüfkennung als der Erstdurchgang');
  if (!reports?.length) throw new Error('Bericht fehlt');
  const [header, ...lines] = parseCsv(csv);
  if (!header || COLUMNS.some((column, index) => header[index]?.trim() !== column))
    throw new Error(`CSV-Kopfzeile muss lauten: ${COLUMNS.join(';')}`);
  const at = Object.fromEntries(COLUMNS.map((column, index) => [column, index]));
  const filled = new Map();
  for (const [number, cells] of lines.entries()) {
    const id = cells[at.ID]?.trim();
    const line = `CSV-Zeile ${number + 2} (${id || 'ohne ID'})`;
    if (!id) throw new Error(`${line}: ID fehlt`);
    if (filled.has(id)) throw new Error(`${line}: doppelt`);
    const raw = (cells[at.Ergebnis] ?? '').trim().toLowerCase();
    if (!RESULTS.has(raw))
      throw new Error(`${line}: Ergebnis muss „bestanden“, „nachbessern“ oder leer sein`);
    const remark = (cells[at.Bemerkung] ?? '').trim();
    if (raw === 'nachbessern' && !remark)
      throw new Error(`${line}: „nachbessern“ braucht eine Bemerkung`);
    filled.set(id, {
      kind: cells[at.Art]?.trim(),
      contentVersion: Number(cells[at.Version]),
      fingerprint: cells[at['Prüfwert']]?.trim(),
      result: RESULTS.get(raw),
      remark,
    });
  }
  const rows = prepared.rows.map((row) => {
    const entry = filled.get(row.id);
    if (!entry) throw new Error(`${row.id}: Zeile fehlt in der CSV`);
    if (
      entry.kind !== row.kind ||
      entry.contentVersion !== row.contentVersion ||
      entry.fingerprint !== row.fingerprint
    )
      throw new Error(`${row.id}: Art, Version oder Prüfwert verändert`);
    filled.delete(row.id);
    return { ...row, result: entry.result, remark: entry.remark };
  });
  if (filled.size) throw new Error(`Unbekannte Zeilen: ${[...filled.keys()].join(', ')}`);
  if (!rows.some(({ result }) => result !== null)) throw new Error('Kein Ergebnis in der CSV');
  const sheet = { ...prepared, round: 'zweit', reviewer: name, date, reports, rows };
  reviewSheetSchema.parse(sheet);
  return JSON.stringify(sheet, null, 2) + '\n';
}
