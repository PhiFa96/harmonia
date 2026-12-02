import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  startupFailureKinds,
  startupMigrationDetails,
  startupRegistrySources,
} from './local-backend-diagnostics.mjs';
test('startup classifications reveal no log data or credentials', () => {
  const secret = 'synthetic-sensitive-fixture',
    email = 'person@example.test';
  const report = startupFailureKinds(
    'toomanyrequests: registry rejected ' +
      secret +
      ' ' +
      email +
      '\nERROR: migration failed SQLSTATE 42P01',
  );
  assert.deepEqual(report, ['registry_rate_limit', 'migration_failed']);
  assert.ok(!JSON.stringify(report).includes(secret));
  assert.ok(!JSON.stringify(report).includes(email));
});
const migration = '20261128093000_friend_quest_reads.sql';
const startMigration = `Applying migration ${migration}...\n`;
const statementError =
  'ERROR: synthetic-sensitive-fixture person@example.test (SQLSTATE 42P01)\nAt statement: 7\n';

test('migration diagnostics attribute CLI errors before and after the rollback line', () => {
  for (const log of [
    startMigration + 'Stopping containers...\n' + statementError,
    startMigration +
      JSON.stringify({
        _tag: 'Error',
        error: { code: 'MigrationApplyError', message: statementError },
      }),
  ]) {
    assert.deepEqual(startupMigrationDetails(log, [migration]), {
      lastStarted: migration,
      failedMigration: migration,
      sqlStateClasses: ['42'],
    });
  }
});

test('migration diagnostics leave unproven failures unattributed', () => {
  for (const output of [
    'ERROR: private output without a SQLSTATE or statement index',
    'ERROR: unrelated connection error (SQLSTATE 08006)',
    'Seeding data from private.seed.sql...\n' + statementError,
    'Starting containers...\n' + statementError,
    'Applying migration private-secret.sql...\n' + statementError,
  ]) {
    const result = startupMigrationDetails(startMigration + output, [migration]);
    assert.equal(result.lastStarted, migration);
    assert.equal(result.failedMigration, null);
    assert.ok(!JSON.stringify(result).includes('private-secret'));
  }
  assert.deepEqual(startupMigrationDetails(statementError, [migration]), {
    lastStarted: null,
    failedMigration: null,
    sqlStateClasses: [],
  });
});

test('migration diagnostics only expose known SQLSTATE classes', () => {
  assert.deepEqual(
    startupMigrationDetails(
      startMigration + 'Failed to apply migration: private SQLSTATE=XY123 and SQLSTATE=23505',
      [migration],
    ),
    { lastStarted: migration, failedMigration: migration, sqlStateClasses: ['23'] },
  );
});

test('platform schema errors before project migrations report only a fixed kind and SQLSTATE class', () => {
  const log =
    'Initialising schema...\n' +
    '{"level":"fatal","msg":"private SQL and file name: No space left on device (SQLSTATE 53100)"}\n' +
    '{"_tag":"Error","error":{"code":"DbSetupError","message":"error running container: exit 1"}}';
  assert.deepEqual(startupFailureKinds(log), [
    'database_schema_setup_failed',
    'docker_storage_exhausted',
  ]);
  assert.deepEqual(startupMigrationDetails(log, [migration]), {
    lastStarted: null,
    failedMigration: null,
    sqlStateClasses: ['53'],
  });
  assert.deepEqual(
    startupFailureKinds(startMigration + 'Starting containers...\n' + statementError),
    ['unclassified_startup_failure'],
  );
});
test('unknown startup failures stay unknown and template failures remain diagnosable', () => {
  assert.deepEqual(startupFailureKinds('unrecognized private error'), [
    'unclassified_startup_failure',
  ]);
  assert.deepEqual(
    startupFailureKinds(
      'Erwartete eigene E-Mail-Vorlage fehlt; keine anderen Dateien werden geändert.',
    ),
    ['template_verification_failed'],
  );
  assert.deepEqual(
    startupFailureKinds(
      'FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory',
    ),
    ['heap_exhausted'],
  );
  assert.deepEqual(startupFailureKinds('failed to register layer: no space left on device'), [
    'docker_storage_exhausted',
  ]);
});
test('image diagnostics distinguish slim refs from standard registry candidates without copying URLs', () => {
  assert.deepEqual(
    startupRegistrySources(
      'https://ghcr.io/supabase/cli/auth:v1@sha256:private-digest\n' +
        'https://public.ecr.aws/supabase/cli/auth:v1?token=private-token\n' +
        'public.ecr.aws/supabase/kong:private-tag ghcr.io/supabase/kong:private-tag\n' +
        'registry-1.docker.io/v2/supabase/kong/manifests/private-tag\n' +
        'private-registry.example.test/secret-image:v1',
    ),
    ['ghcr_slim', 'ecr_slim', 'ghcr_standard', 'ecr_standard', 'docker_hub'],
  );
  assert.deepEqual(startupRegistrySources('private-registry.example.test/private-image'), []);
  assert.deepEqual(startupFailureKinds('registry ghcr.io: forbidden (403)'), [
    'registry_access_denied',
  ]);
});
test('diagnostic command never emits private startup log lines, including registry credentials', () => {
  const directory = mkdtempSync(join(tmpdir(), 'harmonia-diagnostics-'));
  try {
    const path = join(directory, 'private-start.log');
    writeFileSync(
      path,
      'toomanyrequests: https://synthetic-user:private-password@ghcr.io/supabase/cli/auth:private-tag\n' +
        'Authorization: Bearer private-token\nprivate-person@example.test\n' +
        'public.ecr.aws/supabase/kong:private-tag\n' +
        startMigration +
        statementError,
      { mode: 0o600 },
    );
    const result = spawnSync(
      process.execPath,
      [new URL('./local-backend-diagnostics.mjs', import.meta.url).pathname, path],
      { encoding: 'utf8', env: { ...process.env, PATH: '' }, stdio: ['ignore', 'pipe', 'pipe'] },
    );
    assert.equal(result.error, undefined);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, '');
    assert.equal(
      result.stderr,
      '::error::Supabase startup diagnostic: registry_rate_limit, migration_failed\n' +
        '::notice::Image sources referenced: ghcr_slim, ecr_standard\n' +
        `::notice::Last project migration started: ${migration}\n` +
        `::notice::Failed project migration: ${migration}\n` +
        '::notice::PostgreSQL SQLSTATE classes: 42\n',
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
