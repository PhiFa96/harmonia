import { readdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const migrationsDir = new URL('../../supabase/migrations/', import.meta.url);
const functionsDir = new URL('../../supabase/functions/', import.meta.url);
export function deploymentPlan(manifest, target) {
  if (!['staging', 'production'].includes(target))
    throw new Error('Ziel muss staging oder production sein');
  const functions = manifest?.['kern-v1']?.functions;
  if (
    !Array.isArray(functions) ||
    !functions.length ||
    new Set(functions).size !== functions.length
  )
    throw new Error('Kern-Positivliste fehlt');
  for (const id of functions) {
    if (typeof id !== 'string' || !/^[a-z][a-z-]+$/u.test(id))
      throw new Error('Ungültiger Function-Name');
    readFileSync(new URL(id + '/index.ts', functionsDir), 'utf8');
  }
  if (!functions.includes('privacy-retention')) throw new Error('Retention gehört zum Kern');
  const migrations = readdirSync(migrationsDir)
    .filter((file) => /^\d{14}_.+\.sql$/u.test(file))
    .sort();
  if (new Set(migrations.map((name) => name.slice(0, 14))).size !== migrations.length)
    throw new Error('Doppelte Migrationsversion');
  return {
    target,
    scope: 'kern-v1',
    migrations,
    commands: [
      'supabase db push --include-all',
      ...functions.map((id) => 'supabase functions deploy ' + id),
    ],
    scheduler: [{ function: 'privacy-retention', cron: '20 2 * * *', timeZone: 'UTC' }],
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , target, manifestPath] = process.argv;
  const manifest = JSON.parse(
    readFileSync(
      manifestPath ?? new URL('../../packages/content/src/release-scope.json', import.meta.url),
      'utf8',
    ),
  );
  console.log(JSON.stringify(deploymentPlan(manifest, target), null, 2));
}
