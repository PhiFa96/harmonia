import { expect } from 'vitest';
import type { ContentCatalogue as Catalogue } from '../catalogue-schema.ts';

/**
 * ADR 0090: stages 1–2 (`kern-v1`) are provisionally released, everything else stays
 * unpublished. The public projection contains exactly the released records.
 */
export function expectOnlyStagesOneTwoPublic(
  catalogue: Catalogue,
  published: Pick<Catalogue, 'lessons' | 'knowledgeCards' | 'knowledgeArticles' | 'levels'>,
) {
  for (const kind of ['lessons', 'knowledgeCards', 'knowledgeArticles'] as const) {
    const released = catalogue[kind]
      .filter((record) => record.status === 'freigegeben')
      .map((record) => record.id)
      .sort();
    expect(released.length).toBeGreaterThan(0);
    expect(published[kind].map((record) => record.id).sort()).toEqual(released);
  }
  expect(published.levels.every((level) => level.number <= 2)).toBe(true);
}

/**
 * The real catalogue with every release withdrawn. Tests of the draft boundary use it
 * so that they keep exercising an unpublished catalogue after ADR 0090.
 */
export function withoutReleases(catalogue: Catalogue): Catalogue {
  const copy = structuredClone(catalogue) as Record<string, unknown>;
  for (const value of Object.values(copy))
    if (Array.isArray(value))
      for (const record of value as { status?: string }[])
        if (record.status === 'freigegeben') record.status = 'in_pruefung';
  return copy as Catalogue;
}
