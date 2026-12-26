import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import type { Session } from '@supabase/supabase-js';
import { UiProvider } from '@harmonia/ui/native';
import type { PuzzleView } from '@harmonia/content';
import { lessonDay } from '@harmonia/content';
import { createRng, expectedAnswer, generateExercise } from '@harmonia/exercises';
import { Share } from 'react-native';
import { i18n } from '@/i18n';
import { useAuthState } from '@/auth';
import { deviceTimeZone } from '@/state/motivation';
import { answerDailyPuzzle, clearDailyPuzzle, useDailyPuzzle } from '@/state/daily-puzzle';
import DailyPuzzleScreen from '@/app/daily-puzzle';
import type * as PuzzleModule from '@/state/daily-puzzle';
jest.mock('@/state/daily-puzzle', () => ({
  ...jest.requireActual<typeof PuzzleModule>('@/state/daily-puzzle'),
  refreshDailyPuzzle: jest.fn(() => Promise.resolve()),
  answerDailyPuzzle: jest.fn(() => Promise.resolve()),
}));
function Fixture() {
  return (
    <UiProvider scheme="light">
      <DailyPuzzleScreen />
    </UiProvider>
  );
}
beforeEach(async () => {
  await i18n.changeLanguage('de');
  useAuthState.setState({
    session: { user: { id: 'puzzle-ui' }, access_token: 'token' } as Session,
  });
  clearDailyPuzzle();
});
const today = () => lessonDay(Date.now(), deviceTimeZone() || 'UTC');
const open = (): PuzzleView => ({
  day: today(),
  resetAt: Date.now() + 86400000,
  available: true,
  difficulty: 2,
  streak: 3,
  completed: false,
  correct: null,
  question: { spec: { type: 'NOTE_NAME', params: {} }, seed: 'puzzle-ui' },
});
it.each([
  [true, '🟩 · gelöst'],
  [false, '⬜ · nicht gelöst'],
] as const)('writes the puzzle result in words (correct=%s)', async (correct, shareStatus) => {
  const day = today();
  useDailyPuzzle.setState({
    owner: 'puzzle-ui',
    view: { ...open(), completed: true, correct, question: null },
  });
  await renderRouter({ index: Fixture });
  if (correct) expect(screen.getByText('Richtig gelöst!')).toBeTruthy();
  expect(screen.getByText(`Harmonia-Rätsel ${day} ${shareStatus} · Serie: 3`)).toBeTruthy();
  expect(screen.queryByText('Ein Versuch für das heutige Rätsel')).toBeNull();
});
it('requires an account', async () => {
  useAuthState.setState({ session: null });
  await renderRouter({ index: Fixture });
  expect(screen.getByRole('button', { name: 'Zum Konto' })).toBeTruthy();
});

it('zeigt die Aufgabe erst nach dem Start', async () => {
  useDailyPuzzle.setState({ owner: 'puzzle-ui', view: open() });
  await renderRouter({ index: Fixture });
  expect(screen.getByText('Ein Versuch für das heutige Rätsel')).toBeTruthy();
  expect(screen.getByText('Schwierigkeitsstufe 2')).toBeTruthy();
  expect(screen.queryByTestId('exercise-question')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Rätsel lösen' }));
  expect(screen.getByTestId('exercise-question')).toBeTruthy();
});
it('erklärt die Antwort, bevor das Ergebnis zum Teilen erscheint', async () => {
  const view = open();
  if (!view.question) throw new Error('missing question');
  const answer = expectedAnswer(
    generateExercise(view.question.spec, createRng(view.question.seed)),
  );
  jest.mocked(answerDailyPuzzle).mockImplementationOnce(() => {
    useDailyPuzzle.setState({
      view: { ...view, streak: 4, completed: true, correct: true, question: null },
    });
    return Promise.resolve();
  });
  const share = jest
    .spyOn(Share, 'share')
    .mockResolvedValue({ action: 'sharedAction', activityType: undefined });
  useDailyPuzzle.setState({ owner: 'puzzle-ui', view });
  await renderRouter({ index: Fixture });
  await fireEvent.press(screen.getByRole('button', { name: 'Rätsel lösen' }));
  await fireEvent.press(screen.getByTestId(`answer-${answer}`));
  await fireEvent.press(screen.getByRole('button', { name: 'Prüfen' }));
  expect(answerDailyPuzzle).toHaveBeenCalledTimes(1);
  expect(answerDailyPuzzle).toHaveBeenCalledWith(view.day, expect.any(String), answer);
  const next = await screen.findByRole('button', { name: 'Ergebnis ansehen' });
  expect(screen.getByTestId('exercise-question')).toBeTruthy();
  expect(screen.queryByText('Richtig gelöst!')).toBeNull();
  await fireEvent.press(next);
  expect(screen.getByText('Richtig gelöst!')).toBeTruthy();
  expect(screen.getByText('Rätselserie: 4 Tage')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Ergebnis teilen oder kopieren' }));
  expect(share).toHaveBeenCalledWith({
    message: `Harmonia-Rätsel ${view.day} 🟩 · gelöst · Serie: 4`,
  });
  expect(await screen.findByText('Ergebnis wurde geteilt oder kopiert.')).toBeTruthy();
});
