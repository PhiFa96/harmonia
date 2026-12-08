import {
  buildReleaseScope,
  releaseFeature,
  releaseManifest,
} from '../../packages/content/src/release-scope.ts';
import { COLLECTIONS } from '../../packages/content/src/catalogue-schema.ts';
import { microphoneExercise } from '../../packages/content/src/release-scope.ts';
import { createProtocol } from '../content-review/protocol.mjs';
import { catalogue } from '../../packages/content/src/authoring.ts';
import { contentMessages, paths, readJson, root } from '../content-review/repository.mjs';
import { pathToFileURL } from 'node:url';

export { gateScope, applicableProblems, scopeExclusions } from './scope-policy.mjs';

export function releaseClosure(scope, source = catalogue) {
  const protocol = createProtocol(source, contentMessages, readJson(paths.log), root);
  const ceiling = releaseManifest(scope).maximumLevel;
  const levels = new Set(
    source.levels.filter(({ number }) => number <= ceiling).map(({ id }) => id),
  );
  const units = source.units.filter(({ levelId }) => levels.has(levelId));
  const unitIds = new Set(units.map(({ id }) => id));
  const lessons = source.lessons.filter(({ unitId }) => unitIds.has(unitId));
  const closure = protocol.closure([...units, ...lessons].map(({ id }) => id));
  if (closure.problems.length > 0) throw new Error(closure.problems.join('\n'));
  return closure;
}

export function publishedScopeProblems(scope, published, source = catalogue) {
  const { references } = releaseClosure(scope, source);
  const questions = published.exerciseSets.flatMap(({ exercises }) =>
    exercises.map(({ spec }) => spec),
  );
  const problems = [];
  if (
    !releaseFeature(scope, 'microphone') &&
    questions.some(({ type }) => microphoneExercise(type))
  )
    problems.push('content.microphoneExercise');
  if (
    published.contentVersion !== source.contentVersion ||
    COLLECTIONS.some(
      (kind) =>
        published[kind].length !==
          [...references.values()].filter((row) => row.kind === kind).length ||
        published[kind].some((record) => {
          const match = references.get(record.id);
          return (
            match?.kind !== kind ||
            match.record.status !== 'freigegeben' ||
            JSON.stringify(record) !== JSON.stringify(match.record)
          );
        }),
    )
  )
    problems.push('complete published stages 1 and 2');
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(releaseManifest(buildReleaseScope(process.argv[2], true)).functions.join('\n'));
