# The local Functions bootstrap can return HTTP 500 for a JSON POST rejected before dispatch by a retired worker

## Affected area and versions

Local Supabase CLI 3.5.0, official slim Edge Runtime image v1.80.0, Docker 28.4.0 on Debian 13, Node.js 22.23.3 for the load driver, and `edge_runtime.policy = "per_worker"`. `supabase start` and `supabase functions serve` use the same local Docker bootstrap. This is the request-with-body case left open by [supabase/cli#6759](https://github.com/supabase/cli/pull/6759), which closed [supabase/cli#6675](https://github.com/supabase/cli/issues/6675) with recovery for bodyless requests.

## Minimal reproduction

Create a fresh local project directory with `supabase/functions/cpu-post/`. Use Docker and Node.js 22 or later. These steps use the default local API port `54321` and a disposable project.

Save `supabase/config.toml`:

```toml
project_id = "retired-worker-repro"

[db]
major_version = 17

[edge_runtime]
enabled = true
policy = "per_worker"

[functions.cpu-post]
verify_jwt = false
```

Save `supabase/functions/cpu-post/index.ts`:

```ts
Deno.serve(async (request) => {
  if (request.method !== 'POST') return new Response(null, { status: 405 });
  const { seed } = await request.json();
  const end = performance.now() + 20;
  let value = seed | 0;
  do {
    for (let i = 0; i < 4096; i++) value = (Math.imul(value, 1664525) + 1013904223) | 0;
  } while (performance.now() < end);
  return Response.json({ value });
});
```

Save `load.mjs`:

```js
const url = 'http://127.0.0.1:54321/functions/v1/cpu-post';
for (let wave = 0; wave < 12; wave++) {
  const results = await Promise.all(
    Array.from({ length: 64 }, async (_, seed) => {
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ seed }),
          signal: AbortSignal.timeout(10000),
        });
        const payload = await response.text();
        if (response.status === 500) {
          try {
            if (JSON.parse(payload).code === 'Internal Server Error') return '500 generic';
          } catch {
            // Count other HTTP 500 responses separately.
          }
        }
        return String(response.status);
      } catch (error) {
        return error.name === 'TimeoutError' ? 'timeout' : 'transport error';
      }
    }),
  );
  const counts = {};
  for (const result of results) counts[result] = (counts[result] ?? 0) + 1;
  console.log(JSON.stringify({ wave: wave + 1, counts }));
}
```

Run from the new project directory:

```sh
npx --yes supabase@3.5.0 start \
  --exclude gotrue,realtime,storage-api,imgproxy,mailpit,postgrest,postgres-meta,studio,logflare,vector,supavisor
node load.mjs
docker logs --timestamps supabase_edge_runtime_retired-worker-repro 2>&1 \
  | grep -c 'worker error WorkerAlreadyRetired'
npx --yes supabase@3.5.0 stop --no-backup
```

Each wave sends 64 independent POSTs with small JSON bodies. The race depends on scheduling and worker reuse. The load driver sends each POST once and counts statuses without logging request or response content.

## Expected and actual behavior

A worker that retires between selection and dispatch should yield the still pending request to a fresh worker, with the original JSON body and at most one handler invocation. The function itself returns HTTP 200 after reading a valid POST body. An actual resource-limit failure after handler execution starts should keep its usual error handling.

The local bootstrap can return HTTP 500 with `code: "Internal Server Error"` when the runtime rejects a dispatch with `WorkerAlreadyRetired`. One local run of the reproduction returned 760 HTTP 200 and eight generic HTTP 500 across 12 waves. All eight errors occurred in wave 5. The edge container logged eight `[functions] worker error WorkerAlreadyRetired` entries and six CPU-soft-limit events over the run, with zero CPU-hard-limit events, HTTP 503 or timeouts.

## Code path

- The CLI configures 1,000 ms soft and 2,000 ms hard CPU limits. The `per_worker` supervisor raises `is_retired` at the soft limit. The pool tests that flag and returns `WorkerAlreadyRetired` before forwarding the request to the handler. [CLI CPU limits](https://github.com/supabase/cli/blob/v3.5.0/apps/cli/src/shared/functions/serve.main.ts#L518) · [Runtime supervisor](https://github.com/supabase/edge-runtime/blob/v1.80.0/crates/base/src/worker/supervisor/strategy_per_worker.rs#L369) · [Runtime pool](https://github.com/supabase/edge-runtime/blob/v1.80.0/crates/base/src/worker/pool.rs#L627)
- The CLI forwards a body stream to `worker.fetch`. Recovery in the bootstrap is guarded by `req.body === null`. A POST with a body reaches the generic 500 fallback on `WorkerAlreadyRetired`. [CLI dispatch guard](https://github.com/supabase/cli/blob/v3.5.0/apps/cli/src/shared/functions/serve.main.ts#L549) · [CLI error mapping](https://github.com/supabase/cli/blob/v3.5.0/apps/cli/src/shared/functions/serve.main.ts#L203) · [Existing POST regression test](https://github.com/supabase/cli/blob/v3.5.0/apps/cli/src/shared/functions/serve-main-bundler.integration.test.ts#L388)
- [edge-runtime#742](https://github.com/supabase/edge-runtime/issues/742) and [edge-runtime#755](https://github.com/supabase/edge-runtime/pull/755) cover settling `UserWorker.fetch` when a cloned body pipe is interrupted. Settling the fetch gives the bootstrap an error it can handle. Recovery for POSTs also needs a replayable body and a pre-dispatch guarantee.

## Proposed behavior

Prefer reselecting a fresh worker inside the pool while it still owns an untouched request. If recovery belongs in the CLI bootstrap, retain a bounded copy of eligible bodies before forwarding, then use it once on a fresh worker only after an explicit pre-dispatch `WorkerAlreadyRetired`. Keep streaming uploads and over-limit bodies on their existing path unless the runtime can transfer them without buffering or loss. The proof of rejection before dispatch matters because a generic 500, disconnect or failure after dispatch can follow application side effects.

A regression test could force retirement between selection and dispatch, send a JSON POST and verify that the replacement worker reads the original body and runs the handler exactly once. A second test could simulate a failure after handler entry and verify that the bootstrap does not dispatch the POST again. A streaming-body case would cover the behavior discussed in [supabase/cli#6564](https://github.com/supabase/cli/issues/6564) and [edge-runtime#755](https://github.com/supabase/edge-runtime/pull/755).
