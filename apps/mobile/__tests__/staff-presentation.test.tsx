import { fireEvent, render, screen } from '@testing-library/react-native';
import { catalogue } from '@harmonia/content/authoring';
import { resolveLesson } from '@harmonia/content';
import { parseScore, usesGrandStaffImage } from '@harmonia/notation';
import { UiProvider } from '@harmonia/ui/native';
import { ArticleExample } from '@/components/article-example';
import { LessonIntroduction } from '@/components/lesson-introduction';
import { i18n } from '@/i18n';
import type { ReactNode } from 'react';

jest.mock('@/components/use-exercise-playback', () => ({
  useExercisePlayback: () => ({
    playing: false,
    startedAt: null,
    heard: false,
    error: false,
    play: () => Promise.resolve(),
    stop: () => undefined,
  }),
}));

beforeEach(() => {
  void i18n.changeLanguage('de');
});

const wrap = (children: ReactNode) => <UiProvider scheme="light">{children}</UiProvider>;
const caption = (key: `content.${string}`) => i18n.t(key as never);
const GRAND_STAFF = 'grand-staff-example';
// Bewertbares großes Lernbild: Violin/Bass, 4/4, ein ganzer Ton und eine ganze Pause.
const SINGLE_TARGET = 'treble | 4/4 | C4/1\nbass | 4/4 | r/1';

// Getrennte Stimmen (ADR 0074) aus den Wissensartikeln, ausdrücklich nicht großes System.
const articleParts = catalogue.knowledgeArticles.flatMap((article) =>
  article.sections.flatMap((section) =>
    section.examples
      .filter((example) => example.staffPresentation === 'parts')
      .map((example) => ({ articleId: article.id, example })),
  ),
);

describe('ArticleExample', () => {
  it('covers the separate-part examples in Stufe-3, Stufe-4 and Stufe-5 articles', () => {
    // M5 N-BG3 (Katalog 46): Backbeat, Streicher, Holzbläser und Partiturordnung in Stufe 3.
    // M5 N-B4 (Katalog 47): Akkolade, Generalbass, Teiltöne, Stimmabstand, Transpositionen,
    // Jazz-Voicings und Alberti-Bass in Stufe 4.
    expect(articleParts.map(({ articleId }) => articleId).sort()).toEqual([
      'acoustics.l4.tuning.article',
      'contemporary.l5.process.article',
      'counterpoint.l5.species.article',
      'counterpoint.l5.species.article',
      'counterpoint.l5.species.article',
      'counterpoint.l5.species.article',
      'history.l4.survey.article',
      'instruments.l3.families.article',
      'instruments.l3.families.article',
      'instruments.l3.scores.article',
      'instruments.l4.orchestration.article',
      'instruments.l4.orchestration.article',
      'jazzpop.l3.harmony.article',
      'jazzpop.l4.voicings.article',
      'jazzpop.l4.voicings.article',
      'notation.l4.multivoice.article',
      'satz.l4.figured-bass.article',
      'satz.l4.figured-bass.article',
      'satz.l4.voice-leading.article',
    ]);
  });

  for (const { articleId, example } of articleParts)
    it(`${articleId}: draws ${example.captionKey} as separate parts`, async () => {
      await render(
        wrap(
          <ArticleExample
            locale="de"
            example={{ ...example, caption: caption(example.captionKey) }}
          />,
        ),
      );
      expect(screen.queryByTestId(GRAND_STAFF, { includeHiddenElements: true })).toBeNull();
      // Der allgemeine Notensatz beschreibt seine Takte einzeln statt eines Gesamtbilds.
      expect(screen.queryByRole('img', { name: caption(example.captionKey) })).toBeNull();
      expect(screen.getAllByRole('img').length).toBeGreaterThan(0);
    });

  it('follows the marker even where a single-target grand staff would be possible', async () => {
    const view = await render(
      wrap(<ArticleExample locale="de" example={{ score: SINGLE_TARGET, caption: 'Grand' }} />),
    );
    expect(screen.getByTestId(GRAND_STAFF, { includeHiddenElements: true })).toBeTruthy();
    await view.unmount();
    await render(
      wrap(
        <ArticleExample
          locale="de"
          example={{ score: SINGLE_TARGET, caption: 'Parts', staffPresentation: 'parts' }}
        />,
      ),
    );
    expect(screen.queryByTestId(GRAND_STAFF, { includeHiddenElements: true })).toBeNull();
    expect(screen.queryByRole('img', { name: 'Parts' })).toBeNull();
  });
});

describe('LessonIntroduction', () => {
  const lessons = catalogue.lessons.flatMap((entry) => {
    const lesson = resolveLesson(catalogue, entry.id);
    if (!lesson) return [];
    return lesson.introduction.flatMap((card, cardIndex) =>
      card.examples.flatMap((example, exampleIndex) =>
        example.staffPresentation === 'parts'
          ? [{ lesson, cardIndex, exampleIndex, captionKey: example.captionKey }]
          : [],
      ),
    );
  });

  it('finds separate-part introduction examples', () => {
    expect(lessons.length).toBeGreaterThanOrEqual(5);
  });

  for (const { lesson, cardIndex, exampleIndex, captionKey } of lessons)
    it(`${lesson.id} card ${String(cardIndex + 1)}: draws ${captionKey} as separate parts`, async () => {
      await render(
        wrap(
          <LessonIntroduction
            lesson={lesson}
            initialCard={cardIndex}
            onStart={() => undefined}
            onCardChange={() => undefined}
          />,
        ),
      );
      if (exampleIndex > 0)
        await fireEvent.press(screen.getByRole('button', { name: caption(captionKey) }));
      expect(screen.getByTestId('lesson-example-scroll')).toBeTruthy();
      expect(screen.queryByTestId(GRAND_STAFF, { includeHiddenElements: true })).toBeNull();
      expect(screen.queryByRole('img', { name: caption(captionKey) })).toBeNull();
      expect(screen.getAllByRole('img').length).toBeGreaterThan(0);
    });

  it('keeps the bounded grand staff for unmarked single-target introduction examples', async () => {
    const lesson = catalogue.lessons
      .map((entry) => resolveLesson(catalogue, entry.id))
      .find((entry) =>
        entry?.introduction[0]?.examples[0]?.score.match(/^treble \| 4\/4 \| \S+\/1\nbass/),
      );
    if (!lesson) throw new Error('Kein Einführungsbeispiel mit großem Lernbild');
    const example = lesson.introduction[0]?.examples[0];
    if (!example || !usesGrandStaffImage(parseScore(example.score), example.staffPresentation))
      throw new Error('Beispiel passt nicht zum großen Lernbild');
    await render(
      wrap(
        <LessonIntroduction
          lesson={lesson}
          onStart={() => undefined}
          onCardChange={() => undefined}
        />,
      ),
    );
    expect(screen.getByTestId(GRAND_STAFF, { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByRole('img', { name: caption(example.captionKey) })).toBeTruthy();
  });
});
