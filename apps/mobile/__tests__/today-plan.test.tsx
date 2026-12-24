import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { catalogue } from '@harmonia/content/authoring';
import {
  applyReviewEvent,
  emptyReviewState,
  learningPath,
  lessonEvent,
  lessonPlan,
} from '@harmonia/content';
import {
  answerLesson,
  createLessonSession,
  expectedAnswer,
  nextLessonExercise,
} from '@harmonia/exercises';
import { useAuthState } from '@/auth';
import { i18n } from '@/i18n';
import * as learning from '@/state/learning';
import type * as LearningModule from '@/state/learning';

jest.mock('@/state/learning', () => {
  const actual = jest.requireActual<typeof LearningModule>('@/state/learning');
  return {
    ...actual,
    initializeLearning: () => Promise.resolve(),
    syncLearning: () => Promise.resolve(),
  };
});
const ID = 'notation.l1.staff.anchor';
const plan = lessonPlan(catalogue, ID);
if (!plan) throw new Error('Fixture');
let session = createLessonSession(plan, 'today');
for (const item of session.initial.items)
  session = nextLessonExercise(answerLesson(session, expectedAnswer(item)));
const lesson = catalogue.lessons.find((value) => value.id === ID);
const path = learningPath(catalogue, [
  {
    lessonId: ID,
    contentVersion: lesson?.contentVersion ?? 0,
    passed: true,
    eligibleCorrect: 8,
    total: 8,
  },
]);
/** Zustand nach einer bestandenen Lektion, die `hours` Stunden zurückliegt. */
function learned(hours: number) {
  const at = Date.now() - hours * 3_600_000;
  const event = lessonEvent('today', session, at - 1000, at, 'Europe/Berlin');
  learning.useLearningState.setState({
    path,
    rows: [{ event, sequence: 1, position: 1, pending: false }],
    reviews: {
      ...applyReviewEvent(catalogue, emptyReviewState(), event),
      throughSequence: 1,
      throughPosition: 1,
    },
  });
}
beforeEach(async () => {
  await i18n.changeLanguage('de');
  useAuthState.setState({ session: null, ready: true });
  learning.useLearningState.setState({
    scope: 'guest',
    phase: 'ready',
    memory: true,
    drafts: {},
    rows: [],
    reviews: null,
    ratings: null,
    path: learningPath(catalogue, []),
  });
});
it('zeigt am Anfang einen Schritt und öffnet damit die erste Lektion', async () => {
  const app = await renderRouter('./src/app', { initialUrl: '/' });
  expect(screen.getByText('Heute lernen')).toBeTruthy();
  expect(screen.getByText('Hier beginnt dein Lernweg.')).toBeTruthy();
  expect(screen.queryByText('Schritt 1')).toBeNull();
  await fireEvent.press(screen.getByTestId('today-lesson'));
  expect(app.getPathname()).toBe('/lesson');
}, 60_000);
it('schlägt frisch Gelerntes am selben Tag nicht als Auffrischung vor, später schon', async () => {
  const clock = jest.spyOn(Date, 'now').mockReturnValue(new Date(2026, 11, 24, 15).getTime());
  try {
    learned(1);
    await renderRouter('./src/app', { initialUrl: '/' });
    expect(screen.queryByTestId('today-review')).toBeNull();
    expect(screen.getByText('Das baut direkt auf deiner letzten Lektion auf.')).toBeTruthy();
    await act(() => {
      learned(30);
    });
    expect(screen.getByTestId('today-review')).toBeTruthy();
    expect(screen.getByText('Schritt 1')).toBeTruthy();
  } finally {
    clock.mockRestore();
  }
});
