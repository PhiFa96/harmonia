import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { prepareDirectory, writeAsset } from './pack-io.mjs';
import { createProtocol } from './protocol.mjs';
import { inspectCandidate } from './release-candidate.mjs';
import { contentMessages, paths, readJson, root, validate } from './repository.mjs';
import { releaseManifest } from '../../packages/content/src/release-scope.ts';
import {
  secondRoundCsv,
  secondRoundSelection,
  secondRoundSheet,
  sheetFromCsv,
} from './second-round.mjs';

const usage = [
  'Aufruf:',
  '  pnpm content:second-round --prepare [--scope <Umfang>]',
  '  pnpm content:second-round --from-csv <tabelle.csv> --reviewer <Kennung> --date <YYYY-MM-DD> --report <docs/quality/m5/…> [--report …]',
].join('\n');
const folder = ['artifacts', 'quality', 'm5-pruefmappe', 'zweitdurchgang'];
const [command, ...args] = process.argv.slice(2);

function levelSheet(level) {
  const file = resolve(
    root,
    'artifacts/quality/m5-pruefmappe',
    `stufe-${level}`,
    `pruefbogen-stufe-${level}.json`,
  );
  if (!existsSync(file))
    throw new Error(`${file} fehlt. Zuerst pnpm content:review-pack --level ${level} ausführen.`);
  return { level, sheet: readJson(file) };
}

const prepareScope =
  command === '--prepare' && (!args.length || (args.length === 2 && args[0] === '--scope'))
    ? (args[1] ?? 'kern-v1')
    : undefined;
if (prepareScope) {
  // Die Stufen folgen aus dem Release-Umfang; für kern-v1 sind das die Stufen 1 und 2.
  const levels = Array.from(
    { length: releaseManifest(prepareScope).maximumLevel },
    (_, index) => index + 1,
  );
  const protocol = createProtocol(
    validate(readJson(paths.catalogue)),
    contentMessages,
    readJson(paths.log),
    root,
  );
  const scope = await inspectCandidate(root, { sheetOnly: true, scope: prepareScope });
  const { selected, notReady, outsideScope } = await secondRoundSelection(protocol, {
    scope,
    sheets: levels.map(levelSheet),
  });
  const directory = prepareDirectory(root, folder);
  writeAsset(directory, 'pruefbogen-zweit.json', secondRoundSheet(selected));
  writeAsset(directory, 'pruefbogen-zweit.csv', secondRoundCsv(selected));
  const byLevel = Object.fromEntries(
    levels.map((level) => [level, selected.filter((entry) => entry.level === level).length]),
  );
  const byKind = {};
  for (const { row } of selected) byKind[row.kind] = (byKind[row.kind] ?? 0) + 1;
  console.log(
    JSON.stringify({
      release: prepareScope,
      scope: scope.rows.length,
      rows: selected.length,
      byLevel,
      byKind,
      notReady,
      outsideScope,
      directory,
    }),
  );
} else if (command === '--from-csv' && args.length >= 7) {
  const [file, ...rest] = args;
  const options = { reports: [] };
  for (let index = 0; index < rest.length; index += 2) {
    const [flag, value] = [rest[index], rest[index + 1]];
    if (!value) throw new Error(usage);
    if (flag === '--reviewer') options.reviewer = value;
    else if (flag === '--date') options.date = value;
    else if (flag === '--report') options.reports.push(value);
    else throw new Error(usage);
  }
  const prepared = readJson(resolve(root, ...folder, 'pruefbogen-zweit.json'));
  const firstReviewers = [
    ...new Set(
      readJson(paths.log)
        .entries.filter(({ round }) => round === 'erst')
        .map(({ reviewer }) => reviewer),
    ),
  ];
  const output = sheetFromCsv(readFileSync(resolve(file), 'utf8'), prepared, {
    ...options,
    firstReviewers,
  });
  const directory = prepareDirectory(root, folder);
  writeAsset(directory, 'pruefbogen-zweit-ausgefuellt.json', output);
  console.log(
    `${resolve(directory, 'pruefbogen-zweit-ausgefuellt.json')} geschrieben. Import: pnpm content:review --record <Datei>`,
  );
} else throw new Error(usage);
