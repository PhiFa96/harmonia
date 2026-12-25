import { act as settleAct } from 'expo-router/testing-library';
import { catalogue, firstLesson } from '@harmonia/content/authoring';
import { learningPath, lessonPlan } from '@harmonia/content';
import type { LessonSession } from '@harmonia/exercises';
import {
  activeLessonSession,
  answerLesson,
  createLessonSession,
  currentItem,
  exerciseFeedback,
  expectedAnswer,
  nextLessonExercise,
  skipLessonAural,
  startLessonReview,
  revealLessonHint,
} from '@harmonia/exercises';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { AppState } from 'react-native';
import { i18n } from '@/i18n';
import { router as navigation } from 'expo-router';
import { useTutor } from '@/tutor/state';
import { useLearningState } from '@/state/learning';
import { useSettings } from '@/state/settings';
import type { LessonAttempt, SavedLessonSummary } from '@/storage/lesson-repository';

jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageCode: 'de', regionCode: 'DE' }],
}));
const mockSave = jest.fn<Promise<void>, [LessonAttempt]>();
const mockLatest = jest.fn<Promise<SavedLessonSummary | null>, []>();
jest.mock('@/storage/lessons', () => ({
  getLessonRepository: () => Promise.resolve({ save: mockSave, latest: mockLatest }),
}));
const mockPlay = jest.fn<unknown, unknown[]>();
const mockStop = jest.fn();
jest.mock('@/audio', () => ({
  usePianoStatus: () => 'ready',
  getAudioEngine: () => ({
    context: { currentTime: 0 },
    resume: () => Promise.resolve(),
    playPitch: (...args: unknown[]) => {
      mockPlay(...args);
      return { startTime: 0, endTime: 0.8, stop: mockStop };
    },
    playInterval: (...args: unknown[]) => {
      mockPlay(...args);
      return { startTime: 0, endTime: 1.6, stop: mockStop };
    },
  }),
}));
// Die App spielt den Plan der Lektion, nicht den bloßen Übungssatz (ADR 0091).
const plannedLesson = lessonPlan(catalogue, firstLesson.id) ?? firstLesson;
const SEED = 20120;
let clock: jest.SpyInstance;
beforeEach(() => {
  jest.spyOn(AppState, 'addEventListener').mockImplementation(() => ({ remove: jest.fn() }));
  clock = jest.spyOn(Date, 'now').mockReturnValue(SEED);
  useSettings.setState({ locale: null });
  void i18n.changeLanguage('de');
  mockSave.mockReset().mockResolvedValue(undefined);
  mockLatest.mockReset().mockResolvedValue(null);
  mockPlay.mockClear();
  mockStop.mockClear();
});
afterEach(() => {
  clock.mockRestore();
});
async function start() {
  const router = await renderRouter('./src/app', { initialUrl: '/lesson' });
  await fireEvent.press(screen.getByText('Nächste Einführungskarte'));
  await fireEvent.press(screen.getByText('Nächste Einführungskarte'));
  await fireEvent.press(screen.getByText('Mit 10 Aufgaben starten'));
  await settleAct(async () => {
    await Promise.resolve();
  });
  return router;
}
function itemOf(state: LessonSession) {
  return required(currentItem(required(activeLessonSession(state))));
}
async function answer(state: LessonSession, correct = true) {
  const item = itemOf(state);
  if (item.type === 'INTERVAL_IDENTIFY_AURAL')
    await act(async () => {
      await fireEvent.press(screen.getByText('Töne anhören'));
      await Promise.resolve();
    });
  const choice = correct
    ? expectedAnswer(item)
    : required(item.choices.find((value) => value !== expectedAnswer(item)));
  await fireEvent.press(screen.getByTestId(`answer-${choice}`));
  await fireEvent.press(screen.getByText('Prüfen'));
  return answerLesson(state, choice);
}
async function next(state: LessonSession) {
  await fireEvent.press(screen.getByTestId('exercise-next'));
  return nextLessonExercise(state);
}
async function finish(state: LessonSession, wrong: readonly number[] = []) {
  while (state.phase === 'initial')
    state = await next(await answer(state, !wrong.includes(state.initial.index)));
  if (state.phase === 'review-intro') {
    await fireEvent.press(screen.getByText('Wiederholung starten'));
    state = startLessonReview(state);
  }
  while (state.phase === 'review') state = await next(await answer(state));
  return state;
}
// Der erste Test rendert den ganzen Router kalt (alle Routen, Inhalte, Notation): mit 2 Workern in der
// CI knapp über dem Standardlimit von 5 s. Die folgenden Tests brauchen etwa 1 s.

