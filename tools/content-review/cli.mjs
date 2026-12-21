import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { updateCatalogueStatuses } from './catalogue-status.mjs';
import { createProtocol, prepareRelease, recordReview } from './protocol.mjs';
import {
  contentMessages,
  formatJson,
  paths,
  readJson,
  root,
  validate,
  withWriteLock,
  writeTransaction,
} from './repository.mjs';

const [command, ...args] = process.argv.slice(2);
const usage =
  'Aufruf: pnpm content:review --record <prüfbogen.json> | pnpm content:release --plan <IDs…> | pnpm content:release --apply <IDs…>';

function show(plan) {
  for (const problem of plan.problems) console.log(problem);
  for (const entry of plan.entries) {
    const details = [
      ...entry.problems,
      ...entry.dependencies.map((id) => `Abhängigkeit unfreigegeben: ${id}`),
    ];
    console.log(
      `${entry.kind}/${entry.id} · ${entry.status} · ${
        details.join('; ') ||
        (entry.provisional
          ? 'Nachweise vollständig (vorläufig, ADR 0090)'
          : 'Nachweise vollständig')
      }`,
    );
  }
}
async function run() {
  if (command === 'review') {
    if (args.length !== 2 || args[0] !== '--record' || !args[1]) throw new Error(usage);
    const sheet = readJson(resolve(args[1]));
    await withWriteLock(async () => {
      const source = readFileSync(paths.catalogue, 'utf8');
      const current = validate(JSON.parse(source));
      const result = await recordReview(current, contentMessages, readJson(paths.log), root, sheet);
      const updated = updateCatalogueStatuses(source, validate(result.catalogue));
      const changes = [[paths.log, await formatJson(paths.log, result.log)]];
      if (source !== updated) changes.push([paths.catalogue, updated]);
      writeTransaction(changes);
      console.log(`${result.count} Prüfeinträge übernommen.`);
    });
    return;
  }
  const planFirst = args[0] === '--plan';
  const apply = args[0] === '--apply' || (planFirst && args.at(-1) === '--apply');
  const ids = args.slice(1, planFirst && apply ? -1 : undefined);
  if (
    command !== 'release' ||
    (!planFirst && !apply) ||
    !ids.length ||
    ids.some((id) => id.startsWith('-'))
  )
    throw new Error(usage);

  if (!apply) {
    const protocol = createProtocol(
      validate(readJson(paths.catalogue)),
      contentMessages,
      readJson(paths.log),
      root,
    );
    show(await protocol.plan(ids));
    return;
  }
  await withWriteLock(async (lock) => {
    const source = readFileSync(paths.catalogue, 'utf8');
    const current = validate(JSON.parse(source));
    const log = readJson(paths.log);
    const next = await prepareRelease(current, contentMessages, log, root, ids, validate);
    writeTransaction(
      [[paths.catalogue, updateCatalogueStatuses(source, next)]],
      () => {
        const result = spawnSync('pnpm', ['content:publish'], {
          cwd: root,
          stdio: 'inherit',
          env: { ...process.env, HARMONIA_CONTENT_PUBLISH_LOCK: lock },
        });
        if (result.error) throw result.error;
        if (result.status !== 0)
          throw new Error(`content:publish fehlgeschlagen (${result.status ?? result.signal})`);
      },
      paths.published,
    );
  });
}

try {
  await run();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
