import type {
  ContentCatalogue,
  ContentKind,
  ContentRecord,
} from '../../packages/content/src/catalogue-schema.ts';
import { REVIEW_AREAS } from '../../packages/content/src/release-log-schema.ts';
import { feedbackMedia } from '../../packages/exercises/src/index.ts';
import type { ExerciseItem, ExerciseSpec } from '../../packages/exercises/src/index.ts';
import { questionMedium } from '../../apps/mobile/src/exercises/exercise-media.ts';
import { authoredSpecs, SAMPLE_SEEDS, seedItems } from './exercise-specs.ts';
import { taskCues } from './sound-cues.ts';
import { canonical } from '../tutor-benchmark/hash.ts';

type Area = (typeof REVIEW_AREAS)[number];
const always = REVIEW_AREAS.filter((area) => area !== 'notation' && area !== 'klang');
const specificationAreas = new WeakMap<ContentCatalogue, Map<string, readonly Area[]>>();

export function itemAreas(item: ExerciseItem): readonly Area[] {
  const question = questionMedium(item);
  const notation =
    question === 'score' ||
    question === 'symbol' ||
    (item.type === 'CONTEXT_CHOICE' && item.source.kind === 'score') ||
    (item.type === 'LISTENING_CHOICE' &&
      !!(item.promptScore ?? (item.candidates ?? item.clips).length)) ||
    Boolean(feedbackMedia(item).score) ||
    questionMedium(item, true) === 'score' ||
    [
      'NOTE_PLACE',
      'INTERVAL_BUILD',
      'KEY_FIND',
      'SCALE_BUILD',
      'KEYSIG_BUILD',
      'CHORD_BUILD',
      'MELODY_DICTATION',
      'VOICE_LEADING',
      'CHOIR_PART',
    ].includes(item.type);
  const sound =
    taskCues(item).length > 0 || item.type === 'VOICE_LEADING' || item.type === 'CHOIR_PART';
  return [...(notation ? ['notation' as const] : []), ...(sound ? ['klang' as const] : [])];
}

function exerciseAreas(catalogue: ContentCatalogue, spec: ExerciseSpec) {
  let cache = specificationAreas.get(catalogue);
  if (!cache) {
    cache = new Map<string, readonly Area[]>();
    specificationAreas.set(catalogue, cache);
  }
  const key = canonical(spec);
  let result = cache.get(key);
  if (!result) {
    const areas = new Set<Area>();
    for (const seed of SAMPLE_SEEDS) {
      const { initial, retry } = seedItems(spec, seed);
      for (const area of itemAreas(initial)) areas.add(area);
      if (!('unavailable' in retry)) for (const area of itemAreas(retry)) areas.add(area);
      if (areas.size === 2) break;
    }
    result = [...areas];
    cache.set(key, result);
  }
  return result;
}

export function applicableAreas(
  kind: ContentKind,
  record: ContentRecord,
  catalogue: ContentCatalogue,
): Area[] {
  const areas = new Set<Area>(always);
  const examples =
    'examples' in record
      ? record.examples
      : 'sections' in record
        ? record.sections.flatMap((section) => section.examples)
        : [];
  if (examples.length) areas.add('klang');
  if (examples.some((example) => !example.pulse || example.keyboard)) areas.add('notation');
  if (kind === 'exerciseSets' || kind === 'lessons')
    for (const { spec } of authoredSpecs(catalogue, record))
      for (const area of exerciseAreas(catalogue, spec)) areas.add(area);
  return REVIEW_AREAS.filter((area) => areas.has(area));
}
