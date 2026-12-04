import { canonical } from '../tutor-benchmark/hash.ts';
import { createFingerprints, jsonValue, reviewText, sampleExercise } from './fingerprint.ts';
import { fixtureCatalogue, fixtureMessages } from './fixture.ts';

const set = fixtureCatalogue.exerciseSets[0];
const spec = set?.exercises[0]?.spec;
if (!set || !spec) throw new Error('Fixture-Übungssatz fehlt');
const data = jsonValue({
  canonical: { '🗝': -0, z: '♯\n', nested: { b: undefined, a: ['ß', 0.125] } },
  traces: reviewText(fixtureMessages).trace('en-GB', 'content.m5Test.body'),
  sample: sampleExercise(spec, 42),
  fingerprints: await Promise.all([
    createFingerprints(fixtureCatalogue, reviewText(fixtureMessages))('exerciseSets', set),
    ...fixtureCatalogue.knowledgeCards.map((card) =>
      createFingerprints(fixtureCatalogue, reviewText(fixtureMessages))('knowledgeCards', card),
    ),
  ]),
});
console.log(canonical(data));
