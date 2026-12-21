import { z } from 'zod';
import { COLLECTIONS } from './catalogue-schema.ts';
import { contentIdSchema } from './schema.ts';

export const REVIEW_AREAS = [
  'fachlich',
  'sprache-de',
  'sprache-en-us',
  'sprache-en-gb',
  'notation',
  'klang',
] as const;

export const RELEASE_SCHEMA_VERSION = 2;
const schemaVersion = z.literal(RELEASE_SCHEMA_VERSION, {
  error:
    'Schema-Version 2 erforderlich. Version 1 wird abgewiesen. Bitte Prüfmappe und Prüfbogen neu erzeugen.',
});

const round = z.enum(['erst', 'zweit']);
const reviewer = z.string().trim().min(1);
const result = z.enum(['bestanden', 'nachbessern']);
const areas = z
  .array(z.enum(REVIEW_AREAS))
  .refine((values) => new Set(values).size === values.length);
const reports = z.array(z.string().startsWith('docs/quality/m5/'));
const subject = {
  kind: z.enum(COLLECTIONS),
  id: contentIdSchema,
  contentVersion: z.number().int().positive(),
  fingerprint: z.string().regex(/^[0-9a-f]{64}$/u),
};
export const releaseEntrySchema = z.strictObject({
  ...subject,
  round,
  reviewer,
  date: z.iso.date(),
  areas: areas.refine((values) => values.length > 0),
  reports: reports.refine((values) => values.length > 0),
  result,
  remark: z.string().optional(),
});
/**
 * Product decision (ADR 0090): the listed records may be released with a passed
 * first round only. It covers first-round entries dated on or before `date`;
 * later content changes need a new decision or a regular second round.
 */
export const provisionalReleaseSchema = z.strictObject({
  decision: z.string().regex(/^docs\/decisions\/\d{4}-[a-z0-9-]+\.md$/u),
  decidedBy: reviewer,
  date: z.iso.date(),
  reports: reports.refine((values) => values.length > 0),
  ids: z
    .array(contentIdSchema)
    .min(1)
    .refine((values) => new Set(values).size === values.length, 'IDs doppelt'),
});
export const releaseLogSchema = z.strictObject({
  schemaVersion,
  entries: z.array(releaseEntrySchema),
  provisionalReleases: z.array(provisionalReleaseSchema).optional(),
});

export const reviewSheetSchema = z.strictObject({
  schemaVersion,
  round: round.nullable(),
  reviewer: z.string(),
  date: z.iso.date().nullable(),
  reports,
  rows: z
    .array(z.strictObject({ ...subject, areas, result: result.nullable(), remark: z.string() }))
    .min(1),
});

export type ProvisionalRelease = z.infer<typeof provisionalReleaseSchema>;
export type ReleaseEntry = z.infer<typeof releaseEntrySchema>;
