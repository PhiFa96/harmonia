import { statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [, , file, restoreService] = process.argv;
if (!file || !statSync(file).isFile()) throw new Error('Lokales pg_dump-Archiv erforderlich');
const archive = execFileSync('pg_restore', ['--list', file], { encoding: 'utf8' });
const objects = archive.split('\n').filter((line) => /^\d+;/u.test(line)).length;
if (!objects) throw new Error('Archiv enthält keine wiederherstellbaren Objekte');
console.log(JSON.stringify({ archiveObjects: objects, restored: false }));
if (restoreService !== undefined) {
  // A deliberately separate local service resolves connection details in pg_service.conf.
  if (!/^harmonia-restore-[a-z0-9-]+$/u.test(restoreService))
    throw new Error('Expliziter Restore-Probedienst erforderlich');
  const env = { ...process.env, PGSERVICE: restoreService };
  const ready = execFileSync(
    'psql',
    [
      '-XAtqc',
      "select current_database() ~ '^harmonia_restore_[a-z0-9_]+$' and not exists(select from pg_tables where schemaname not in ('pg_catalog', 'information_schema'))",
    ],
    { env, encoding: 'utf8' },
  ).trim();
  if (ready !== 't') throw new Error('Die Restore-Probedatenbank muss leer sein');
  execFileSync(
    'pg_restore',
    [
      '--exit-on-error',
      '--single-transaction',
      '--no-owner',
      '--no-privileges',
      '-d',
      'service=' + restoreService,
      file,
    ],
    { env, stdio: 'inherit' },
  );
  console.log(
    JSON.stringify({ archiveObjects: objects, restored: true, target: 'isolated rehearsal' }),
  );
}
