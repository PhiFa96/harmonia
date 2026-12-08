// Inhaltsprüfung und deterministische öffentliche Artefakte.
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { inspectCandidate } from './content-review/release-candidate.mjs';
import {
  publicCatalogue,
  publicMessages,
  knowledgeArticles,
  parseCurriculum,
} from '../packages/content/src/index.ts';
import plan from '../packages/content/src/curriculum-plan.json' with { type: 'json' };
import { RESOURCES, checkTranslations } from '../packages/i18n/src/index.ts';
import { createProtocol } from './content-review/protocol.mjs';
import { checkContentLanguage } from './check-content-language.mjs';
import {
  contentMessages,
  messages,
  paths,
  readJson,
  root,
  validate,
  formatJson,
  withWriteLock,
  writeTransaction,
} from './content-review/repository.mjs';

const mode = process.argv[2] ?? '--check';
if (!['--check', '--write'].includes(mode))
  throw new Error('Aufruf: node tools/check-content.mjs [--check|--write]');

async function run() {
  const catalogue = validate(readJson(paths.catalogue));
  const curriculumPlan = parseCurriculum(plan, catalogue);
  await createProtocol(catalogue, contentMessages, readJson(paths.log), root).checkStatuses();
  const authoredResources = Object.fromEntries(
    Object.entries(RESOURCES).map(([locale, resources]) => [
      locale,
      {
        ...resources,
        translation: { ...resources.translation, content: contentMessages[locale] },
      },
    ]),
  );
  const translations = checkTranslations(authoredResources);
  if (translations.length > 0) throw new Error(translations.join('\n'));
  const languageProblems = checkContentLanguage(catalogue, contentMessages);
  if (languageProblems.length > 0) throw new Error(languageProblems.join('\n'));
  const published = publicCatalogue(catalogue);
  const values = [
    published,
    Object.fromEntries(
      knowledgeArticles(catalogue, 'published').map(({ article, stage }) => [article.id, stage]),
    ),
    Object.fromEntries(
      Object.entries(messages).map(([locale, source]) => [
        locale,
        publicMessages(published, source).content ?? {},
      ]),
    ),
  ];
  const files = await Promise.all(
    paths.published.map(async (file, index) => [file, await formatJson(file, values[index])]),
  );
  if (mode === '--write') writeTransaction(files);
  else
    for (const [file, expected] of files)
      if (readFileSync(file, 'utf8') !== expected)
        throw new Error(
          `${file}: öffentliches Artefakt veraltet oder unzulässig; pnpm content:publish ausführen und Diff prüfen.`,
        );
  console.log(
    `Inhalte gültig: ${catalogue.skills.length} Fähigkeiten in ${curriculumPlan.units.length} geplanten Einheiten; ${catalogue.lessons.length} interne, ${published.lessons.length} freigegebene Lektionen; öffentliche Daten und Texte stimmen.`,
  );
}

const args = process.argv.slice(3).filter((arg) => arg !== '--');
const lock = process.env.HARMONIA_CONTENT_PUBLISH_LOCK;
if (mode === '--write' && args[0] === '--dry-run') {
  const { values } = parseArgs({
    args: args.slice(1),
    options: { source: { type: 'string' }, 'second-review-sheet': { type: 'boolean' } },
  });
  const result = await inspectCandidate(values.source ?? root, {
    sheetOnly: values['second-review-sheet'],
  });
  console.log(JSON.stringify(result, null, 2));
} else if (args.length) throw new Error('Unbekannte Optionen für die Inhaltsprüfung');
else if (mode !== '--write') await run();
else if (
  lock === resolve(root, 'artifacts/quality/m5-freigabe.lock') &&
  statSync(lock, { throwIfNoEntry: false })?.isDirectory()
)
  await run();
else await withWriteLock(run);
