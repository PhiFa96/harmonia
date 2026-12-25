import type { RhythmItem } from '@harmonia/exercises';
import { createRng, generateExercise } from '@harmonia/exercises';
import { UiProvider } from '@harmonia/ui/native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type * as ReactModule from 'react';
import type { ReactNode } from 'react';
import { Dimensions, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DockFrame, Docked, useDockAcross } from '@/components/action-dock';
import { RhythmPad } from '@/components/rhythm-pad';
import { CheckDock, FeedbackDock } from '@/components/task-dock';
import type { RhythmPhase } from '@/components/use-rhythm-recording';
import { i18n } from '@/i18n';

jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageCode: 'de', regionCode: 'DE' }],
}));
jest.mock('expo-router', () => ({
  useFocusEffect: (effect: () => undefined | (() => void)) => {
    jest.requireActual<typeof ReactModule>('react').useEffect(effect, [effect]);
  },
}));

const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};
const ui = (node: ReactNode) => (
  <SafeAreaProvider initialMetrics={METRICS}>
    <UiProvider scheme="light" reduceMotion haptics={false}>
      {node}
    </UiProvider>
  </SafeAreaProvider>
);

const before = { window: Dimensions.get('window'), screen: Dimensions.get('screen') };
async function setWindow(width: number, height: number, fontScale = 1) {
  const size = { width, height, scale: 2, fontScale };
  await act(() => {
    Dimensions.set({ window: size, screen: size });
  });
}

beforeEach(async () => {
  void i18n.changeLanguage('de');
  await setWindow(390, 844);
});
afterAll(() => {
  Dimensions.set(before);
});

describe('Leiste am unteren Rand', () => {
  function Place() {
    return <Text>{useDockAcross() ? 'eine Zeile' : 'untereinander'}</Text>;
  }
  const page = (shown = true) =>
    ui(
      <DockFrame inset={0}>
        <View testID="aufgabe">
          <Text>Aufgabe</Text>
          {shown ? (
            <Docked>
              <Place />
            </Docked>
          ) : null}
        </View>
      </DockFrame>,
    );
  /** Steht der Inhalt noch im Text der Aufgabe statt in der Leiste darunter? */
  const inText = () => {
    const found = screen.getByText(/eine Zeile|untereinander/);
    let parent = found.parent;
    while (parent && parent.props['testID'] !== 'aufgabe') parent = parent.parent;
    return parent !== null;
  };

  it('steht unter dem Inhalt und verschwindet mit ihm', async () => {
    const view = await render(page());
    expect(screen.getByText('untereinander')).toBeTruthy();
    expect(inText()).toBe(false);
    await view.rerender(page(false));
    expect(screen.queryByText('untereinander')).toBeNull();
  });

  it('auf niedrigen Fenstern bleibt der Inhalt im Text, auch durch große Schrift', async () => {
    await render(page());
    await setWindow(844, 390);
    expect(inText()).toBe(true);
    await setWindow(390, 844, 2);
    expect(inText()).toBe(true);
    await setWindow(390, 844);
    expect(inText()).toBe(false);
  });

  it('braucht für eine Zeile 900 Punkte Breite, bei großer Schrift entsprechend mehr', async () => {
    await render(page());
    await setWindow(1280, 800);
    expect(screen.getByText('eine Zeile')).toBeTruthy();
    await setWindow(1280, 1200, 1.5);
    expect(screen.getByText('untereinander')).toBeTruthy();
  });

  it('neben der Navigation am Rand zählt der Platz der Seite, nicht das Fenster', async () => {
    await setWindow(1000, 760);
    await render(page());
    expect(screen.getByText('eine Zeile')).toBeTruthy();
    const frame = screen.getByTestId('aufgabe').parent;
    if (!frame) throw new Error('Rahmen fehlt');
    await fireEvent(frame, 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 768, height: 760 } },
    });
    expect(screen.getByText('untereinander')).toBeTruthy();
  });
});

