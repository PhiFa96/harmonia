import { parseCatalogue } from '../../packages/content/src/catalogue.ts';
import type { ContentMessages } from './fingerprint.ts';

const record = (id: string) => ({
  id: `m5-test.${id}`,
  contentVersion: 1,
  status: 'entwurf',
  titleKey: `content.m5Test.${id}`,
});
const sheet = {
  schemaVersion: 1,
  contentVersion: 1,
  areas: [record('area')],
  levels: [{ ...record('level'), areaId: 'm5-test.area', number: 1 }],
  units: [{ ...record('unit'), levelId: 'm5-test.level' }],
  skills: [{ ...record('skill'), areaId: 'm5-test.area', prerequisites: [] }],
  exerciseSets: [
    {
      ...record('set'),
      skillIds: ['m5-test.skill'],
      exercises: [
        { spec: { type: 'NOTE_NAME', params: { range: { minMidi: 60, maxMidi: 67 } } }, count: 2 },
      ],
    },
  ],
  knowledgeCards: [
    {
      ...record('card'),
      bodyKey: 'content.m5Test.body',
      skillIds: ['m5-test.skill'],
      examples: [
        {
          score: 'treble 4/4 | C4/4 D4/4 E4/4 F4/4',
          captionKey: 'content.m5Test.caption',
          pulse: { bpm: 90 },
        },
      ],
    },
    {
      ...record('source'),
      bodyKey: 'content.m5Test.sourceBody',
      skillIds: [],
      examples: [
        {
          score: 'treble 4/4 | C4/4 D4/4 E4/4 F4/4',
          captionKey: 'content.m5Test.caption',
          pulse: { bpm: 90 },
        },
      ],
    },
  ],
  knowledgeArticles: [
    {
      ...record('article'),
      skillIds: ['m5-test.skill'],
      sections: [
        {
          headingKey: 'content.m5Test.heading',
          bodyKey: 'content.m5Test.articleBody',
          examples: [],
        },
      ],
    },
  ],
  lessons: [
    {
      ...record('lesson'),
      unitId: 'm5-test.unit',
      skillIds: ['m5-test.skill'],
      introductionCardIds: ['m5-test.card'],
      exerciseSetIds: ['m5-test.set'],
    },
  ],
};

const texts = {
  area: 'Area',
  level: 'Level',
  unit: 'Unit <script>tag</script>',
  skill: 'Skill',
  set: 'Exercise set',
  card: 'Card',
  source: 'Source',
  body: 'See $t(content.m5Test.sourceBody)',
  sourceBody: 'Read the $t(glossary:measure_one).',
  caption: 'An example',
  article: 'Article',
  heading: 'Heading',
  articleBody: 'Full article content',
  lesson: 'Lesson',
};
export const fixtureMessages: ContentMessages = {
  de: { m5Test: { ...texts } },
  'en-US': { m5Test: { ...texts } },
  'en-GB': { m5Test: { ...texts, caption: 'An illustrative example' } },
};
export const fixtureCatalogue = parseCatalogue(sheet);
