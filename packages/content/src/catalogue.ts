import { COLLECTIONS, catalogueSchema } from './catalogue-schema.ts';
import type { ContentCatalogue, ContentKind, ContentRecord } from './catalogue-schema.ts';
import { lessonSchema } from './schema.ts';
import type { LessonContent } from './schema.ts';

export interface TextTree {
  readonly [key: string]: string | TextTree;
}
export interface ContentChecks {
  readonly messages: Readonly<Record<'de' | 'en-US' | 'en-GB', TextTree>>;
  /** Notationsparser + Engine-Prüfung, vom Werkzeug injiziert (keine Plattform-Abhängigkeit). */
  readonly validateScore: (
    source: string,
    keyboard?: { readonly first: number; readonly last: number },
    pulse?: { readonly bpm: number },
    staffPresentation?: 'parts',
  ) => void;
}
export class ContentValidationError extends Error {
  readonly problems: readonly string[];
  constructor(problems: readonly string[]) {
    super(`Inhalte ungültig:\n${problems.map((problem) => `  - ${problem}`).join('\n')}`);
    this.name = 'ContentValidationError';
    this.problems = problems;
  }
}

export function textAt(tree: TextTree, key: string): string | undefined {
  let value: string | TextTree | undefined = tree;
  for (const part of key.split('.'))
    value = typeof value === 'object' && Object.hasOwn(value, part) ? value[part] : undefined;
  return typeof value === 'string' ? value : undefined;
}

export function recordTextKeys(record: ContentRecord): string[] {
  const keys = [record.titleKey];
  if ('bodyKey' in record)
    keys.push(record.bodyKey, ...record.examples.map((example) => example.captionKey));
  if ('sections' in record)
    for (const section of record.sections)
      keys.push(
        section.headingKey,
        section.bodyKey,
        ...section.examples.map((example) => example.captionKey),
      );
  return [...new Set(keys)].sort();
}

export function textKeys(catalogue: ContentCatalogue): string[] {
  return [
    ...new Set(COLLECTIONS.flatMap((kind) => catalogue[kind].flatMap(recordTextKeys))),
  ].sort();
}

export function nestedTextKeys(text: string): string[] {
  return [...text.matchAll(/\$t\(\s*([^,),]+)/g)].flatMap((match) => {
    const key = match[1]?.trim();
    return key ? [key] : [];
  });
}

export function nestedContentKeys(text: string): string[] {
  return nestedTextKeys(text)
    .map((key) => key.replace(/^translation:/, ''))
    .filter((key) => key.startsWith('content.'));
}

export interface ContentReference {
  readonly id: string;
  readonly kind: ContentKind;
}

export function recordReferences(record: ContentRecord): ContentReference[] {
  const references: ContentReference[] = [];
  if ('areaId' in record) references.push({ id: record.areaId, kind: 'areas' });
  if ('levelId' in record) references.push({ id: record.levelId, kind: 'levels' });
  if ('prerequisites' in record)
    references.push(...record.prerequisites.map((id) => ({ id, kind: 'skills' as const })));
  if ('skillIds' in record)
    references.push(...record.skillIds.map((id) => ({ id, kind: 'skills' as const })));
  if ('unitId' in record) {
    references.push({ id: record.unitId, kind: 'units' });
    references.push(
      ...record.introductionCardIds.map((id) => ({ id, kind: 'knowledgeCards' as const })),
    );
    references.push(...record.exerciseSetIds.map((id) => ({ id, kind: 'exerciseSets' as const })));
  }
  return references;
}

/** Wissensartikel für die direkt geübten Fähigkeiten, sobald alle Voraussetzungen auf der Stufe liegen. */
export function catalogueLessonArticles(catalogue: ContentCatalogue) {
  const levels = new Map(catalogue.levels.map((level) => [level.id, level.number]));
  const stages = new Map(catalogue.units.map((unit) => [unit.id, levels.get(unit.levelId)]));
  const introduced = new Map<string, number>();
  for (const lesson of catalogue.lessons) {
    const stage = stages.get(lesson.unitId) ?? Infinity;
    for (const id of lesson.skillIds)
      introduced.set(id, Math.min(introduced.get(id) ?? Infinity, stage));
  }
  return (lesson: ContentCatalogue['lessons'][number]) => {
    const stage = stages.get(lesson.unitId);
    if (stage === undefined) return [];
    return catalogue.knowledgeArticles.filter(
      (article) =>
        article.skillIds.some((id) => lesson.skillIds.includes(id)) &&
        article.skillIds.every((id) => (introduced.get(id) ?? Infinity) <= stage),
    );
  };
}

