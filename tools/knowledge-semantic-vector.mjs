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
import { baselineHits, installIndex, migrations } from './knowledge-semantic/database.mjs';
import {
  loadEmbedder,
  models,
  pooling,
  runtime,
  vectorLiteral,
} from './knowledge-semantic/embedding.mjs';
import {
  chooseThreshold,
  criteria,
  documentPackage,
  measure,
  rrfConstant,
} from './knowledge-semantic/results.mjs';

// W2: local vector search with multilingual E5 (V2) and word search + E5 (V3b).
// The procedure is pre-registered in docs/plan/wissenssuche-semantik.md (W2).
const usage =
  'Usage: node tools/knowledge-semantic-vector.mjs [--model e5|gte] [--holdout questions.json]';
const args = process.argv.slice(2);
const option = (name) => {
  const at = args.indexOf(name);
  return at === -1 ? undefined : args[at + 1];
};
const modelName = option('--model') ?? 'e5';
const holdoutPath = option('--holdout');
assert.ok(args.length === 2 * [option('--model'), holdoutPath].filter(Boolean).length, usage);
const model = models[modelName];
assert.ok(model, usage);
// Only a rule on all three locales can qualify; the English-only comparison stays diagnostic.
assert.ok(!holdoutPath || modelName === 'e5', 'Only the three-locale E5 rule may run the holdout');
const startedAt = performance.now();
const output = new URL('../artifacts/quality/knowledge-semantic/', import.meta.url);
const frozenPath = new URL('w2-frozen-rule.json', output);
const indexPath = new URL(`w2-index-${modelName}.json`, output);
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
    './knowledge-semantic/embedding.mjs',
    './knowledge-semantic/package-lock.json',
    './knowledge-semantic/results.mjs',
    '../supabase/functions/_shared/knowledge.ts',
  ].map((path) => new URL(path, import.meta.url)),
  ...migrations,
];
const codeDigest = digest(
  JSON.stringify(await Promise.all(sources.map(async (url) => digest(await readFile(url))))),
);

// Passage text: title, section heading and section text, one per line.
const passageText = ({ title, heading, body }) => `${title}\n${heading}\n${body}`;
const chunks = snapshot.chunks.filter(({ locale }) => model.locales.includes(locale));
const embedder = await loadEmbedder(model);
const tokenizer = embedder.extractor.tokenizer;
const tokenCounts = chunks.map(
  (chunk) =>
    tokenizer(model.prefixes.passage + passageText(chunk), { truncation: false }).input_ids.dims[1],
);

let index;
let indexBuild = null;
const external = holdoutPath ? await readFile(holdoutPath) : null;
if (external) {
  index = JSON.parse(await readFile(indexPath, 'utf8'));
} else {
  const buildStart = performance.now();
  const cpu = process.cpuUsage();
  const vectors = [];
  for (let start = 0; start < chunks.length; start += 16) {
    const batch = chunks.slice(start, start + 16);
    vectors.push(...(await embedder.passages(batch.map(passageText))));
  }
  const { user, system } = process.cpuUsage(cpu);
  indexBuild = {
    elapsedMs: performance.now() - buildStart,
    cpuMs: (user + system) / 1000,
    rssMiB: process.memoryUsage.rss() / 2 ** 20,
  };
  index = {
    snapshot: snapshot.digest,
    entries: chunks.map(({ id, locale }, i) => ({
      id,
      locale,
      embedding: vectorLiteral(vectors[i]),
    })),
  };
  await mkdir(output, { recursive: true, mode: 0o700 });
  await writeJSON(`w2-index-${modelName}.json`, index);
}
assert.equal(index.snapshot, snapshot.digest, 'Vector index belongs to another snapshot');
assert.deepEqual(
  index.entries.map(({ id }) => id),
  chunks.map(({ id }) => id),
);
const vectorsDigest = digest(JSON.stringify(index.entries));