describe('Vollständige Lektion', () => {
  it('öffnet aus Lernen die Einführung; Klang startet nur ausdrücklich und stoppt beim Kartenwechsel', async () => {
    const router = await renderRouter('./src/app', { initialUrl: '/' });
    await fireEvent.press(screen.getByRole('button', { name: 'Lektion ansehen' }));
    expect(router.getPathname()).toBe('/lesson');
    expect(screen.getByText('Einführung 1 von 3')).toBeTruthy();
    expect(mockPlay).not.toHaveBeenCalled();
    await act(async () => {
      await fireEvent.press(screen.getByText('Klangbeispiel'));
      await Promise.resolve();
    });
    expect(mockPlay).toHaveBeenCalledWith(
      { letter: 'G', alter: 0, octave: 4 },
      { when: 0.05, duration: 8 / 3, keys: true, velocity: expect.any(Number) as number },
    );
    await fireEvent.press(screen.getByText('Nächste Einführungskarte'));
    expect(mockStop).toHaveBeenCalled();
    expect(screen.getByText('Einführung 2 von 3')).toBeTruthy();
    expect(screen.getByText('Kleine Terz: c¹–es¹')).toBeTruthy();
    await fireEvent.press(screen.getByText('Große Terz: c¹–e¹'));
    await act(async () => {
      await fireEvent.press(screen.getByText('Klangbeispiel'));
      await Promise.resolve();
    });
    expect(mockPlay.mock.calls.slice(-2).map((call) => call[0])).toEqual([
      { letter: 'C', alter: 0, octave: 4 },
      { letter: 'E', alter: 0, octave: 4 },
    ]);
  }, 60_000);
  it('Warum übernimmt die falsche Erstantwort und kehrt zum unveränderten Feedback zurück', async () => {
    const router = await start(),
      state = createLessonSession(plannedLesson, SEED),
      item = itemOf(state);
    const wrong = required(item.choices.find((choice) => choice !== expectedAnswer(item)));
    await fireEvent.press(screen.getByTestId(`answer-${wrong}`));
    await fireEvent.press(screen.getByText('Prüfen'));
    await fireEvent.press(screen.getByText('Warum? Mit KI erklären'));
    expect(router.getPathname()).toBe('/tutor-task');
    expect(useTutor.getState().scope).toMatchObject({
      mode: 'explain',
      hintLevel: null,
      context: {
        source: {
          kind: 'lesson',
          lessonId: firstLesson.id,
          seed: SEED,
          round: 'initial',
          index: 0,
        },
        answer: wrong,
        checked: true,
      },
    });
    expect(screen.getByText(/Melde dich mit deinem Konto/)).toBeTruthy();
    expect(screen.getByTestId('tutor-original-score')).toBeTruthy();
    await act(() => {
      navigation.back();
    });
    expect(router.getPathname()).toBe('/lesson');
    await waitFor(() => {
      expect(screen.getByTestId('exercise-next')).toBeTruthy();
    });
    expect(mockSave).not.toHaveBeenCalled();
  });
  it('KI-Hinweise bewahren die Stufe; feste Lösung bleibt verfügbar und KI-Lösung benötigt eine geprüfte Antwort', async () => {
    await start();
    expect(screen.queryByText('KI-Hinweis 1 ergänzen')).toBeNull();
    await fireEvent.press(screen.getByText('Hinweis 1'));
    await fireEvent.press(screen.getByText('KI-Hinweis 1 ergänzen'));
    expect(useTutor.getState().scope).toMatchObject({
      mode: 'hint',
      hintLevel: 1,
      context: { checked: false, answer: null },
    });
    await act(() => {
      navigation.back();
    });
    await fireEvent.press(screen.getByText('Hinweis 2'));
    await fireEvent.press(screen.getByText('KI-Hinweis 2 ergänzen'));
    expect(useTutor.getState().scope).toMatchObject({ mode: 'hint', hintLevel: 2 });
    await act(() => {
      navigation.back();
    });
    await fireEvent.press(screen.getByText('Lösung erklären'));
    expect(screen.queryByText('Lösung mit KI erklären')).toBeNull();
    const checkedAnswer = expectedAnswer(itemOf(createLessonSession(plannedLesson, SEED)));
    await fireEvent.press(screen.getByTestId(`answer-${checkedAnswer}`));
    await fireEvent.press(screen.getByText('Prüfen'));
    await fireEvent.press(screen.getByText('Lösung mit KI erklären'));
    expect(useTutor.getState().scope).toMatchObject({
      mode: 'solution',
      hintLevel: null,
      context: { checked: true, answer: checkedAnswer },
    });
    await waitFor(() => {
      expect(screen.getByText(/Melde dich mit deinem Konto/)).toBeTruthy();
    });
  });
  it('erklärt den Fehler, vergleicht beide Klänge und öffnet die passende Regel erst danach', async () => {
    await start();
    let state = createLessonSession(plannedLesson, SEED);
    while (itemOf(state).type !== 'INTERVAL_IDENTIFY_AURAL')
      state = await next(await answer(state));
    expect(screen.queryByTestId('rule-lookup')).toBeNull();
    const item = itemOf(state);
    state = await answer(state, false);
    expect(screen.getByTestId('answer-diagnosis')).toBeTruthy();
    expect(screen.getByText(/^Das gehörte Intervall ist um/)).toBeTruthy();
    mockPlay.mockClear();
    for (const label of [/^Deine Antwort: /, /^Richtig: /])
      await act(async () => {
        await fireEvent.press(screen.getByRole('button', { name: label }));
        await Promise.resolve();
      });
    const [chosen, correct] = mockPlay.mock.calls;
    expect(chosen?.[0]).toEqual(correct?.[0]);
    expect(chosen?.[1]).not.toEqual(correct?.[1]);
    // Der zweite Klang hält den ersten an.
    expect(mockStop).toHaveBeenCalled();
    expect(item).toMatchObject({ from: correct?.[0], to: correct?.[1] });
    // Zum Lesen der Regel macht die Begründung in der Leiste Platz.
    const result = required(activeLessonSession(state)?.result);
    const reason = exerciseFeedback(item, result, { locale: 'de', noteNaming: 'de' }).message;
    expect(screen.getByText(reason)).toBeTruthy();
    await fireEvent.press(screen.getByText('Regel dazu nachlesen'));
    expect(screen.getByText('Klangbeispiel')).toBeTruthy();
    expect(screen.queryByText(reason)).toBeNull();
    await fireEvent.press(screen.getByText('Regel schließen'));
    expect(screen.queryByText('Klangbeispiel')).toBeNull();
    expect(screen.getByText(reason)).toBeTruthy();
    await next(state);
    expect(screen.queryByTestId('answer-diagnosis')).toBeNull();
  });
  it('zeigt das Können je Thema und führt nach dem Bestehen zur nächsten Lektion', async () => {
    const router = await start();
    await finish(createLessonSession(plannedLesson, SEED), [0]);
    expect(screen.getByTestId('lesson-mastery')).toBeTruthy();
    expect(screen.getByText('Neu geübt')).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByText('Ergebnis auf diesem Gerät gespeichert.')).toBeTruthy();
    });
    // Der ersetzte Speicher dieser Datei führt keinen Lernweg; hier steht der Stand nach dem Bestehen.
    await act(() => {
      useLearningState.setState({
        path: learningPath(catalogue, [
          {
            lessonId: firstLesson.id,
            contentVersion: firstLesson.contentVersion,
            passed: true,
            eligibleCorrect: 9,
            total: 10,
          },
        ]),
      });
    });
    await fireEvent.press(screen.getByTestId('lesson-next'));
    expect(router.getPathname()).toBe('/lesson');
    expect(router.getSearchParams()['id']).not.toBe(firstLesson.id);
    expect(screen.queryByTestId('lesson-mastery')).toBeNull();
  });
  it('nennt nach einem nicht bestandenen Durchgang den Weg statt einer neuen Lektion', async () => {
    await start();
    await finish(createLessonSession(plannedLesson, SEED), [0, 1, 2, 3, 4]);
    expect(screen.queryByTestId('lesson-next')).toBeNull();
    expect(screen.getByText(/^Übe noch einen Durchgang mit neuen Aufgaben/)).toBeTruthy();
  });
  it('zehn richtige Antworten führen direkt zum Ergebnis und werden einmal gespeichert', async () => {
    await start();
    expect(screen.getByText('Aufgabe 1 von 10')).toBeTruthy();
    await finish(createLessonSession(plannedLesson, SEED));
    expect(screen.getByRole('heading', { name: 'Lektion geschafft!' })).toBeTruthy();
    expect(screen.getByText('Im Erstversuch: 10 von 10 richtig.')).toBeTruthy();
    expect(screen.queryByText('Wiederholung starten')).toBeNull();
    await waitFor(() => {
      expect(screen.getByText('Ergebnis auf diesem Gerät gespeichert.')).toBeTruthy();
    });
    expect(mockSave).toHaveBeenCalledTimes(1);
    const attempt = required(mockSave.mock.calls[0])[0];
    expect(attempt.session.lesson).toMatchObject({ id: firstLesson.id, contentVersion: 51 });
    expect(attempt.summary).toMatchObject({ correct: 10, reviewTotal: 0 });
    expect(attempt.session.initial.records).toHaveLength(10);
  });
  it('zeigt neue Varianten für Fehler, zählt beide Runden getrennt und behält Hinweise', async () => {
    await start();
    let state = createLessonSession(plannedLesson, SEED);
    await fireEvent.press(screen.getByText('Hinweis 1'));
    state = revealLessonHint(state);
    state = await finish(state, [0, 2]);
    expect(state.reviewOrigins).toEqual([0, 2]);
    expect(screen.getByText('Im Erstversuch: 8 von 10 richtig.')).toBeTruthy();
    expect(screen.getByText('Genauigkeit im Erstversuch: 80 %.')).toBeTruthy();
    expect(screen.getByText('In der Wiederholung: 2 von 2 Aufgaben richtig.')).toBeTruthy();
    expect(screen.getByText('1 Aufgabe mit Hinweis beantwortet.')).toBeTruthy();
    await waitFor(() => {
      expect(mockSave).toHaveBeenCalledTimes(1);
    });
    expect(required(mockSave.mock.calls[0])[0].summary).toMatchObject({
      correct: 8,
      reviewCorrect: 2,
      assisted: 1,
    });
  });
  it('Hör-Pause überspringt drei Hörfragen, zählt sieben Antworten und setzt sich im neuen Durchgang zurück', async () => {
    await start();
    let state = createLessonSession(plannedLesson, SEED);
    state = await next(await answer(state));
    state = await next(await answer(state));
    await fireEvent.press(screen.getByText('Gerade nicht hören'));
    state = skipLessonAural(state);
    await finish(state);
    // Übersprungene Hörfragen zählen nicht als gelöst: beendet, aber noch nicht geschafft
    expect(screen.getByRole('heading', { name: 'Lektion beendet' })).toBeTruthy();
    expect(screen.getByText('Im Erstversuch: 7 von 7 richtig.')).toBeTruthy();
    expect(screen.getByText('3 Hörfragen übersprungen; sie zählen nicht als Fehler.')).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Lektion erneut üben' })).toBeEnabled();
    });
    await settleAct(async () => {
      await fireEvent.press(screen.getByText('Lektion erneut üben'));
      await Promise.resolve();
    });
    expect(screen.getByText('Aufgabe 1 von 10')).toBeTruthy();
    expect(screen.queryByText(/^Hörfragen werden in dieser Lektion/)).toBeNull();
  });
  it('bietet bei Speicherfehler einen erneuten Versuch mit derselben ID und demselben Ergebnis', async () => {
    mockSave.mockRejectedValueOnce(new Error('Speicher voll'));
    await start();
    await finish(createLessonSession(plannedLesson, SEED));
    await waitFor(() => {
      expect(screen.getByText('Speichern erneut versuchen')).toBeTruthy();
    });
    expect(screen.getByRole('button', { name: 'Lektion erneut üben' })).toBeDisabled();
    await fireEvent.press(screen.getByText('Speichern erneut versuchen'));
    await waitFor(() => {
      expect(screen.getByText('Ergebnis auf diesem Gerät gespeichert.')).toBeTruthy();
    });
    expect(mockSave).toHaveBeenCalledTimes(2);
    expect(required(mockSave.mock.calls[1])[0]).toBe(required(mockSave.mock.calls[0])[0]);
  });
  it('zeigt englische Einführung und UK-Halbtonbegriffe', async () => {
    useSettings.setState({ locale: 'en-GB' });
    await renderRouter('./src/app', { initialUrl: '/lesson' });
    expect(screen.getByText('Introduction 1 of 3')).toBeTruthy();
    expect(screen.getByText(/A stave has five lines.*one semitone/)).toBeTruthy();
    await fireEvent.press(screen.getByText('Next introduction card'));
    expect(screen.getByText(/Minor and major thirds.*semitones/)).toBeTruthy();
  });
});

function required<T>(value: T | undefined | null): T {
  if (value == null) throw new Error('Erwarteter Testwert fehlt');
  return value;
}
