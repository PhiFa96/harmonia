import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { userInfo } from 'node:os';
import { isAbsolute, join } from 'node:path';
import { performance } from 'node:perf_hooks';
import pg from 'pg';
import { z } from 'zod';
import { currentKnowledgeSnapshot } from '../supabase/functions/_shared/knowledge.ts';
import { knowledgeLocaleSchema, KNOWLEDGE_LOCALES } from '../packages/content/src/knowledge.ts';
import { tuning } from './knowledge-semantic-tuning.ts';
import { articleTopics } from './knowledge-semantic/topics.mjs';
import {
  baselineHits,
  installIndex,
  installTopics,
  migrations,
  topicHits,
} from './knowledge-semantic/database.mjs';
import {
  chooseThreshold,
  criteria,
  documentPackage,
  fuse,
  measure,
  rrfConstant,
} from './knowledge-semantic/results.mjs';

const args = process.argv.slice(2);
assert.ok(
  !args.length || (args[0] === '--holdout' && args.length === 2),
  'Usage: node tools/knowledge-semantic-measure.mjs [--holdout questions.json]',
);
const holdoutPath = args[1];
const startedAt = performance.now();
const output = new URL('../artifacts/quality/knowledge-semantic/', import.meta.url);
const frozenPath = new URL('frozen-rule.json', output);
const writeJSON = (path, data, flag = 'w') =>
  writeFile(new URL(path, output), JSON.stringify(data, null, 2) + '\n', { flag, mode: 0o600 });
const digest = (value) => createHash('sha256').update(value).digest('hex');
const normalize = (question) =>
  question
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
const questionFields = {
  locale: knowledgeLocaleSchema,
  question: z.string().trim().min(1).max(4000),
};
const setSchema = z.strictObject({
  positive: z
    .strictObject({ ...questionFields, article: z.string().min(1) })
    .array()
    .min(1),
  negative: z
    .strictObject({ ...questionFields, article: z.null(), near: z.boolean().optional() })
    .array()
    .min(1),
});

const [snapshot, published] = await Promise.all(
  ['preview', 'published'].map(currentKnowledgeSnapshot),
);
assert.equal(snapshot.contentVersion, 33);
assert.equal(published.chunks.length, 0);
const topics = articleTopics(snapshot);
const chunkArticles = new Map(snapshot.chunks.map(({ id, articleId }) => [id, articleId]));
const stages = new Map(topics.map(({ articleId, stage }) => [articleId, stage]));
const known = new Set(topics.map(({ locale, articleId }) => `${locale}:${articleId}`));
const seen = new Set();
function validate(input) {
  const { positive, negative } = setSchema.parse(input);
  for (const locale of KNOWLEDGE_LOCALES) {
    assert.ok(
      positive.some((q) => q.locale === locale) && negative.some((q) => q.locale === locale),
      `Both kinds of query required for ${locale}`,
    );
  }
  return [...positive, ...negative].map((query) => {
    const key = normalize(query.question);
    assert.ok(key && !seen.has(key), 'Empty or duplicate normalized question');
    seen.add(key);
    if (query.article !== null)
      assert.ok(
        known.has(`${query.locale}:${query.article}`),
        `Unknown target article for ${query.locale}`,
      );
    return { ...query, stage: stages.get(query.article) ?? null };
  });
}

const tuningQueries = validate(tuning);
for (const locale of KNOWLEDGE_LOCALES) {
  const group = tuningQueries.filter((q) => q.locale === locale);
  assert.equal(group.filter((q) => q.article).length, 40);
  assert.equal(group.filter((q) => q.stage !== null && q.stage <= 2).length, 27);
  assert.equal(group.filter((q) => q.article === null).length, 20);
  assert.equal(group.filter((q) => q.near).length, 12);
}
const sources = [
  new URL(import.meta.url),
  ...[
    './knowledge-semantic-tuning.ts',
    './knowledge-semantic/topics.mjs',
    './knowledge-semantic/database.mjs',
    './knowledge-semantic/directory.mjs',
    './knowledge-semantic/package-lock.json',
    './knowledge-semantic/results.mjs',
    '../supabase/functions/_shared/knowledge.ts',
  ].map((path) => new URL(path, import.meta.url)),
  ...migrations,
];
const codeDigest = digest(
  JSON.stringify(await Promise.all(sources.map(async (url) => digest(await readFile(url))))),
);
const provenance = {
  snapshot: snapshot.digest,
  topics: digest(JSON.stringify(topics)),
  code: codeDigest,
};
const frozenSchema = z.strictObject({
  version: z.literal(1),
  provenance: z.strictObject({ snapshot: z.string(), topics: z.string(), code: z.string() }),
  variant: z.literal('v3'),
  threshold: z.number().min(0).max(1.01),
  rrfConstant: z.literal(rrfConstant),
  tuningAccepted: z.boolean(),
});
const external = holdoutPath ? await readFile(holdoutPath) : null;
const frozen = external ? frozenSchema.parse(JSON.parse(await readFile(frozenPath, 'utf8'))) : null;
if (frozen) {
  assert.deepEqual(
    frozen.provenance,
    provenance,
    'Frozen rule does not match the current measurement sources',
  );
  const tuned = JSON.parse(await readFile(new URL('tuning.json', output), 'utf8'));
  assert.deepEqual(frozen, tuned.rule, 'Frozen rule does not match the recorded tuning rule');
  assert.equal(frozen.threshold, tuned.selection.chosen.threshold, 'Tuning threshold changed');
}
const queries = external ? validate(JSON.parse(external)) : tuningQueries;

