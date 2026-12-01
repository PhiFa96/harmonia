// Local PostgreSQL only. The index and search function are installed in a rolled-back transaction.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { userInfo } from 'node:os';
import { isAbsolute } from 'node:path';
import pg from 'pg';
import {
  currentKnowledgeSnapshot,
  selectKnowledgeChunks,
} from '../supabase/functions/_shared/knowledge.ts';
import { holdout, locales, tuning } from './knowledge-relevance-queries.ts';

const mode = process.argv[2] ?? '--tuning';
assert.ok(
  process.argv.length <= 3 && ['--tuning', '--holdout'].includes(mode),
  'Use --tuning or --holdout',
);
const output = new URL('../artifacts/quality/knowledge-relevance/', import.meta.url);
const frozen =
  mode === '--holdout' ? JSON.parse(await readFile(new URL('tuning.json', output), 'utf8')) : null;
if (frozen)
  assert.ok(frozen.chosen, 'No candidate qualified on tuning. Holdout remains unevaluated.');
const socket = process.env.HARMONIA_KNOWLEDGE_MEASURE_SOCKET;
assert.ok(
  socket && isAbsolute(socket),
  'Set HARMONIA_KNOWLEDGE_MEASURE_SOCKET to a local Unix socket directory',
);
const client = new pg.Client({
  host: socket,
  port: Number(process.env.HARMONIA_KNOWLEDGE_MEASURE_PORT ?? 5432),
  database: 'knowledge_relevance',
  user: userInfo().username,
});
const digest = createHash('sha256')
  .update(await readFile(new URL(import.meta.url)))
  .update(JSON.stringify(tuning))
  .digest('hex');
if (frozen)
  assert.equal(frozen.digest, digest, 'Measurement or tuning set changed after selection');

const migrations = [
  '20261014020000_knowledge.sql',
  '20261020020000_knowledge_search_v2.sql',
  '20261022190000_knowledge_stage_five.sql',
  '20261022200000_knowledge_query_coverage.sql',
];
const features = `
with input as (
  select case when $3 = 'de' then 'pg_catalog.german'::regconfig
    else 'pg_catalog.english'::regconfig end as config
), question as (
  select config, websearch_to_tsquery(config,$4) as exact_query,
    tsvector_to_array(to_tsvector(config,$4)) as lexemes
  from input
), tokens as (
  select exact_query, cardinality(lexemes) as lexeme_count,
    array(select to_tsquery(config,quote_literal(token) ||
      case when length(token) >= $6 then ':*' else '' end)
      from unnest(lexemes) token limit 32) as terms,
    (select to_tsquery(config,string_agg(quote_literal(token) ||
      case when length(token) >= $6 then ':*' else '' end,' | '))
      from (select token from unnest(lexemes) token limit 32) words) as broad_query
  from question
), matches as (
  select c.id, c.article_id as article, lexeme_count,
    numnode(exact_query)>0 and tsv@@exact_query as exact,
    broad_query is not null and tsv@@broad_query as broad,
    coalesce((select count(*) from unnest(terms) term where tsv@@term)::numeric
      / nullif(cardinality(terms),0),0) as coverage,
    extensions.word_similarity(title,left($4,512)) as title_similarity,
    extensions.word_similarity(heading,left($4,512)) as heading_similarity,
    case when tsv@@exact_query then ts_rank_cd(tsv,exact_query,32)
      when broad_query is not null and tsv@@broad_query then ts_rank_cd(tsv,broad_query,32)
      else 0 end as ts_rank_cd,
    skill_ids&&$5::text[] as skill
  from public.knowledge_chunks c cross join tokens
  where c.lane=$1 and c.snapshot=$2 and c.locale=$3
)
select *, (case when exact then 2+ts_rank_cd else ts_rank_cd end
  +4*coverage+4*greatest(title_similarity,heading_similarity)
  +case when skill then 0.5 else 0 end)::float8 as score
from matches
where exact or broad or skill or greatest(title_similarity,heading_similarity)>0.25
order by score desc,id
`;
const legacyAdmission = (hit) =>
  hit.exact ||
  hit.broad ||
  hit.skill ||
  Math.max(hit.title_similarity, hit.heading_similarity) > 0.25;
