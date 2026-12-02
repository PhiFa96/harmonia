import { act as settleAct } from 'expo-router/testing-library';
import { catalogue } from '@harmonia/content/authoring';
import { lessonPlan } from '@harmonia/content';
import {
  answerLesson,
  createLessonSession,
  expectedAnswer,
  nextLessonExercise,
  isAuralExercise,
  isVoiceItem,
  knowledgeFactId,
  orderedValues,
  orderValueId,
  listeningTimeline,
} from '@harmonia/exercises';
import type { ExerciseItem } from '@harmonia/exercises';
import type { Pitch } from '@harmonia/notation';
import { PITCH_WINDOW } from '@harmonia/audio/pitch-detection';
import type { OnPcmFrame } from '@/microphone/types';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { AppState } from 'react-native';
import { i18n } from '@/i18n';
import { useSettings } from '@/state/settings';
import type { LessonAttempt, SavedLessonSummary } from '@/storage/lesson-repository';
jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageCode: 'de', regionCode: 'DE' }],
}));
const mockSave = jest.fn<Promise<void>, [LessonAttempt]>(),
  mockLatest = jest.fn<Promise<SavedLessonSummary | null>, [string]>();
jest.mock('@/storage/lessons', () => ({
  getLessonRepository: () => Promise.resolve({ save: mockSave, latest: mockLatest }),
}));
let mockFrame: OnPcmFrame | undefined;
let mockFrequency = 440;
// The Expo Jest preset replaces Pitchy. PitchTracker's real timing and answer path still run.
jest.mock('pitchy', () => ({
  PitchDetector: { forFloat32Array: () => ({ findPitch: () => [mockFrequency, 0.99] }) },
}));
const mockMicrophoneStop = jest.fn(() => Promise.resolve());
jest.mock('@/microphone/input', () => ({
  startMicrophone: (frame: OnPcmFrame) => {
    mockFrame = frame;
    return Promise.resolve({ stop: mockMicrophoneStop });
  },
}));
const mockNow = 10;
const mockPlay = jest.fn<
    undefined,
    [Pitch, { when: number; duration: number; velocity?: number }]
  >(),
  mockStops: jest.Mock[] = [];
jest.mock('@/audio', () => ({
  usePianoStatus: () => 'ready',
  getAudioEngine: () => ({
    context: {
      get currentTime() {
        return mockNow;
      },
      state: 'running',
    },
    resume: () => Promise.resolve(),
    latency: () => ({ sampleRate: 48000, base: 0.02, output: 0.03 }),
    playInterval: (from: Pitch, to: Pitch) => {
      mockPlay(from, { when: mockNow + 0.05, duration: 0.8 });
      mockPlay(to, { when: mockNow + 0.85, duration: 0.8 });
      const stop = jest.fn();
      mockStops.push(stop);
      return { startTime: mockNow + 0.05, endTime: mockNow + 1.65, stop };
    },
    playPitch: (pitch: Pitch, options: { when: number; duration: number; velocity?: number }) => {
      mockPlay(pitch, options);
      const stop = jest.fn();
      mockStops.push(stop);
      return { startTime: options.when, endTime: options.when + options.duration, stop };
    },
  }),
}));
const SEED = 207100;
let clock: jest.SpyInstance;
beforeEach(() => {
  jest.useFakeTimers();
  clock = jest.spyOn(Date, 'now').mockReturnValue(SEED);
  jest.spyOn(AppState, 'addEventListener').mockImplementation(() => ({ remove: jest.fn() }));
  useSettings.setState({ locale: null });
  void i18n.changeLanguage('de');
  mockSave.mockReset().mockResolvedValue(undefined);
  mockLatest.mockReset().mockResolvedValue(null);
  mockPlay.mockClear();
  mockFrame = undefined;
  mockMicrophoneStop.mockClear();
  mockStops.length = 0;
});
afterEach(() => {
  clock.mockRestore();
  jest.useRealTimers();
});
function required<T>(value: T | undefined): T {
  if (value === undefined) throw new Error('Testwert fehlt');
  return value;
}

