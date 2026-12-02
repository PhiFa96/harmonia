// Only static classifications reach CI output. Never print a line from the private startup log.
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
const migrationFailure =
  /"(?:_tag|code)"\s*:\s*"MigrationApplyError"|^(?:Error: )?Failed to apply migration\b/im;
const schemaSetupFailure = /"(?:_tag|code)"\s*:\s*"DbSetupError"/;

export function startupFailureKinds(text, hasProjectMigrationFailure = false) {
  const patterns = {
    registry_rate_limit: /toomanyrequests|pull rate limit|unauthenticated pull/i,
    registry_access_denied:
      /(?:registry|docker image|ghcr\.io|public\.ecr\.aws).*?(?:unauthorized|forbidden|\b40[13]\b)/i,
    image_unavailable: /manifest unknown|no matching manifest|pull access denied/i,
    invalid_configuration: /failed to parse config|invalid config|unknown config|cannot unmarshal/i,
    migration_failed: /\bmigration failed\b/i,
    database_schema_setup_failed: schemaSetupFailure,
    template_verification_failed: /Erwartete eigene E-Mail-Vorlage fehlt/i,
    template_auth_unhealthy: /Lokale Auth nach Template-Vorbereitung nicht bereit/i,
    container_unhealthy: /container.*(?:unhealthy|not ready)|health check.*failed/i,
    docker_unavailable: /cannot connect to.*docker|permission denied.*docker.sock/i,
    docker_storage_exhausted: /no space left on device/i,
    tls_verification_failed: /certificate signed by unknown authority|certificate verify failed/i,
    network_failure: /connection refused|i\/o timeout|network is unreachable|no such host/i,
    heap_exhausted: /heap out of memory|reached heap limit|allocation failed.*heap/i,
  };
  const result = Object.entries(patterns)
    .filter(
      ([kind, pattern]) =>
        pattern.test(text) ||
        (kind === 'migration_failed' &&
          (hasProjectMigrationFailure || migrationFailure.test(text))),
    )
    .map(([kind]) => kind);
  return result.length ? result : ['unclassified_startup_failure'];
}
// These identify referenced sources, not which pull ultimately failed. Output only fixed names:
// never copy a URL, tag, digest, query string, credentials, or arbitrary hostname from the log.
export function startupRegistrySources(text) {
  const sources = {
    ghcr_slim: /\bghcr\.io\/supabase\/cli\//i,
    ecr_slim: /\bpublic\.ecr\.aws\/supabase\/cli\//i,
    ghcr_standard: /\bghcr\.io\/supabase\/(?!cli\/)/i,
    ecr_standard: /\bpublic\.ecr\.aws\/supabase\/(?!cli\/)/i,
    docker_hub: /\b(?:registry-1\.|index\.)?docker\.io\b/i,
  };
  return Object.entries(sources)
    .filter(([, pattern]) => pattern.test(text))
    .map(([source]) => source);
}
const sqlStateClasses = new Set(
  '08 09 0A 0B 0F 0L 0P 0Z 20 21 22 23 24 25 26 27 28 2B 2D 2F 34 38 39 3B 3D 3F 40 42 44 53 54 55 57 58 F0 HV P0 XX'.split(
    ' ',
  ),
);

// The startup log is private and untrusted. Only repository filenames and fixed classes leave it.
export function startupMigrationDetails(text, knownMigrations) {
  const known = new Set(knownMigrations);
  const starts = [...text.matchAll(/^Applying migration ([a-zA-Z0-9_-]+\.sql)(?:\.{3})?\r?$/gm)];
  const latest = starts.at(-1);
  const lastStarted = starts.findLast((match) => known.has(match[1]))?.[1] ?? null;
  const afterStart = latest ? text.slice(latest.index + latest[0].length) : '';
  const [migrationOutput] = afterStart.split(
    /^(?:Seeding\b|Running seed\b|WARN: no files matched.*seed|Starting (?:containers|services)\b|Waiting for health checks\b)/m,
    1,
  );
  const classes = new Set();
  const failedBeforeMigrations = !latest && schemaSetupFailure.test(text);
  const stateOutput = failedBeforeMigrations ? text : migrationOutput;
  for (const [, code] of stateOutput.matchAll(/\bSQLSTATE[: =]+([0-9A-Z]{5})\b/g)) {
    const category = code.slice(0, 2);
    if (sqlStateClasses.has(category)) classes.add(category);
  }
  const failedMigration =
    latest &&
    known.has(latest[1]) &&
    (migrationFailure.test(migrationOutput) ||
      (classes.size > 0 && /(?:^|\\n)At statement: *\d+(?=\\[rn]|\r?$)/m.test(migrationOutput)))
      ? latest[1]
      : null;
  return {
    lastStarted,
    failedMigration,
    sqlStateClasses: failedMigration || failedBeforeMigrations ? [...classes].slice(0, 5) : [],
  };
}
export function diagnosticsMain(path) {
  const text = readFileSync(path, 'utf8');
  const details = startupMigrationDetails(
    text,
    readdirSync(new URL('../supabase/migrations/', import.meta.url)),
  );
  const kinds = startupFailureKinds(text, details.failedMigration !== null);
  console.error('::error::Supabase startup diagnostic: ' + kinds.join(', '));
  const sources = startupRegistrySources(text);
  if (sources.length) console.error('::notice::Image sources referenced: ' + sources.join(', '));
  if (details.lastStarted)
    console.error('::notice::Last project migration started: ' + details.lastStarted);
  if (details.failedMigration)
    console.error('::notice::Failed project migration: ' + details.failedMigration);
  if (details.sqlStateClasses.length)
    console.error('::notice::PostgreSQL SQLSTATE classes: ' + details.sqlStateClasses.join(', '));
  for (const service of ['db', 'auth', 'kong', 'rest', 'edge_runtime', 'inbucket']) {
    const name = 'supabase_' + service + '_harmonia';
    try {
      const state = execFileSync(
        'docker',
        [
          'inspect',
          '--format',
          '{{.State.Status}} {{if .State.Health}}{{.State.Health.Status}}{{end}}',
          name,
        ],
        {
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'pipe'],
        },
      ).trim();
      if (
        /^(?:created|running|paused|restarting|removing|exited|dead)(?: (?:starting|healthy|unhealthy))?$/.test(
          state,
        )
      )
        console.error('::notice::' + name + ': ' + state);
    } catch {
      /* Missing containers and daemon failures do not disclose raw diagnostics. */
    }
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  diagnosticsMain(process.argv[2]);