export function parseCatalogue(input: unknown, checks?: ContentChecks): ContentCatalogue {
  const parsed = catalogueSchema.safeParse(input);
  if (!parsed.success)
    throw new ContentValidationError(
      parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`),
    );
  const catalogue = parsed.data;
  const problems: string[] = [];
  const all = new Map<string, ContentRecord>();
  for (const collection of COLLECTIONS)
    for (const record of catalogue[collection]) {
      if (all.has(record.id)) problems.push(`${record.id}: ID mehrfach vergeben`);
      all.set(record.id, record);
      if (record.contentVersion > catalogue.contentVersion)
        problems.push(`${record.id}: Version größer als Katalogversion`);
    }
  function reference(owner: ContentRecord, id: string, collection: (typeof COLLECTIONS)[number]) {
    const target = catalogue[collection].find((value) => value.id === id);
    if (!target) problems.push(`${owner.id}: unbekannte Referenz ${id} in ${collection}`);
    else if (owner.status === 'freigegeben' && target.status !== 'freigegeben')
      problems.push(`${owner.id}: freigegebener Inhalt verweist auf ${target.status} ${id}`);
  }
  for (const kind of COLLECTIONS)
    for (const record of catalogue[kind])
      for (const edge of recordReferences(record)) reference(record, edge.id, edge.kind);
  const levelNumbers = new Set<string>();
  for (const level of catalogue.levels) {
    const key = `${level.areaId}:${String(level.number)}`;
    if (levelNumbers.has(key)) problems.push(`${level.id}: Stufennummer im Bereich doppelt`);
    levelNumbers.add(key);
  }
  const articlesFor = catalogueLessonArticles(catalogue);
  for (const lesson of catalogue.lessons) {
    if (lesson.status === 'freigegeben')
      for (const article of articlesFor(lesson)) reference(lesson, article.id, 'knowledgeArticles');
    const total = catalogue.exerciseSets
      .filter((set) => lesson.exerciseSetIds.includes(set.id))
      .reduce(
        (sum, set) => sum + set.exercises.reduce((count, entry) => count + entry.count, 0),
        0,
      );
    if (total > 200) problems.push(`${lesson.id}: mehr als 200 Aufgaben`);
    if (
      lesson.minimumChoirCorrect &&
      !catalogue.exerciseSets.some(
        (set) =>
          lesson.exerciseSetIds.includes(set.id) &&
          set.exercises.some((entry) => entry.spec.type === 'CHOIR_PART'),
      )
    )
      problems.push(`${lesson.id}: Chor-Abschlussregel ohne Chor-Aufgabe`);
    const trained = new Set(lesson.skillIds);
    for (const set of catalogue.exerciseSets.filter((value) =>
      lesson.exerciseSetIds.includes(value.id),
    ))
      for (const id of set.skillIds) {
        if (!trained.has(id)) problems.push(`${lesson.id}: Fähigkeit ${id} des Übungssatzes fehlt`);
      }
  }

  // Iterativer DFS: auch große Fähigkeitsgraphen ohne Rekursionslimit prüfen.
  const skills = new Map(catalogue.skills.map((skill) => [skill.id, skill]));
  const done = new Set<string>();
  const active = new Set<string>();
  for (const root of skills.keys()) {
    const stack: { id: string; exit: boolean }[] = [{ id: root, exit: false }];
    while (stack.length > 0) {
      const frame = stack.pop();
      if (!frame) break;
      if (frame.exit) {
        active.delete(frame.id);
        done.add(frame.id);
        continue;
      }
      if (active.has(frame.id)) {
        problems.push(`${frame.id}: Zyklus im Fähigkeitsgraph`);
        continue;
      }
      if (done.has(frame.id)) continue;
      active.add(frame.id);
      stack.push({ id: frame.id, exit: true });
      for (const id of skills.get(frame.id)?.prerequisites ?? []) stack.push({ id, exit: false });
    }
  }
  if (checks) {
    const knownKeys = new Set(textKeys(catalogue));
    const approvedKeys = new Set(textKeys(releasedOnly(catalogue)));
    for (const key of textKeys(catalogue))
      for (const locale of ['de', 'en-US', 'en-GB'] as const) {
        const text = textAt(checks.messages[locale], key);
        if (!text?.trim()) problems.push(`${key}: Text fehlt oder ist leer (${locale})`);
      }
    for (const key of textKeys(catalogue)) {
      const placeholders = (text: string) =>
        [...text.matchAll(/\{\{\s*([^,}\s]+)/g)]
          .map((match) => match[1])
          .sort()
          .join(',');
      const de = textAt(checks.messages.de, key) ?? '';
      for (const locale of ['en-US', 'en-GB'] as const)
        if (placeholders(de) !== placeholders(textAt(checks.messages[locale], key) ?? ''))
          problems.push(`${key}: Platzhalter unterscheiden sich (${locale})`);
    }
    for (const locale of ['de', 'en-US', 'en-GB'] as const) {
      const nested = new Map<string, string[]>();
      for (const key of knownKeys) {
        const targets = nestedContentKeys(textAt(checks.messages[locale], key) ?? '');
        nested.set(key, targets);
        for (const target of targets) {
          if (!knownKeys.has(target))
            problems.push(`${key}: unbekannte Inhalts-Textreferenz ${target} (${locale})`);
          else if (approvedKeys.has(key) && !approvedKeys.has(target))
            problems.push(
              `${key}: freigegebener Text verweist auf ungeprüften Inhalt ${target} (${locale})`,
            );
        }
      }
      const visited = new Set<string>();
      const visiting = new Set<string>();
      for (const root of knownKeys) {
        const stack = [{ id: root, exit: false }];
        while (stack.length > 0) {
          const frame = stack.pop();
          if (!frame) break;
          if (frame.exit) {
            visiting.delete(frame.id);
            visited.add(frame.id);
            continue;
          }
          if (visiting.has(frame.id)) {
            problems.push(`${frame.id}: Zyklus in Inhalts-Textreferenzen (${locale})`);
            continue;
          }
          if (visited.has(frame.id)) continue;
          visiting.add(frame.id);
          stack.push({ id: frame.id, exit: true });
          for (const id of nested.get(frame.id) ?? []) stack.push({ id, exit: false });
        }
      }
    }
    const examples = [
      ...catalogue.knowledgeCards.flatMap((card) => card.examples),
      ...catalogue.knowledgeArticles.flatMap((article) =>
        article.sections.flatMap((section) => section.examples),
      ),
    ];
    for (const example of examples)
      try {
        checks.validateScore(
          example.score,
          example.keyboard,
          example.pulse,
          example.staffPresentation,
        );
      } catch {
        problems.push(`${example.captionKey}: ungültiges Notenbeispiel ${example.score}`);
      }
  }
  if (problems.length > 0) throw new ContentValidationError(problems);
  return catalogue;
}

export function publicCatalogue(catalogue: ContentCatalogue): ContentCatalogue {
  // Freigabeabhängigkeiten müssen geschlossen sein, bevor irgendetwas öffentlich wird.
  parseCatalogue(catalogue);
  return releasedOnly(catalogue);
}

function releasedOnly(catalogue: ContentCatalogue): ContentCatalogue {
  return {
    ...catalogue,
    areas: catalogue.areas.filter((value) => value.status === 'freigegeben'),
    levels: catalogue.levels.filter((value) => value.status === 'freigegeben'),
    units: catalogue.units.filter((value) => value.status === 'freigegeben'),
    skills: catalogue.skills.filter((value) => value.status === 'freigegeben'),
    exerciseSets: catalogue.exerciseSets.filter((value) => value.status === 'freigegeben'),
    knowledgeCards: catalogue.knowledgeCards.filter((value) => value.status === 'freigegeben'),
    knowledgeArticles: catalogue.knowledgeArticles.filter(
      (value) => value.status === 'freigegeben',
    ),
    lessons: catalogue.lessons.filter((value) => value.status === 'freigegeben'),
  };
}

/** Per-task provenance stays aligned with the authored set expansion. */
export function lessonExerciseSources(catalogue: ContentCatalogue, id: string) {
  const lesson = catalogue.lessons.find((value) => value.id === id);
  if (!lesson) return undefined;
  return lesson.exerciseSetIds.flatMap((setId) => {
    const set = catalogue.exerciseSets.find((value) => value.id === setId);
    if (!set) throw new ContentValidationError([`${id}: Übungssatz ${setId} fehlt`]);
    return set.exercises.flatMap((entry) =>
      Array.from({ length: entry.count }, () => ({
        spec: entry.spec,
        skillIds: set.skillIds,
        contentVersion: set.contentVersion,
      })),
    );
  });
}
export function resolveLesson(catalogue: ContentCatalogue, id: string): LessonContent | undefined {
  const lesson = catalogue.lessons.find((value) => value.id === id);
  if (!lesson) return undefined;
  const introduction = lesson.introductionCardIds.map((cardId) => {
    const card = catalogue.knowledgeCards.find((value) => value.id === cardId);
    if (!card) throw new ContentValidationError([`${id}: Einführung ${cardId} fehlt`]);
    return { titleKey: card.titleKey, bodyKey: card.bodyKey, examples: card.examples };
  });
  const exercises = lessonExerciseSources(catalogue, id)?.map((entry) => entry.spec) ?? [];
  return lessonSchema.parse({
    id: lesson.id,
    contentVersion: lesson.contentVersion,
    status: lesson.status,
    titleKey: lesson.titleKey,
    introduction,
    exercises,
    ...(lesson.minimumChoirCorrect ? { minimumChoirCorrect: lesson.minimumChoirCorrect } : {}),
    ...(lesson.distinctTasks ? { distinctTasks: true } : {}),
  });
}

export function publicMessages(catalogue: ContentCatalogue, source: TextTree): TextTree {
  const result: Record<string, string | TextTree> = {};
  for (const key of textKeys(catalogue)) {
    const text = textAt(source, key);
    if (!text?.trim()) throw new ContentValidationError([`${key}: öffentlicher Text fehlt`]);
    let cursor = result;
    const parts = key.split('.');
    for (const part of parts.slice(0, -1)) {
      const next = cursor[part];
      if (typeof next === 'string')
        throw new ContentValidationError([`${key}: Textpfad kollidiert`]);
      cursor[part] ??= {};
      cursor = cursor[part] as Record<string, string | TextTree>;
    }
    const last = parts.at(-1);
    if (last) cursor[last] = text;
  }
  return result;
}