const units = [
  'aural.l1.pulse-rhythm',
  'aural.l1.pitch-intervals',
  'history.l1.sources',
  'history.l1.overview',
];
const lessons = catalogue.lessons.filter((l) => units.includes(l.unitId));
async function intro(id: string) {
  const lesson = required(lessonPlan(catalogue, id));
  for (let i = 1; i < lesson.introduction.length; i++)
    await fireEvent.press(screen.getByRole('button', { name: 'Nächste Einführungskarte' }));
  await fireEvent.press(
    screen.getByRole('button', { name: `Mit ${String(lesson.exercises.length)} Aufgaben starten` }),
  );
  await settleAct(async () => {
    await Promise.resolve();
  });
  return createLessonSession(lesson, SEED);
}
async function answer(item: ExerciseItem, wrong = false) {
  const check = screen.getByRole('button', { name: 'Prüfen' });
  expect(check).toBeDisabled();
  if (item.type === 'MATCH') {
    const ids = item.facts.map(knowledgeFactId);
    for (const [i, id] of ids.entries()) {
      await fireEvent.press(screen.getByTestId(`match-term-${String(i)}`));
      await fireEvent.press(
        screen.getByTestId(`answer-${wrong ? required(ids[(i + 1) % ids.length]) : id}`),
      );
    }
  } else if (item.type === 'ORDER') {
    const ids = orderedValues(item).map(orderValueId);
    for (const id of wrong ? [...ids].reverse() : ids)
      await fireEvent.press(screen.getByTestId(`order-option-${id}`));
  } else
    await fireEvent.press(
      screen.getByTestId(
        `answer-${wrong ? required(item.choices.find((a) => a !== expectedAnswer(item))) : expectedAnswer(item)}`,
      ),
    );
  if (isAuralExercise(item)) {
    expect(check).toBeDisabled();
    await act(async () => {
      await fireEvent.press(screen.getByRole('button', { name: 'Töne anhören' }));
      await Promise.resolve();
    });
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Prüfen' })).not.toBeDisabled();
    });
  }
  await fireEvent.press(screen.getByRole('button', { name: 'Prüfen' }));
}
describe('Restliche Stufe 1 im App-Spieler', () => {
  it.each(lessons.map((l) => l.id))(
    '%s lässt sich vollständig beantworten und speichern',
    async (id) => {
      await renderRouter('./src/app', { initialUrl: `/lesson?id=${id}` });
      const session = await intro(id);
      for (const item of session.initial.items) {
        if (isVoiceItem(item)) {
          await fireEvent.press(
            screen.getByRole('button', { name: 'Diese Mikrofonaufgabe überspringen' }),
          );
          continue;
        }
        if (item.type === 'LISTENING_CHOICE')
          expect(screen.queryByTestId('listening-scores') !== null).toBe(
            item.question === 'rhythm-choice',
          );
        await answer(item);
        expect(screen.getByText('Richtig!')).toBeTruthy();
        if (item.type === 'LISTENING_CHOICE')
          expect(screen.getByTestId('listening-scores')).toBeTruthy();
        await fireEvent.press(screen.getByTestId('exercise-next'));
      }
      await waitFor(() => {
        expect(mockSave).toHaveBeenCalledTimes(1);
      });
      const saved = required(mockSave.mock.calls[0]?.[0]);
      expect(saved.session.lesson).toMatchObject({
        id,
        contentVersion: required(catalogue.lessons.find((lesson) => lesson.id === id))
          .contentVersion,
      });
      const voiceCount = session.initial.items.filter(isVoiceItem).length;
      expect(saved.summary).toMatchObject({
        correct: session.initial.items.length - voiceCount,
        answered: session.initial.items.length - voiceCount,
        skipped: voiceCount,
        reviewTotal: 0,
      });
    },
  );
  it('wertet simulierte Mikrofontöne im normalen Lektionslauf und speichert das Ergebnis', async () => {
    const id = 'aural.l1.pitch-intervals.intervals';
    await renderRouter('./src/app', { initialUrl: `/lesson?id=${id}` });
    const session = await intro(id);
    let captured = 0;
    for (const item of session.initial.items) {
      if (!isVoiceItem(item)) {
        await answer(item);
      } else {
        await act(async () => {
          await fireEvent.press(
            screen.getByRole('button', {
              name:
                item.type === 'SIGHT_SING'
                  ? 'Hilfeton spielen (zählt als Hinweis)'
                  : 'Töne anhören',
            }),
          );
          await Promise.resolve();
        });
        await act(async () => {
          await fireEvent.press(screen.getByRole('button', { name: 'Mikrofon starten' }));
          await Promise.resolve();
        });
        expect(screen.getByRole('button', { name: 'Mikrofon stoppen' })).toBeTruthy();
        const rate = 48000;
        const targetCents = Number(expectedAnswer(item).slice('voice:'.length));
        const frequency = 440 * 2 ** ((targetCents / 100 - 69) / 12);
        mockFrequency = frequency;

        await act(() => {
          const deliver = required(mockFrame);
          for (let window = 0; window < 6; window++) {
            const pcm = Float32Array.from(
              { length: PITCH_WINDOW },
              (_, sample) =>
                0.35 *
                Math.sin((2 * Math.PI * frequency * (sample + window * PITCH_WINDOW)) / rate),
            );
            deliver(pcm, rate, window * 43);
          }
        });
        const captureButton = screen.getByRole('button', { name: 'Diesen Ton übernehmen' });
        expect(captureButton).toBeEnabled();
        await fireEvent.press(captureButton);
        expect(screen.getByRole('button', { name: 'Prüfen' })).toBeEnabled();
        await fireEvent.press(screen.getByRole('button', { name: 'Prüfen' }));
        captured++;
      }
      expect(
        screen.getByText(item.type === 'SIGHT_SING' ? 'Mit Hinweis beantwortet' : 'Richtig!'),
      ).toBeTruthy();
      await fireEvent.press(screen.getByTestId('exercise-next'));
    }
    expect(captured).toBeGreaterThan(0);
    await waitFor(() => {
      expect(mockSave).toHaveBeenCalledTimes(1);
    });
    expect(mockMicrophoneStop).toHaveBeenCalledTimes(captured);
    expect(required(mockSave.mock.calls[0]?.[0]).summary).toMatchObject({
      answered: session.initial.items.length,
      correct: session.initial.items.length,
      skipped: 0,
    });
  });
  it('Hörpause speichert acht übersprungene Aufgaben und keine falschen Wertungen', async () => {
    const id = 'aural.l1.pulse-rhythm.pulse';
    await renderRouter('./src/app', { initialUrl: `/lesson?id=${id}` });
    await intro(id);
    await fireEvent.press(screen.getByRole('button', { name: 'Gerade nicht hören' }));
    await waitFor(() => {
      expect(mockSave).toHaveBeenCalledTimes(1);
    });
    expect(required(mockSave.mock.calls[0]?.[0]).summary).toMatchObject({
      answered: 0,
      correct: 0,
      skipped: 8,
      accuracy: null,
      reviewTotal: 0,
    });
  });
  it('Klangauswahl spielt beide Rhythmusquellen mit ihrer Trennpause und stoppt alle eigenen Stimmen', async () => {
    const id = 'aural.l1.pulse-rhythm.compare';
    await renderRouter('./src/app', { initialUrl: `/lesson?id=${id}` });
    const session = await intro(id),
      item = required(session.initial.items[0]);
    if (item.type !== 'LISTENING_CHOICE') throw new Error('Hörfrage fehlt');
    await act(async () => {
      await fireEvent.press(screen.getByRole('button', { name: 'Töne anhören' }));
      await Promise.resolve();
    });
    const plan = listeningTimeline(item);
    expect(mockPlay).toHaveBeenCalledTimes(plan.tones.length);
    for (const [i, tone] of plan.tones.entries())
      expect(mockPlay.mock.calls[i]).toEqual([
        tone.pitch,
        { when: 10.05 + tone.onsetSeconds, duration: tone.durationSeconds },
      ]);
    await fireEvent.press(screen.getByRole('button', { name: 'Wiedergabe stoppen' }));
    expect(mockStops.every((s) => s.mock.calls.length === 1)).toBe(true);
  });
  it('Eine falsche Tonrichtung bekommt eine andere Antwort in der Wiederholung', async () => {
    const id = 'aural.l1.pitch-intervals.direction';
    await renderRouter('./src/app', { initialUrl: `/lesson?id=${id}` });
    let session = await intro(id);
    for (const [i, item] of session.initial.items.entries()) {
      await answer(item, i === 0);
      session = nextLessonExercise(
        answerLesson(
          session,
          i === 0
            ? required(item.choices.find((a) => a !== expectedAnswer(item)))
            : expectedAnswer(item),
        ),
      );
      await fireEvent.press(screen.getByTestId('exercise-next'));
    }
    await fireEvent.press(screen.getByRole('button', { name: 'Wiederholung starten' }));
    const review = required(session.review?.items[0]);
    expect(expectedAnswer(review)).not.toBe(expectedAnswer(required(session.initial.items[0])));
    await answer(review);
    await fireEvent.press(screen.getByTestId('exercise-next'));
    await waitFor(() => {
      expect(mockSave).toHaveBeenCalledTimes(1);
    });
    expect(required(mockSave.mock.calls[0]?.[0]).summary).toMatchObject({
      correct: 7,
      answered: 8,
      reviewCorrect: 1,
      reviewTotal: 1,
      unresolved: 0,
    });
  });
});
