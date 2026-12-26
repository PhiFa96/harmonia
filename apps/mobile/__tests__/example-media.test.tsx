import { act, render, renderHook, screen, userEvent } from '@testing-library/react-native';
import { parseScore, scoreTimeline } from '@harmonia/notation';
import { COLORS } from '@harmonia/ui';
import { UiProvider } from '@harmonia/ui/native';
import type { ReactElement } from 'react';
import type { ScrollViewInstance } from 'react-native';
import { StyleSheet } from 'react-native';

import { ExampleMedia } from '@/components/example-media';
import { SOUNDING_KEY } from '@/components/piano-key';
import { TutorAnswerCard } from '@/components/tutor-answer';
import type { ExampleSource } from '@/components/use-example';
import { useExample } from '@/components/use-example';
import { useSideFollow } from '@/components/use-side-follow';
import { i18n } from '@/i18n';
import { useSettings } from '@/state/settings';

jest.mock('expo-router', () => ({ useFocusEffect: () => undefined }));

/** Der erste Ton klingt bei 10 s auf der Audio-Uhr. */
const mockClock = { currentTime: 10 };
jest.mock('@/audio', () => ({
  getAudioEngine: () => ({
    resume: () => Promise.resolve(),
    context: mockClock,
    latency: () => ({ output: 0.1 }),
  }),
}));
jest.mock('@/exercises/exercise-playback', () => ({
  canPlayExercise: () => true,
  playExercise: () => ({ startTime: 10, endTime: 14, stop: () => undefined }),
  exercisePlaybackMs: () => 4000,
}));

const user = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

function Example({ source }: { readonly source: ExampleSource }): ReactElement {
  return <ExampleMedia example={useExample(source)} caption="Beispiel" />;
}

/** Zeigt das Beispiel und startet seine Wiedergabe. */
async function listenTo(source: ExampleSource) {
  await render(
    <UiProvider scheme="light">
      <Example source={source} />
    </UiProvider>,
  );
  expect(marker()).toBeNull();
  await user().press(screen.getByText('Klangbeispiel'));
}

const marker = () => screen.queryByTestId('piece-marker', { includeHiddenElements: true });

/** Stellt die Audio-Uhr und lässt die nächste Abfrage laufen. */
const listenUntil = (seconds: number) =>
  act(() => {
    mockClock.currentTime = 10.1 + seconds;
    jest.advanceTimersByTime(50);
  });

const colorOf = (text: string) =>
  (
    StyleSheet.flatten(screen.getByText(text, { includeHiddenElements: true }).props['style']) as {
      color?: string;
    }
  ).color;
const markerLeft = () => (StyleSheet.flatten(marker()?.props['style']) as { left: number }).left;

beforeEach(() => {
  jest.useFakeTimers();
  mockClock.currentTime = 10;
  useSettings.setState({ sound: true, locale: 'de' });
  void i18n.changeLanguage('de');
});
afterEach(() => {
  jest.useRealTimers();
});

describe('Lernbeispiel beim Abspielen', () => {
  it('führt die gelbe Markierung durch die Noten und nimmt sie am Ende weg', async () => {
    await listenTo({ score: 'treble | 4/4 | C4/4 D4/4 E4/2' });
    await listenUntil(0);
    const first = markerLeft();
    await listenUntil(0.7);
    expect(markerLeft()).toBeGreaterThan(first);
    await act(() => {
      jest.advanceTimersByTime(4000);
    });
    expect(marker()).toBeNull();
    expect(screen.getByText('Klangbeispiel')).toBeTruthy();
  });

  it('geht bei einer Wiederholung zurück an ihren Anfang', async () => {
    await listenTo({ score: 'treble | 4/4 | C4/1 |: G4/2 E4/2 :|' });
    await listenUntil(2.7);
    const start = markerLeft();
    await listenUntil(4.1);
    expect(markerLeft()).toBeGreaterThan(start);
    await listenUntil(5.4);
    expect(markerLeft()).toBe(start);
  });

  it('drückt die klingenden Tasten, auch zwei zugleich', async () => {
    await listenTo({
      score: 'treble | 4/4 | C4/2 (E4 G4)/2',
      keyboard: { first: 60, last: 71 },
    });
    await listenUntil(0);
    expect(colorOf('C')).toBe(SOUNDING_KEY.text);
    expect(colorOf('E')).not.toBe(SOUNDING_KEY.text);
    await listenUntil(1.4);
    expect(colorOf('C')).not.toBe(SOUNDING_KEY.text);
    expect(colorOf('E')).toBe(SOUNDING_KEY.text);
    expect(colorOf('G')).toBe(SOUNDING_KEY.text);
  });

  it('lässt die Zählzeiten springen und zählt nach der letzten wieder ab eins', async () => {
    await listenTo({ score: 'treble | 3/4 | C4/4 C4/4 C4/4', pulse: { bpm: 60 } });
    await listenUntil(-3);
    expect(colorOf('1')).toBe(COLORS.light.onAccent);
    await listenUntil(-1);
    expect(colorOf('1')).toBe(COLORS.light.primaryText);
    expect(colorOf('3')).toBe(COLORS.light.onAccent);
    await listenUntil(0);
    expect(colorOf('1')).toBe(COLORS.light.onAccent);
  });
});

describe('Beispiel des Tutors beim Abspielen', () => {
  it('führt dieselbe Markierung im Tempo des Beispiels durch die Noten', async () => {
    const source = 'treble | 4/4 | C4/2 E4/2 | (C4 E4)/1';
    const score = parseScore(source);
    const example = { source, bpm: 120, score, timeline: scoreTimeline(score, { bpm: 120 }) };
    await render(
      <UiProvider scheme="light">
        <TutorAnswerCard
          answer={{
            text: '',
            examples: [{ id: 'example_1', example }],
            errors: [],
            status: 'complete',
          }}
          locale="de"
        />
      </UiProvider>,
    );
    expect(marker()).toBeNull();
    await user().press(screen.getByText('Klangbeispiel'));
    await listenUntil(0.9);
    const first = markerLeft();
    await listenUntil(1.1);
    const second = markerLeft();
    expect(second).toBeGreaterThan(first);
    await listenUntil(2.1);
    expect(markerLeft()).toBeGreaterThan(second);
  });
});

describe('Breites Notenbild', () => {
  it('schiebt sich erst mit, wenn die Stelle den lesbaren Bereich verlässt', async () => {
    const scrollTo = jest.fn();
    const scroll = { current: { scrollTo } as unknown as ScrollViewInstance };
    const { rerender } = await renderHook(
      ({ x }: { x: number | undefined }) => useSideFollow(scroll, x, 200),
      { initialProps: { x: undefined as number | undefined } },
    );
    await rerender({ x: 40 });
    await rerender({ x: 150 });
    expect(scrollTo).not.toHaveBeenCalled();
    await rerender({ x: 160 });
    expect(scrollTo).toHaveBeenLastCalledWith({ x: 120, animated: false });
    await rerender({ x: 220 });
    expect(scrollTo).toHaveBeenCalledTimes(1);
    // Wiederholung: zurück an den Anfang
    await rerender({ x: 40 });
    expect(scrollTo).toHaveBeenLastCalledWith({ x: 0, animated: false });
  });
});
