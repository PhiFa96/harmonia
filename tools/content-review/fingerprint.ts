import type {
  ContentCatalogue,
  ContentKind,
  ContentRecord,
} from '../../packages/content/src/catalogue-schema.ts';
import {
  nestedContentKeys,
  nestedTextKeys,
  recordTextKeys,
} from '../../packages/content/src/catalogue.ts';
import { APP_LOCALES, createContentI18n } from '../../packages/i18n/src/index.ts';
import type { AppLocale } from '../../packages/i18n/src/index.ts';
import type { MessageTree } from '../../packages/i18n/src/messages/types.ts';
import {
  choiceLabel,
  contextSourceText,
  createRng,
  evaluateExercise,
  exerciseFeedback,
  exerciseHints,
  exercisePrompt,
  expectedAnswer,
  feedbackMedia,
  generateExercise,
  hintText,
  lessonReviewItem,
  listeningTimeline,
} from '../../packages/exercises/src/index.ts';
import type { ExerciseItem, ExerciseSpec } from '../../packages/exercises/src/index.ts';
import type { ScoreTimeline } from '../../packages/notation/src/index.ts';
import { scoreTimeline, validateScore } from '../../packages/notation/src/index.ts';
import { canonical, fingerprint } from '../tutor-benchmark/hash.ts';

export type ContentMessages = Readonly<Record<AppLocale, MessageTree>>;
export const SAMPLE_SEEDS = Array.from({ length: 64 }, (_, index) => index + 1);
export const DEFAULT_BPM = 90;

/** Übungsobjekte enthalten optionale Properties mit dem JS-Wert undefined. */
export function jsonValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(jsonValue);
  if (value !== null && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, entry]) => entry !== undefined)
        .map(([key, entry]) => [key, jsonValue(entry)]),
    );
  return value;
}

export function reviewText(messages: ContentMessages, createInstance = createContentI18n) {
  const instances = Object.fromEntries(
    APP_LOCALES.map((locale) => [locale, createInstance(locale, messages)]),
  ) as Record<AppLocale, ReturnType<typeof createInstance>>;
  function trace(locale: AppLocale, root: string) {
    const instance = instances[locale];
    const seen = new Set<string>();
    const sources: Record<string, string> = {};
    function visit(key: string) {
      // Translation has both qualified and unqualified callers.
      const id = key.replace(/^translation:/, '');
      if (seen.has(id)) return;
      seen.add(id);
      const separator = id.indexOf(':');
      const ns = separator < 0 ? 'translation' : id.slice(0, separator);
      const path = id.slice(separator + 1);
      const source = instance.languages
        .map((language) => instance.getResource(language, ns, path) as unknown)
        .find((value): value is string => typeof value === 'string');
      if (source !== undefined) {
        sources[id] = source;
        for (const child of nestedTextKeys(source)) visit(child);
      }
    }
    visit(root);
    const resolved = instance.t(root as 'placeholder');
    return { resolved, sources };
  }
  return {
    trace,
    columns: (key: string) => APP_LOCALES.map((locale) => trace(locale, key).resolved),
    contentDependencies: (key: string) =>
      [
        ...new Set(
          APP_LOCALES.flatMap((locale) =>
            Object.values(trace(locale, key).sources).flatMap(nestedContentKeys),
          ),
        ),
      ].sort(),
  };
}

export function authoredSpecs(catalogue: ContentCatalogue, record: ContentRecord) {
  const sets =
    'exerciseSetIds' in record
      ? record.exerciseSetIds.map((id) => {
          const set = catalogue.exerciseSets.find((entry) => entry.id === id);
          if (!set) throw new Error(`${record.id}: Übungssatz ${id} fehlt`);
          return set;
        })
      : 'exercises' in record
        ? [record]
        : [];
  return sets.flatMap((set) =>
    set.exercises.map(({ spec, count }, index) => ({ setId: set.id, index, spec, count })),
  );
}

