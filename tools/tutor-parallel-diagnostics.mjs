import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const runtimeSignals = {
  cancelled: /\bWorkerRequestCancelled\b/i,
  cpu_limit: /\bcpu(?: time)? (?:limit|exceeded|exhausted)\b/i,
  cpu_soft_limit: /\bCPU time soft limit reached\b/i,
  cpu_hard_limit: /\bCPU time hard limit reached\b/i,
  worker_retired: /\b(?:WorkerAlreadyRetired|worker has already retired)\b/i,
  response_aborted: /\bconnection aborted \(uri:/i,
  request_body_aborted: /\buser body write aborted\b/i,
  memory_limit: /\b(?:memory limit|heap out of memory|memory exceeded)\b/i,
  wall_clock: /\b(?:wall clock|wall-clock|request timed out)\b/i,
  worker_boot: /\b(?:(?:worker|isolate) boot|boot error|failed to boot)\b/i,
  worker_limit: /\b(?:worker limit|WORKER_LIMIT)\b/i,
  connection: /\b(?:connection refused|too many connections|connection closed)\b/i,
};

const signals = (line) =>
  Object.entries(runtimeSignals)
    .filter(([, pattern]) => pattern.test(line))
    .map(([event]) => event);

export function runtimeLogSummary(log) {
  const lines = log.split(/\r?\n/);
  return {
    lines: lines.length,
    matching: lines.flatMap((line, index) =>
      signals(line).map((event) => ({ line: index + 1, event })),
    ),
  };
}

const safeErrors = [
  'schema',
  'content',
  'rate',
  'storage',
  'server',
  'auth',
  'unavailable',
  'Internal Server Error',
  'Service Unavailable',
  'Bad Gateway',
  'Gateway Timeout',
  'WORKER_LIMIT',
  'WORKER_ERROR',
  'BOOT_ERROR',
  'WorkerRequestCancelled',
];

const genericServerError = 'Internal Server Error';
// Match the entire JSON body so an error code or a duplicate field cannot be
// hidden behind a matching message.
const genericServerErrorJson =
  /^\s*(?:"Internal Server Error"|\{\s*"(?:msg|message|error)"\s*:\s*"Internal Server Error"\s*\})\s*$/u;
const cliGenericServerError = JSON.stringify({
  code: genericServerError,
  message: 'Request failed due to an internal server error',
});
const functionErrorCode = /"error"\s*:\s*"[a-z][a-z0-9_]*"/u;

function infrastructureClass(status, text, servedBy, events) {
  if (status === 500 && !functionErrorCode.test(text)) {
    if (events.includes('worker_retired')) return 'worker_retired';
    if (
      text === genericServerError ||
      text === cliGenericServerError ||
      genericServerErrorJson.test(text)
    )
      return 'runtime_generic_500';
  }
  if (status === 503 && text === '' && servedBy !== 'edge_runtime') return 'runtime_empty_503';
  return null;
}

export function tutorFailureExcerpt(text, headers, status) {
  // Limit the diagnostic excerpt to 200 characters. Neither arbitrary response
  // text nor header values are published.
  const excerpt = text.slice(0, 200);
  const body = safeErrors.filter((message) => {
    const escaped = JSON.stringify(message);
    return excerpt.trim() === message || excerpt.includes(escaped);
  });
  const mime = headers.get('content-type')?.split(';')[0]?.trim().toLowerCase();
  const contentType = ['application/json', 'text/plain', 'text/html', 'text/event-stream'].includes(
    mime,
  )
    ? mime
    : mime
      ? 'other'
      : null;
  const header = headers.get('x-served-by');
  const servedBy =
    header && /\bedge[-_]runtime\b/i.test(header) ? 'edge_runtime' : header ? 'other' : null;
  const events = signals(excerpt);
  const retryClass = infrastructureClass(status, text, servedBy, events);
  return {
    contentType,
    servedBy,
    body: body.length ? body : text.length ? ['unclassified'] : [],
    signals: events,
    ...(retryClass ? { infrastructureClass: retryClass } : {}),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(runtimeLogSummary(readFileSync(0, 'utf8'))));