describe('Prüfen und Rückmeldung', () => {
  for (const [name, width] of [
    ['Handy', 390],
    ['Laptop', 1280],
  ] as const) {
    it(`${name}: Hinweis und „Prüfen“ stehen zusammen`, async () => {
      await setWindow(width, 800);
      const onCheck = jest.fn();
      const onHint = jest.fn();
      await render(
        ui(
          <DockFrame inset={0}>
            <CheckDock
              hint="Zähle die Linien."
              nextHint={{ label: 'Hinweis 2', disabled: false, onPress: onHint }}
              disabled={false}
              onCheck={onCheck}
            />
          </DockFrame>,
        ),
      );
      expect(screen.getByText('Zähle die Linien.')).toBeTruthy();
      await fireEvent.press(screen.getByRole('button', { name: 'Hinweis 2' }));
      await fireEvent.press(screen.getByRole('button', { name: 'Prüfen' }));
      expect(onHint).toHaveBeenCalledTimes(1);
      expect(onCheck).toHaveBeenCalledTimes(1);
    });

    it(`${name}: Begründung, Zusatz, Anhören und „Weiter“ fehlen nie`, async () => {
      await setWindow(width, 800);
      const onContinue = jest.fn();
      const onReplay = jest.fn();
      await render(
        ui(
          <DockFrame inset={0}>
            <FeedbackDock
              kind="correct"
              title="Richtig!"
              message="Die Note heißt A."
              note="Mit Hinweis beantwortet"
              replay={{ label: 'Noch einmal hören', onPress: onReplay }}
              continueLabel="Weiter"
              onContinue={onContinue}
            />
          </DockFrame>,
        ),
      );
      expect(screen.getByRole('heading', { name: 'Richtig!' })).toBeTruthy();
      expect(screen.getByText('Die Note heißt A.')).toBeTruthy();
      expect(screen.getByText('Mit Hinweis beantwortet')).toBeTruthy();
      await fireEvent.press(screen.getByRole('button', { name: 'Noch einmal hören' }));
      await fireEvent.press(screen.getByTestId('exercise-next'));
      expect(onReplay).toHaveBeenCalledTimes(1);
      expect(onContinue).toHaveBeenCalledTimes(1);
    });
  }
});

describe('Rhythmustaste', () => {
  const item = generateExercise(
    { type: 'RHYTHM_TAP', params: { level: 'quarters', meters: ['4/4'], tempos: [80] } },
    createRng(3),
  ) as RhythmItem;
  const onStart = jest.fn();
  const onTap = jest.fn();
  const pad = (phase: RhythmPhase, taps: readonly number[] = []) =>
    ui(
      <RhythmPad
        item={item}
        phase={phase}
        beat={1}
        taps={taps}
        startLabel="Rhythmus aufnehmen"
        hint="Tippe im Takt."
        onStart={onStart}
        onTap={onTap}
      />,
    );
  beforeEach(() => {
    onStart.mockClear();
    onTap.mockClear();
  });

  it('ist erst der Startknopf und beim Aufnehmen dieselbe Taste zum Tippen', async () => {
    const view = await render(pad('idle'));
    await fireEvent.press(screen.getByRole('button', { name: 'Rhythmus aufnehmen' }));
    expect(onStart).toHaveBeenCalledTimes(1);
    await view.rerender(pad('recording'));
    expect(screen.queryByRole('button', { name: 'Rhythmus aufnehmen' })).toBeNull();
    await fireEvent(screen.getByTestId('rhythm-tap-pad'), 'pressIn');
    expect(onTap).toHaveBeenCalled();
  });

  it('ein Anschlag zu viel startet nach dem Ende keinen neuen Durchlauf', async () => {
    onStart.mockClear();
    await render(pad('complete', [0, 750]));
    const button = screen.getByTestId('rhythm-tap-pad');
    expect(button.props['accessibilityState']).toMatchObject({ disabled: true });
    await fireEvent.press(button);
    await fireEvent(button, 'pressIn');
    expect(onStart).not.toHaveBeenCalled();
    expect(screen.getByText('2 Anschläge')).toBeTruthy();
  });
});
