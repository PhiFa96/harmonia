import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export async function inspectCandidate(
  sourcePath,
  { sheetOnly = false, scope: scopeId = 'kern-v1' } = {},
) {
  const checkout = pathToFileURL(resolve(sourcePath) + '/');
  const fromSource = (file) => import(new URL(file, checkout).href);
  const [repo, review, scope, model, schema, manifest] = await Promise.all([
    fromSource('tools/content-review/repository.mjs'),
    fromSource('tools/content-review/protocol.mjs'),
    fromSource('tools/release/scope.mjs'),
    fromSource('packages/content/src/index.ts'),
    fromSource('packages/content/src/release-log-schema.ts'),
    fromSource('packages/content/src/release-scope.ts'),
  ]);
  const ceiling = manifest.releaseManifest(scopeId).maximumLevel;
  const catalogue = repo.validate(repo.readJson(repo.paths.catalogue));
  const protocol = review.createProtocol(
    catalogue,
    repo.contentMessages,
    repo.readJson(repo.paths.log),
    repo.root,
  );
  const { references, dependencies } = scope.releaseClosure(scopeId, catalogue);
  const ids = [...references.keys()].sort();
  const roots = ids.filter((id) => ['units', 'lessons'].includes(references.get(id).kind));

  if (sheetOnly) {
    const rows = await Promise.all(
      ids.map(async (id) => ({
        ...(await protocol.subject(references.get(id))),
        result: null,
        remark: '',
      })),
    );
    return schema.reviewSheetSchema.parse({
      schemaVersion: schema.RELEASE_SCHEMA_VERSION,
      round: 'zweit',
      reviewer: '',
      date: null,
      reports: [],
      rows,
    });
  }

  const evidence = await protocol.plan(roots);
  if (evidence.problems.length) throw Error(evidence.problems.join('\n'));
  if (!ids.length || evidence.entries.length !== ids.length)
    throw Error('Freigabeplan und Abhängigkeitshülle des Umfangs stimmen nicht überein');

  // Evaluate the same public projection as the writer using a separate in-memory catalogue.
  const projected = review.withStatus(catalogue, new Set(ids), 'freigegeben');
  const published = model.publicCatalogue(projected);
  const problems = scope.publishedScopeProblems(scopeId, published, projected);
  const articles = model.knowledgeArticles(projected, 'published').map(({ article, stage }) => ({
    id: article.id,
    stage,
  }));
  if (
    published.levels.some(({ number }) => number > ceiling) ||
    articles.length !== published.knowledgeArticles.length ||
    articles.some(({ stage }) => stage > ceiling)
  )
    problems.push(`Katalog oder Wissensartikel außerhalb der Stufen 1–${ceiling}`);
  if (problems.length) throw Error(problems.join('\n'));

  const missing = evidence.entries.filter(({ ready }) => !ready);
  return {
    simulation: true,
    scope: scopeId,
    contentVersion: catalogue.contentVersion,
    roots,
    evidence: { complete: missing.length === 0, missing },
    closure: ids.map((id) => ({
      id,
      kind: references.get(id).kind,
      dependencies: [...dependencies.get(id)].sort(),
    })),
    counts: Object.fromEntries(
      Object.entries(published)
        .filter(([, records]) => Array.isArray(records))
        .map(([kind, records]) => [kind, records.length]),
    ),
    publicKnowledgeArticles: articles,
    projectedCatalogue: published,
  };
}