const provenance = {
  snapshot: snapshot.digest,
  topics: digest(JSON.stringify(topics)),
  code: codeDigest,
  vectors: vectorsDigest,
  model: { id: model.id, revision: model.revision, files: model.files },
};
const localeOk = (metrics) => {
  const rate = ({ ok, total }) => ok / total;
  return (
    rate(metrics.total.positive) >= criteria.positive &&
    rate(metrics.total.negative) >= criteria.negative &&
    model.locales.every(
      (locale) =>
        rate(metrics.locale[locale].positive) >= criteria.localePositive &&
        rate(metrics.locale[locale].negative) >= criteria.localeNegative,
    )
  );
};
// Same ordering as chooseThreshold, with acceptance restricted to the model's locales.
function rechoose({ candidates, margin }) {
  const scored = candidates.map((c) => ({ ...c, accepted: localeOk(c) }));
  const chosen = [...scored].sort(
    (a, b) =>
      Number(b.accepted) - Number(a.accepted) ||
      b.balanced - a.balanced ||
      b.threshold - a.threshold,
  )[0];
  return {
    candidates: scored,
    chosen,
    margin: {
      ...margin,
      weakestMinusThreshold:
        margin.weakestTarget === null ? null : margin.weakestTarget - chosen.threshold,
    },
  };
}
const frozenSchema = z.strictObject({
  version: z.literal(1),
  provenance: z.strictObject({
    snapshot: z.string(),
    topics: z.string(),
    code: z.string(),
    vectors: z.string(),
    model: z.strictObject({
      id: z.string(),
      revision: z.string(),
      files: z.array(z.strictObject({ path: z.string(), bytes: z.number(), sha256: z.string() })),
    }),
  }),
  variant: z.enum(['v2', 'v3b']),
  threshold: z.number().min(0).max(1.01),
  rrfConstant: z.literal(rrfConstant),
  candidates: z.literal(24),
  tuningAccepted: z.literal(true),
});
const frozen = external ? frozenSchema.parse(JSON.parse(await readFile(frozenPath, 'utf8'))) : null;
if (frozen) {
  assert.deepEqual(frozen.provenance, provenance, 'Frozen rule does not match current sources');
  const tuned = JSON.parse(await readFile(new URL('w2-tuning-e5.json', output), 'utf8'));
  assert.deepEqual(frozen, tuned.rule, 'Frozen rule does not match the recorded tuning rule');
}
const queries = external
  ? validate(JSON.parse(external))
  : tuningQueries.filter(({ locale }) => model.locales.includes(locale));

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

async function installVectors() {
  await client.query('create extension if not exists vector');
  await client.query(`create temporary table w2_vectors (id text primary key, locale text not null,
    embedding vector(${model.dimension}) not null) on commit drop`);
  await client.query(
    `insert into w2_vectors select id, locale, embedding::vector
     from jsonb_to_recordset($1::jsonb) as records(id text, locale text, embedding text)`,
    [JSON.stringify(index.entries)],
  );
  const { rows } = await client.query(`select count(*)::int as n,
    (select extversion from pg_extension where extname='vector') as version from w2_vectors`);
  assert.equal(rows[0].n, chunks.length);
  return rows[0].version;
}

// Exact cosine ranking (sequential scan, no ANN index), filtered by locale.
async function vectorHits(query, vector) {
  const { rows } = await client.query(
    `select id, (1 - (embedding <=> $2::vector))::float8 as similarity from w2_vectors
     where locale = $1 order by embedding <=> $2::vector, id limit 24`,
    [query.locale, vector],
  );
  return rows;
}

async function similarities(ids, vector) {
  if (!ids.length) return new Map();
  const { rows } = await client.query(
    `select id, (1 - (embedding <=> $2::vector))::float8 as similarity from w2_vectors
     where id = any($1::text[])`,
    [ids, vector],
  );
  return new Map(rows.map(({ id, similarity }) => [id, similarity]));
}