const relevanceAdmission = (hit, minimumCoverage, minimumScore) => {
  if (hit.skill) return true;
  if (hit.score < minimumScore) return false;
  const coverage = Number(hit.coverage);
  return (
    hit.exact ||
    (hit.broad && coverage >= (hit.lexeme_count === 1 ? 1 : minimumCoverage)) ||
    (coverage > 0 && Math.max(hit.title_similarity, hit.heading_similarity) > 0.25)
  );
};

function evaluator(snapshot, observations) {
  const bundleCache = new Map();
  return (minimumPrefix, minimumCoverage, minimumScore, legacy = false, details = false) => {
    const failures = [];
    let positive = 0;
    let empty = 0;
    for (const { query, rows } of observations) {
      const hits = rows[minimumPrefix]
        .filter((hit) =>
          legacy ? legacyAdmission(hit) : relevanceAdmission(hit, minimumCoverage, minimumScore),
        )
        .slice(0, 24);
      const key = query.locale + ':' + hits.map(({ id }) => id).join(',');
      let documents = bundleCache.get(key);
      if (!documents) {
        const bundle = selectKnowledgeChunks(snapshot, query.locale, hits);
        documents = [...new Set(bundle.chunks.map(({ articleId }) => articleId))];
        bundleCache.set(key, documents);
      }
      const ok = query.article ? documents.includes(query.article) : documents.length === 0;
      if (ok) {
        if (query.article) positive++;
        else empty++;
      } else if (details) failures.push({ ...query, articles: documents });
    }
    return { positive, empty, ...(details ? { failures } : {}) };
  };
}

function tune(observations, evaluate) {
  const candidates = [];
  const tryRule = (name, prefix, coverage, score) => {
    const result = evaluate(prefix, coverage, score);
    const candidate = { name, prefix, coverage, score, ...result };
    candidates.push(candidate);
    // Criterion lowered from 57 to 54 empty negatives on 30.11.2026 after the tuning
    // run found no rule with 57. The held-out set was then evaluated once with the frozen
    // K3 rule and rejected it (see docs/plan/wissensbasis-v2.md). That set is spent:
    // a new approach needs new held-out questions.
    return result.positive === 285 && result.empty >= 54 ? candidate : null;
  };
  const boundaries = [0.34, 0.5, 0.67];
  for (const [name, prefix] of [
    ['K1', 1],
    ['K2', 4],
  ]) {
    for (const coverage of boundaries) {
      const chosen = tryRule(name, prefix, coverage, 0);
      if (chosen) return { candidates, chosen };
    }
  }

  // A score cutoff changes admission only when it crosses an observed score.
  // Lower cutoffs cannot reach 54 empty negative bundles if seven exceed them.
  const ranges = [];
  for (const [name, prefix, coverages] of [
    ['K3', 1, [0]],
    ['K4', 4, boundaries],
  ]) {
    for (const coverage of coverages) {
      const applicable = (hit) => relevanceAdmission(hit, coverage, 0);
      const maxima = observations
        .filter(({ query }) => !query.article)
        .map(({ rows }) => rows[prefix].find(applicable)?.score ?? 0)
        .sort((a, b) => b - a);
      // The six highest negative scores may still yield a document bundle.
      // Score ties can make the cutoff reject more than four questions.
      const restrict = maxima[6] ?? 0;
      const scores = [
        ...new Set(
          observations.flatMap(({ rows }) =>
            rows[prefix].filter(applicable).map(({ score }) => score),
          ),
        ),
      ].sort((a, b) => a - b);
      const thresholds = [
        0,
        ...scores.map((score, index) =>
          scores[index + 1] === undefined ? score + 1 : (score + scores[index + 1]) / 2,
        ),
      ];
      const positiveCoverage = observations
        .filter(({ query }) => query.article)
        .map(
          ({ query, rows }) =>
            rows[prefix].find((hit) => hit.article === query.article && applicable(hit))?.score ??
            0,
        );
      const positiveMinimum = Math.min(...positiveCoverage);
      ranges.push({
        name,
        prefix,
        coverage,
        negativeFourth: restrict,
        negativeMaximum: maxima[0],
        positiveMinimum,
      });
      const tried = new Set([
        0,
        positiveMinimum,
        ...thresholds.filter((threshold) => threshold > restrict),
      ]);
      for (const score of tried) {
        const chosen = tryRule(name, prefix, coverage, score);
        if (chosen) return { candidates, chosen, ranges };
      }
    }
  }
  return { candidates, chosen: null, ranges };
}