const host = process.env.HARMONIA_KNOWLEDGE_MEASURE_SOCKET;
const port = Number(process.env.HARMONIA_KNOWLEDGE_MEASURE_PORT ?? 5432);
assert.ok(
  host && isAbsolute(host) && Number.isInteger(port) && port > 0 && port <= 65535,
  'Use an absolute local PostgreSQL socket directory',
);
assert.ok(
  (await stat(join(host, `.s.PGSQL.${port}`))).isSocket(),
  'PostgreSQL Unix socket required',
);
const client = new pg.Client({
  host,
  port,
  user: process.env.HARMONIA_KNOWLEDGE_MEASURE_USER ?? userInfo().username,
  database: 'knowledge_semantic',
  ssl: false,
  connectionTimeoutMillis: 5000,
});

async function run() {
  const { rows } = await client.query(`select current_setting('server_version_num')::int as version,
    to_regclass('public.knowledge_chunks') as chunks, to_regclass('public.tutor_requests') as tutor`);
  assert.equal(Math.floor(rows[0].version / 10000), 17, 'PostgreSQL 17 required');
  assert.ok(
    !rows[0].chunks && !rows[0].tutor,
    'Use an empty dedicated knowledge_semantic database',
  );
  await installIndex(client, snapshot);
  if (frozen) {
    await installTopics(client, topics);
    await writeJSON(
      'holdout-attempt.json',
      { inputSha256: digest(external), frozen, criteria },
      'wx',
    );
  }
  const baseline = await measure(
    queries,
    async (query) =>
      documentPackage(snapshot, query.locale, await baselineHits(client, snapshot, query)),
    stages,
  );
  console.log('Baseline', JSON.stringify({ ...baseline.total, p95: baseline.p95.elapsedMs }));
  if (!frozen) await installTopics(client, topics);
  const v1 = await measure(
    queries,
    async (query) =>
      documentPackage(
        snapshot,
        query.locale,
        (await topicHits(client, snapshot, query)).filter(({ selected }) => selected),
      ),
    stages,
  );
  const rank = async (query) => {
    const base = await baselineHits(client, snapshot, query);
    return fuse(base, await topicHits(client, snapshot, query, base));
  };
  const selectionStart = performance.now();
  const observations = [];
  if (!frozen) for (const query of queries) observations.push({ query, ranked: await rank(query) });
  const selection = frozen ? null : chooseThreshold(snapshot, observations, chunkArticles);
  const rule = frozen ?? {
    version: 1,
    provenance,
    variant: 'v3',
    threshold: selection.chosen.threshold,
    rrfConstant,
    tuningAccepted: selection.chosen.accepted,
  };
  const selectionMs = performance.now() - selectionStart;
  const v3 = await measure(
    queries,
    async (query) =>
      documentPackage(
        snapshot,
        query.locale,
        (await rank(query)).filter(({ similarity }) => similarity >= rule.threshold),
      ),
    stages,
  );
  if (!frozen)
    assert.deepEqual(
      v3.total,
      selection.chosen.total,
      'Frozen rank/admission must reproduce the tuning result',
    );
  let v4;
  if (!frozen) {
    const { simulatedDirectory } = await import('./knowledge-semantic/directory.mjs');
    const fixture = simulatedDirectory(snapshot, topics, documentPackage);
    const knownDe = topics.find(({ locale }) => locale === 'de').articleId;
    assert.deepEqual(fixture.tool('de', [knownDe]), [knownDe]);
    assert.deepEqual(fixture.tool('en-US', ['missing-article']), []);
    assert.deepEqual(fixture.tool('en-GB', []), []);
    assert.deepEqual(fixture.tool('de', ['missing-article', knownDe, knownDe]), [knownDe]);
    v4 = {
      simulated: true,
      directory: fixture.counts,
      metrics: await measure(queries, fixture.run, stages),
    };
  }
  return {
    mode: frozen ? 'holdout' : 'tuning',
    criteria,
    provenance,
    rule,
    selection,
    selectionMs,
    publishedArticles: published.articleCount,
    baseline,
    v1,
    v3,
    v4,
    v2: { status: 'not-measured', note: 'See W1 offline model availability in the study.' },
    v5: { status: 'documentation-only' },
  };
}

await mkdir(output, { recursive: true, mode: 0o700 });
await client.connect();
let report;
try {
  await client.query('begin');
  report = await run();
} finally {
  try {
    await client.query('rollback');
  } finally {
    await client.end();
  }
}
report.elapsedMs = performance.now() - startedAt;
if (!frozen) {
  try {
    await writeJSON('frozen-rule.json', report.rule, 'wx');
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    assert.deepEqual(
      JSON.parse(await readFile(frozenPath, 'utf8')),
      report.rule,
      'Existing frozen rule differs',
    );
  }
  await writeJSON('topic-provenance.json', topics);
}
await writeJSON(`${report.mode}.json`, report, frozen ? 'wx' : 'w');
console.log(
  JSON.stringify(
    {
      mode: report.mode,
      elapsedMs: report.elapsedMs,
      threshold: report.rule.threshold,
      variants: Object.fromEntries(
        [
          ['baseline', report.baseline],
          ['v1', report.v1],
          ['v3', report.v3],
          ...(report.v4 ? [['v4Fixture', report.v4.metrics]] : []),
        ].map(([name, result]) => [
          name,
          { ...result.total, p95: result.p95, accepted: result.accepted },
        ]),
      ),
    },
    null,
    2,
  ),
);
if (frozen && !report.v3.accepted) process.exitCode = 1;
