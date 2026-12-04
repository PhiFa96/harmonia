import ts from 'typescript';
import { COLLECTIONS } from '../../packages/content/src/catalogue-schema.ts';

function property(object, key) {
  return object.properties.find(
    (entry) =>
      ts.isPropertyAssignment(entry) && ts.isStringLiteral(entry.name) && entry.name.text === key,
  )?.initializer;
}

/** Preserve the author's formatting and every source byte outside changed statuses. */
export function updateCatalogueStatuses(source, catalogue) {
  const file = ts.parseJsonText('catalogue.json', source);
  const object = file.statements[0]?.expression;
  if (!object || !ts.isObjectLiteralExpression(object)) throw new Error('Katalogobjekt fehlt');
  const edits = [];
  for (const kind of COLLECTIONS) {
    const array = property(object, kind);
    if (
      !array ||
      !ts.isArrayLiteralExpression(array) ||
      array.elements.length !== catalogue[kind].length
    )
      throw new Error(`Katalogstruktur für ${kind} stimmt nicht überein`);
    for (const [index, node] of array.elements.entries()) {
      const expected = catalogue[kind][index];
      if (!ts.isObjectLiteralExpression(node))
        throw new Error(`${expected.id}: Datensatzobjekt fehlt`);
      const id = property(node, 'id');
      const status = property(node, 'status');
      if (
        !id ||
        !ts.isStringLiteral(id) ||
        id.text !== expected.id ||
        !status ||
        !ts.isStringLiteral(status)
      )
        throw new Error(`${expected.id}: Statusstelle im Katalog fehlt`);
      if (status.text !== expected.status)
        edits.push({
          start: status.getStart(file),
          end: status.getEnd(),
          value: JSON.stringify(expected.status),
        });
    }
  }
  const result = [];
  let cursor = 0;
  for (const { start, end, value } of edits.sort((a, b) => a.start - b.start)) {
    result.push(source.slice(cursor, start), value);
    cursor = end;
  }
  result.push(source.slice(cursor));
  return result.join('');
}