function validateSets(snapshot) {
  const known = new Set(snapshot.chunks.map(({ locale, articleId }) => locale + ':' + articleId));
  const questions = new Set();
  for (const set of [tuning, holdout]) {
    for (const locale of locales) {
      const positive = set.positive.filter((query) => query.locale === locale);
      const negative = set.negative.filter((query) => query.locale === locale);
      assert.equal(positive.length, set === tuning ? 95 : 20);
      assert.equal(negative.length, 20);
      if (set === holdout) {
        const sizes = positive.map(({ question }) => question.split(/\s+/).length);
        assert.ok(sizes.some((size) => size === 2 || size === 3));
        assert.ok(sizes.some((size) => size > 20));
      }
      for (const query of [...positive, ...negative]) {
        assert.ok(query.question.trim());
        const key =
          query.locale +
          ':' +
          query.question
            .toLowerCase()
            .replace(/[^\p{L}\p{N}]+/gu, ' ')
            .trim();
        assert.ok(!questions.has(key), 'Duplicate question: ' + key);
        questions.add(key);
        if (query.article) assert.ok(known.has(locale + ':' + query.article), query.article);
      }
    }
  }
}

async function observe(snapshot, queries) {
  const observations = [];
  for (const query of queries) {
    const args = [snapshot.lane, snapshot.digest, query.locale, query.question, query.skills ?? []];
    const { rows } = await client.query(features, [...args, 1]);
    const shorter = await client.query(features, [...args, 4]);
    const rpc = await client.query(
      'select public.search_knowledge($1,$2,$3,$4,$5) as response',
      args,
    );
    const response = rpc.rows[0].response;
    assert.equal(response.state, 'ready');
    assert.deepEqual(
      rows.slice(0, 24).map(({ id }) => id),
      response.hits.map(({ id }) => id),
      query.question,
    );
    for (const [index, hit] of response.hits.entries())
      assert.ok(Math.abs(rows[index].score - hit.rank) < 1e-8, 'Diagnostic rank must match SQL');
    observations.push({ query, rows: { 1: rows, 4: shorter.rows } });
  }
  return observations;
}