// Returns both candidate lists with original ranks; cosine is known for every candidate.
async function observe(query) {
  const vector = vectorLiteral(await embedder.query(query.question));
  const dense = await vectorHits(query, vector);
  const words = (await baselineHits(client, snapshot, query)).slice(0, 24);
  const cosine = new Map(dense.map(({ id, similarity }) => [id, similarity]));
  const missing = words.map(({ id }) => id).filter((id) => !cosine.has(id));
  for (const [id, similarity] of await similarities(missing, vector)) cosine.set(id, similarity);
  return { dense, words, cosine };
}

const v2Ranked = ({ dense }) => dense.map(({ id, similarity }) => ({ id, similarity }));
function v3bRanked({ dense, words, cosine }) {
  const scores = new Map();
  for (const hits of [dense, words]) {
    hits.forEach(({ id }, index) => {
      scores.set(id, (scores.get(id) ?? 0) + 1 / (rrfConstant + index + 1));
    });
  }
  return [...scores]
    .map(([id, rank]) => ({ id, rank, similarity: cosine.get(id) }))
    .sort((a, b) => b.rank - a.rank || a.id.localeCompare(b.id));
}
const rankers = { v2: v2Ranked, v3b: v3bRanked };

function coverage(observations, rank) {
  const positive = observations.filter(({ query }) => query.article);
  const has = (ids, article) => ids.some((id) => chunkArticles.get(id) === article);
  return {
    candidates: positive.filter(({ query, seen }) =>
      has(
        rank(seen).map(({ id }) => id),
        query.article,
      ),
    ).length,
    vector: positive.filter(({ query, seen }) =>
      has(
        seen.dense.map(({ id }) => id),
        query.article,
      ),
    ).length,
    word: positive.filter(({ query, seen }) =>
      has(
        seen.words.map(({ id }) => id),
        query.article,
      ),
    ).length,
    total: positive.length,
  };
}

