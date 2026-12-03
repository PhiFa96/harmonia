import { performance } from 'node:perf_hooks';
import { selectKnowledgeChunks } from '../../supabase/functions/_shared/knowledge.ts';

export const criteria = {
  positive: 0.95,
  negative: 0.9,
  localePositive: 0.9,
  localeNegative: 0.85,
};
export const rrfConstant = 60;

export function fuse(baseline, topics) {
  const scores = new Map();
  for (const hits of [baseline, topics.filter(({ selected }) => selected)]) {
    hits.forEach(({ id }, index) => {
      scores.set(id, (scores.get(id) ?? 0) + 1 / (rrfConstant + index + 1));
    });
  }
  const similarity = new Map(topics.map(({ id, similarity }) => [id, similarity]));
  return [...scores]
    .map(([id, rank]) => ({ id, rank, similarity: similarity.get(id) ?? 0 }))
    .sort((a, b) => b.rank - a.rank || a.id.localeCompare(b.id));
}

export function documentPackage(snapshot, locale, hits) {
  return [
    ...new Set(
      selectKnowledgeChunks(snapshot, locale, hits.slice(0, 24)).chunks.map(
        ({ articleId }) => articleId,
      ),
    ),
  ];
}

function tally(rows) {
  const positive = rows.filter(({ article }) => article !== null);
  const negative = rows.filter(({ article }) => article === null);
  return {
    positive: { ok: positive.filter(({ correct }) => correct).length, total: positive.length },
    negative: { ok: negative.filter(({ correct }) => correct).length, total: negative.length },
  };
}

const rate = ({ ok, total }) => (total ? ok / total : null);

export function summarize(rows) {
  const total = tally(rows);
  const locale = Object.fromEntries(
    ['de', 'en-US', 'en-GB'].map((name) => [
      name,
      tally(rows.filter((row) => row.locale === name)),
    ]),
  );
  const accepted =
    rate(total.positive) >= criteria.positive &&
    rate(total.negative) >= criteria.negative &&
    Object.values(locale).every(
      (bucket) =>
        rate(bucket.positive) >= criteria.localePositive &&
        rate(bucket.negative) >= criteria.localeNegative,
    );
  return { total, locale, accepted };
}

export function rowResult(query, articles) {
  return {
    ...query,
    articles,
    correct: query.article === null ? articles.length === 0 : articles.includes(query.article),
  };
}

export function chooseThreshold(snapshot, observations, chunkArticles) {
  const caches = observations.map(() => new Map());
  const candidates = Array.from({ length: 102 }, (_, tick) => {
    const threshold = tick / 100;
    const rows = observations.map(({ query, ranked }, index) => {
      const hits = ranked.filter(({ similarity }) => similarity >= threshold).slice(0, 24);
      const key = hits.map(({ id }) => id).join(',');
      const cache = caches[index];
      if (!cache.has(key)) cache.set(key, documentPackage(snapshot, query.locale, hits));
      return rowResult(query, cache.get(key));
    });
    const metrics = summarize(rows);
    const { positive, negative } = metrics.total;
    return { threshold, ...metrics, balanced: (rate(positive) + rate(negative)) / 2 };
  });
  const chosen = [...candidates].sort(
    (a, b) =>
      Number(b.accepted) - Number(a.accepted) ||
      b.balanced - a.balanced ||
      b.threshold - a.threshold,
  )[0];
  const positive = observations.filter(({ query }) => query.article);
  const scores = positive.map(({ query, ranked }) => {
    const target = ranked.filter(({ id }) => chunkArticles.get(id) === query.article);
    return target.length ? Math.max(...target.map(({ similarity }) => similarity)) : null;
  });
  const available = scores.filter((score) => score !== null);
  const weakest = available.length ? Math.min(...available) : null;
  return {
    candidates,
    chosen,
    margin: {
      missingCandidates: scores.length - available.length,
      weakestTarget: weakest,
      weakestMinusThreshold: weakest === null ? null : weakest - chosen.threshold,
    },
  };
}

export function percentile(items, fraction) {
  return [...items].sort((a, b) => a - b)[Math.ceil(items.length * fraction) - 1];
}

export async function measure(queries, search, stages) {
  const rows = [];
  for (const query of queries) {
    const start = performance.now();
    const cpu = process.cpuUsage();
    const packageArticles = await search(query);
    const elapsedMs = performance.now() - start;
    const { user, system } = process.cpuUsage(cpu);
    rows.push({
      ...rowResult(query, packageArticles),
      elapsedMs,
      nodeCpuMs: (user + system) / 1000,
      nodeRssMiB: process.memoryUsage.rss() / 2 ** 20,
    });
  }
  const byStage = Object.fromEntries(
    [1, 2, 3, 4, 5].map((stage) => [
      stage,
      tally(rows.filter((row) => row.stage === stage)).positive,
    ]),
  );
  const byLocaleAndStage = Object.fromEntries(
    ['de', 'en-US', 'en-GB'].map((locale) => [
      locale,
      Object.fromEntries(
        [1, 2, 3, 4, 5].map((stage) => [
          stage,
          tally(rows.filter((row) => row.locale === locale && row.stage === stage)).positive,
        ]),
      ),
    ]),
  );
  const negativePackagesByStage = Object.fromEntries(
    [1, 2, 3, 4, 5].map((stage) => [
      stage,
      rows.filter(
        (row) => row.article === null && row.articles.some((id) => stages.get(id) === stage),
      ).length,
    ]),
  );
  const negatives = rows.filter(({ article }) => article === null);
  return {
    ...summarize(rows),
    byStage,
    byLocaleAndStage,
    negativePackagesByStage,
    nearNegative: tally(negatives.filter(({ near }) => near)).negative,
    otherNegative: tally(negatives.filter(({ near }) => near === false)).negative,
    p95: Object.fromEntries(
      ['elapsedMs', 'nodeCpuMs', 'nodeRssMiB'].map((key) => [
        key,
        percentile(
          rows.map((row) => row[key]),
          0.95,
        ),
      ]),
    ),
    failures: rows.filter(({ correct }) => !correct),
    rows,
  };
}