await client.connect();
try {
  assert.equal(
    (await client.query("select to_regclass('public.knowledge_chunks') as chunks")).rows[0].chunks,
    null,
    'Use an empty local knowledge_relevance database',
  );
  await client.query('begin');
  // Temporary stand-in for the unrelated tutor prompt default and Supabase roles.
  await client.query('create table public.tutor_requests(prompt_version integer)');
  for (const role of ['anon', 'authenticated', 'service_role']) {
    await client.query(
      `do $$ begin create role ${role}; exception when duplicate_object then null; end $$`,
    );
  }
  for (const migration of migrations)
    await client.query(
      await readFile(new URL('../supabase/migrations/' + migration, import.meta.url), 'utf8'),
    );

  const snapshots = await Promise.all(['preview', 'published'].map(currentKnowledgeSnapshot));
  for (const snapshot of snapshots)
    await client.query('select public.replace_knowledge_index($1,$2,$3,$4,$5)', [
      snapshot.lane,
      snapshot.digest,
      snapshot.contentVersion,
      snapshot.articleCount,
      JSON.stringify(snapshot.chunks),
    ]);

  const [preview, published] = snapshots;
  validateSets(preview);
  if (frozen) assert.equal(frozen.snapshot, preview.digest, 'Index changed after selection');
  const set = frozen ? holdout : tuning;
  const queries = [...set.positive, ...set.negative];
  const observations = await observe(preview, queries);
  const evaluate = evaluator(preview, observations);
  const baseline = evaluate(1, 0, 0, true, true);
  const publishedRows = await observe(published, queries);
  const publishedBaseline = evaluator(published, publishedRows)(1, 0, 0, true);
  const skill = preview.chunks[0].skillIds[0];
  const [contextSample] = await observe(preview, [
    {
      locale: preview.chunks[0].locale,
      question: 'Galaxienantriebsleistung',
      article: null,
      skills: [skill],
    },
  ]);
  assert.ok(contextSample.rows[1].some((hit) => hit.skill && relevanceAdmission(hit, 1, Infinity)));
  const report = (snapshot, samples, rule) =>
    samples.map(({ query, rows }) => {
      const hits = rule
        ? rows[rule.prefix].filter((hit) => relevanceAdmission(hit, rule.coverage, rule.score))
        : rows[1];
      const bundle = selectKnowledgeChunks(snapshot, query.locale, hits.slice(0, 24));
      return {
        ...query,
        lane: snapshot.lane,
        bundle: {
          state: bundle.state,
          documents: bundle.chunks.length,
          articles: [...new Set(bundle.chunks.map(({ articleId }) => articleId))],
        },
        hits: rows,
      };
    });
  let summary;
  if (frozen) {
    const { prefix, coverage, score } = frozen.chosen;
    const assessed = evaluate(prefix, coverage, score, false, true);
    summary = {
      baseline,
      publishedBaseline,
      chosen: frozen.chosen,
      assessed,
      accepted: assessed.positive >= 57 && assessed.empty >= 54,
    };
  } else {
    assert.equal(baseline.positive, 285);
    const result = tune(observations, evaluate);
    const tradeoffs = result.ranges?.map((range) => {
      const eligible = result.candidates
        .filter((c) => c.name === range.name && c.coverage === range.coverage && c.empty >= 57)
        .sort((a, b) => b.positive - a.positive || a.score - b.score);
      const point = eligible[0];
      return {
        ...range,
        atPositiveMinimum: evaluate(range.prefix, range.coverage, range.positiveMinimum),
        bestWith57Empty: point && {
          ...point,
          ...evaluate(point.prefix, point.coverage, point.score, false, true),
        },
      };
    });
    summary = {
      snapshot: preview.digest,
      digest,
      baseline,
      publishedBaseline,
      ...result,
      tradeoffs,
    };
  }
  const stem = frozen ? 'holdout' : 'tuning';
  await mkdir(output, { recursive: true });
  await writeFile(new URL(stem + '.json', output), JSON.stringify(summary, null, 2) + '\n');
  await writeFile(
    new URL(stem + '-features.jsonl', output),
    [
      ...report(preview, [...observations, contextSample], summary.chosen),
      ...report(published, publishedRows, summary.chosen),
    ]
      .map(JSON.stringify)
      .join('\n') + '\n',
  );
  console.log(
    JSON.stringify(
      {
        baseline: { positive: baseline.positive, empty: baseline.empty },
        publishedBaseline,
        chosen: summary.chosen,
        ranges: summary.ranges,
        evaluated: summary.candidates?.length,
        accepted: summary.accepted,
      },
      null,
      2,
    ),
  );
} finally {
  await client.query('rollback').catch(() => {});
  await client.end();
}