const compact = ({ candidates, chosen, margin }) => ({
  chosen: { ...chosen },
  margin,
  curve: candidates.map(({ threshold, total, accepted, balanced }) => ({
    threshold,
    positive: total.positive.ok,
    negative: total.negative.ok,
    accepted,
    balanced,
  })),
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
  const pgvector = await installVectors();
  if (frozen) {
    await writeJSON(
      'w2-holdout-attempt.json',
      { inputSha256: digest(external), frozen, criteria },
      'wx',
    );
    const rank = rankers[frozen.variant];
    const result = await measure(
      queries,
      async (query) =>
        documentPackage(
          snapshot,
          query.locale,
          rank(await observe(query)).filter(({ similarity }) => similarity >= frozen.threshold),
        ),
      stages,
    );
    return {
      mode: 'holdout',
      pgvector,
      rule: frozen,
      criteria,
      provenance,
      result: { ...result, accepted: localeOk(result) },
    };
  }

  const observeStart = performance.now();
  const observations = [];
  for (const query of queries) observations.push({ query, seen: await observe(query) });
  const observeMs = performance.now() - observeStart;
  const variants = {};
  for (const [name, rank] of Object.entries(rankers)) {
    const ranked = observations.map(({ query, seen }) => ({ query, ranked: rank(seen) }));
    const selection = rechoose(chooseThreshold(snapshot, ranked, chunkArticles));
    const unthresholded = await measure(
      queries,
      async (query) =>
        documentPackage(snapshot, query.locale, ranked.find((o) => o.query === query).ranked),
      stages,
    );
    variants[name] = {
      coverage: coverage(observations, rank),
      selection: compact(selection),
      unthresholded: { total: unthresholded.total, locale: unthresholded.locale },
    };
  }
  const order = ['v2', 'v3b'];
  const [best] = order
    .map((name) => ({ name, chosen: variants[name].selection.chosen }))
    .sort(
      (a, b) =>
        Number(b.chosen.accepted) - Number(a.chosen.accepted) ||
        b.chosen.balanced - a.chosen.balanced ||
        b.chosen.threshold - a.chosen.threshold ||
        order.indexOf(a.name) - order.indexOf(b.name),
    );
  const rank = rankers[best.name];
  const threshold = best.chosen.threshold;
  // Re-run the chosen point end to end (query embedding included) for metrics and timing.
  const chosenRun = await measure(
    queries,
    async (query) =>
      documentPackage(
        snapshot,
        query.locale,
        rank(await observe(query)).filter(({ similarity }) => similarity >= threshold),
      ),
    stages,
  );
  assert.deepEqual(chosenRun.total, best.chosen.total, 'Chosen point must reproduce');
  chosenRun.accepted = localeOk(chosenRun);
  const rule = {
    version: 1,
    provenance,
    variant: best.name,
    threshold,
    rrfConstant,
    candidates: 24,
    tuningAccepted: best.chosen.accepted,
  };
  // Per positive query: best target similarity among candidates, for the failure table.
  const targetSimilarity = observations
    .filter(({ query }) => query.article)
    .map(({ query, seen }) => {
      const target = rank(seen).filter(({ id }) => chunkArticles.get(id) === query.article);
      return {
        locale: query.locale,
        question: query.question,
        article: query.article,
        best: target.length ? Math.max(...target.map(({ similarity }) => similarity)) : null,
      };
    });
  return {
    mode: 'tuning',
    pgvector,
    criteria,
    provenance,
    observeMs,
    variants,
    best: best.name,
    rule,
    chosen: chosenRun,
    targetSimilarity,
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
await embedder.dispose();
report.model = { name: modelName, ...model, runtime, pooling };
report.index = {
  sections: chunks.length,
  byLocale: Object.fromEntries(
    model.locales.map((l) => [l, chunks.filter((c) => c.locale === l).length]),
  ),
  dimension: model.dimension,
  passageFormat: 'passage: title\\nheading\\nbody',
  tokens: {
    max: Math.max(...tokenCounts),
    over512: tokenCounts.filter((n) => n > 512).length,
  },
  build: indexBuild,
  storage: `artifacts/quality/knowledge-semantic/w2-index-${modelName}.json (ignored)`,
};
report.elapsedMs = performance.now() - startedAt;
if (report.mode === 'tuning' && modelName === 'e5' && report.rule.tuningAccepted) {
  try {
    await writeJSON('w2-frozen-rule.json', report.rule, 'wx');
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    assert.deepEqual(
      JSON.parse(await readFile(frozenPath, 'utf8')),
      report.rule,
      'Existing frozen W2 rule differs',
    );
  }
}
await writeJSON(
  `w2-${report.mode}-${modelName}.json`,
  report,
  report.mode === 'holdout' ? 'wx' : 'w',
);
const brief = (r) => ({ ...r.total, accepted: r.accepted, locale: r.locale });
console.log(
  JSON.stringify(
    report.mode === 'tuning'
      ? {
          elapsedMs: report.elapsedMs,
          index: report.index,
          best: report.best,
          rule: {
            variant: report.rule.variant,
            threshold: report.rule.threshold,
            accepted: report.rule.tuningAccepted,
          },
          variants: Object.fromEntries(
            Object.entries(report.variants).map(([name, v]) => [
              name,
              {
                coverage: v.coverage,
                chosen: {
                  threshold: v.selection.chosen.threshold,
                  ...brief(v.selection.chosen),
                  balanced: v.selection.chosen.balanced,
                },
                margin: v.selection.margin,
                unthresholded: v.unthresholded,
              },
            ]),
          ),
          chosenP95: report.chosen.p95,
        }
      : {
          mode: 'holdout',
          rule: report.rule.variant,
          threshold: report.rule.threshold,
          ...brief(report.result),
          p95: report.result.p95,
        },
    null,
    2,
  ),
);
if (report.mode === 'holdout' && !report.result.accepted) process.exitCode = 1;