type Sound = { role: string; bpm: number } & (ScoreTimeline | { incomplete: true });

export function exerciseSound(item: ExerciseItem): Sound[] {
  const bpm = 'bpm' in item ? item.bpm : DEFAULT_BPM;
  if (item.type === 'LISTENING_CHOICE') return [{ role: 'Frage', bpm, ...listeningTimeline(item) }];
  const score =
    'score' in item
      ? item.score
      : item.type === 'CONTEXT_CHOICE' && item.source.kind === 'score'
        ? item.source.score
        : undefined;
  const audio = feedbackMedia(item).audio;
  return (
    [
      ['Frage', score],
      ['Erklärung', audio === score ? undefined : audio],
    ] as const
  ).flatMap<Sound>(([role, source]) =>
    !source
      ? []
      : validateScore(source).length
        ? [{ role, bpm, incomplete: true } as const]
        : [{ role, bpm, ...scoreTimeline(source, { bpm }) }],
  );
}

export function exerciseEvidence(item: ExerciseItem) {
  const answer = expectedAnswer(item);
  const hints = ([1, 2, 3] as const).map((level) => exerciseHints(item, level));
  const result = evaluateExercise(item, answer);
  return {
    item,
    options: item.choices,
    answer,
    grading: [...new Set([answer, ...item.choices, ''])].map((choice) =>
      evaluateExercise(item, choice),
    ),
    hints,
    text: APP_LOCALES.map((locale) => ({
      prompt: exercisePrompt(item, locale),
      context: item.type === 'CONTEXT_CHOICE' ? contextSourceText(item, locale) : '',
      options: item.choices.map((option) => choiceLabel(item, option, locale)),
      solution: choiceLabel(item, answer, locale),
      hints: hints.map((hint) => hintText(item, hint, locale)),
      explanation: exerciseFeedback(item, result, locale),
    })),
    sound: exerciseSound(item),
  };
}
export function sampleExercise(spec: ExerciseSpec, seed: number, generate = generateExercise) {
  const initial = exerciseEvidence(generate(spec, createRng(seed)));
  let retry;
  try {
    retry = exerciseEvidence(
      lessonReviewItem({ id: 'm5.fingerprint', contentVersion: 1, exercises: [spec] }, seed, 0),
    );
  } catch (error) {
    if (
      !(error instanceof RangeError) ||
      error.message !== 'Die Parameter müssen mindestens zwei Aufgabenvarianten erlauben'
    )
      throw error;
    retry = { unavailable: error.message };
  }
  return { seed, initial, retry };
}

export function createFingerprints(
  catalogue: ContentCatalogue,
  translations: ReturnType<typeof reviewText>,
  generate = generateExercise,
) {
  const signatures = new Map<string, Promise<string>>();
  const records = new WeakMap<ContentRecord, Promise<string>>();
  function behavior(spec: ExerciseSpec) {
    const key = canonical(jsonValue(spec));
    let signature = signatures.get(key);
    if (!signature) {
      signature = fingerprint(
        jsonValue({
          version: 1,
          samples: SAMPLE_SEEDS.map((seed) => sampleExercise(spec, seed, generate)),
        }),
      );
      signatures.set(key, signature);
    }
    return signature;
  }
  return (kind: ContentKind, record: ContentRecord) => {
    let pending = records.get(record);
    if (!pending) {
      pending = (async () => {
        const data = Object.fromEntries(
          Object.entries(record).filter(([field]) => field !== 'status'),
        );
        const texts = recordTextKeys(record).map((key) => ({
          key,
          locales: APP_LOCALES.map((locale) => [locale, translations.trace(locale, key)]),
        }));
        const exercises = [];
        for (const entry of authoredSpecs(catalogue, record))
          exercises.push({ ...entry, behavior: await behavior(entry.spec) });
        return fingerprint(jsonValue({ version: 1, kind, data, texts, exercises }));
      })();
      records.set(record, pending);
    }
    return pending;
  };
}
