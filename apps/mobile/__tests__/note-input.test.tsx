import type { FreeLineClef, Pitch } from '@harmonia/notation';
import {
  FREE_LINE_NOTES,
  FREE_LINE_RANGES,
  eventBounds,
  freeLineScore,
  layoutScore,
  staffY,
  svgScene,
} from '@harmonia/notation';
import { inputExtent } from '@harmonia/notation/native';
import { fireEvent, renderRouter, screen, within } from 'expo-router/testing-library';

import { i18n } from '@/i18n';
import { useSettings } from '@/state/settings';

jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageCode: 'de', regionCode: 'DE' }],
}));
const mockStart = jest.fn<{ release: () => void; stop: () => void }, unknown[]>(() => ({
  release: jest.fn(),
  stop: jest.fn(),
}));
jest.mock('@/exercises/play-piano-key', () => ({
  startPianoKey: (...args: unknown[]) => mockStart(...args),
}));
let mockSounding: number | null = null;
jest.mock('@/components/use-sounding-step', () => ({ useSoundingStep: () => mockSounding }));

// Gleiche Maße wie auf der Seite: 560 pt breite Spalte, 36 Linienabstände
const GAP = 560 / 36;
const columns = { count: FREE_LINE_NOTES + 1, width: 36 };
/** Weiße Tasten im Testfenster (pt); die erste gehört zu c¹ bzw. C. */
const WHITE = 80;

const pitch = (letter: Pitch['letter'], octave = 4, alter = 0): Pitch => ({
  letter,
  alter,
  octave,
});
const C4 = pitch('C');
const E4 = pitch('E');
const G4 = pitch('G');

/** Pixel im Notenbild für eine Tonhöhe an einer Stelle der Tonfolge */
function pointFor(
  notes: readonly Pitch[],
  at: number,
  target: Pitch,
  clef: FreeLineClef = 'treble',
) {
  const layout = layoutScore(freeLineScore(notes, clef), { columns });
  const scene = svgScene(layout, {
    scale: GAP,
    padding: 1,
    highlights: [],
    extent: inputExtent(FREE_LINE_RANGES[clef].steps),
  });
  const slot = eventBounds(layout)[at];
  if (!slot) throw new Error('Platz fehlt');
  return scene.toPixels((slot.x1 + slot.x2) / 2, staffY(target, clef));
}

async function touchStaff({ x, y }: { x: number; y: number }, moves: readonly number[] = []) {
  const input = screen.getByTestId('score-input');
  await fireEvent(input, 'responderGrant', {
    nativeEvent: { locationX: x, locationY: y, pageY: 500 },
  });
  for (const pageY of moves) {
    await fireEvent(input, 'responderMove', { nativeEvent: { pageY } });
  }
  return () => fireEvent(input, 'responderRelease', { nativeEvent: {} });
}

async function tapStaff(point: { x: number; y: number }) {
  const release = await touchStaff(point);
  await release();
}

/** Klaviertaste an dieser Stelle anschlagen; `y` 170 liegt unter den schwarzen Tasten. */
async function playKey(x: number, y = 170) {
  const piano = screen.getByTestId('piano-touch-surface');
  await fireEvent(piano, 'responderGrant', {
    nativeEvent: { touches: [{ identifier: '1', locationX: x, locationY: y }] },
  });
  await fireEvent(piano, 'responderRelease', { nativeEvent: { touches: [] } });
}
const white = (index: number) => playKey((index + 0.5) * WHITE);

/** Namen unter den Noten; der Screenreader liest sie an den Noten selbst. */
const names = () =>
  within(screen.getByTestId('free-play-names', { includeHiddenElements: true }))
    .getAllByText(/./, { includeHiddenElements: true })
    .map((node) => node.props['children'] as string);

const soundedPitches = () => mockStart.mock.calls.map((call) => call[1]);

beforeEach(async () => {
  mockStart.mockClear();
  mockSounding = null;
  useSettings.setState({ locale: null });
  await i18n.changeLanguage('de');
  await renderRouter('./src/app', { initialUrl: '/note-input' });
});

describe('Frei spielen', () => {
  it('macht aus jeder Taste sofort eine Note, mit Namen und Abstand zum vorigen Ton', async () => {
    expect(screen.getByText('Spiel etwas!')).toBeTruthy();
    expect(screen.queryByText('Von vorn')).toBeNull();
    await white(0);
    expect(screen.queryByText('Spiel etwas!')).toBeNull();
    expect(screen.getByText('Noch ein Ton, dann siehst du den Abstand.')).toBeTruthy();
    await white(2);
    expect(screen.getByText('Große Terz nach oben')).toBeTruthy();
    expect(screen.getByText('e¹')).toBeTruthy();
    expect(names()).toEqual(['c¹', 'e¹']);
    expect(screen.getByLabelText('Viertelnote, eingestrichenes e, aktueller Ton')).toBeTruthy();
    expect(screen.getByLabelText('eingestrichenes e, aktueller Ton')).toBeTruthy();
    expect(screen.getByLabelText('Viertelnote, eingestrichenes c')).toBeTruthy();
    expect(soundedPitches()).toEqual([C4, E4]);
  });

  it('schreibt eine schwarze Taste passend zum Ton davor und nennt ihren zweiten Namen', async () => {
    await white(0);
    // Zwischen d¹ und e¹: Nach c¹ ist das eine kleine Terz, also es¹.
    await playKey(2 * WHITE, 40);
    expect(screen.getByText('es¹')).toBeTruthy();
    expect(screen.getByText('Kleine Terz nach oben')).toBeTruthy();
    expect(screen.getByText('Gleiche Taste wie dis¹')).toBeTruthy();
  });

  it('setzt neue Noten hinter die letzte und versetzt oder wählt vorhandene', async () => {
    await tapStaff(pointFor([], 0, E4));
    expect(screen.getByText('e¹')).toBeTruthy();
    await tapStaff(pointFor([E4], 1, G4));
    expect(screen.getByText('Kleine Terz nach oben')).toBeTruthy();
    // Dieselbe Stelle noch einmal: nur gewählt und wieder zu hören
    await tapStaff(pointFor([E4, G4], 0, E4));
    expect(screen.getByLabelText('Viertelnote, eingestrichenes e, aktueller Ton')).toBeTruthy();
    expect(screen.getByLabelText('Viertelnote, eingestrichenes g')).toBeTruthy();
    // Andere Höhe in derselben Spalte: Die Note wandert dorthin.
    await tapStaff(pointFor([E4, G4], 0, C4));
    expect(screen.getByLabelText('Viertelnote, eingestrichenes c, aktueller Ton')).toBeTruthy();
    expect(screen.queryByLabelText(/^Viertelnote, eingestrichenes e/)).toBeNull();
    expect(soundedPitches()).toEqual([E4, G4, E4, C4]);
  });

  it('zieht eine Note schrittweise und spielt jede neue Höhe einmal', async () => {
    await tapStaff(pointFor([], 0, E4));
    mockStart.mockClear();
    // Ein Linienabstand nach oben sind zwei Schritte: e¹ → g¹
    const release = await touchStaff(pointFor([E4], 0, E4), [500 - GAP]);
    expect(screen.getByText('g¹')).toBeTruthy();
    await release();
    expect(screen.getByText('g¹')).toBeTruthy();
    expect(soundedPitches()).toEqual([G4]);
  });

  it('lässt sich mit dem Screenreader spielen: Der freie Platz nimmt eine Note auf', async () => {
    const increase = (label: string | RegExp) =>
      fireEvent(screen.getByLabelText(label), 'accessibilityAction', {
        nativeEvent: { actionName: 'increment' },
      });
    const free = screen.getByLabelText('Platz für die nächste Note');
    expect(free.props['accessibilityRole']).toBe('adjustable');
    await increase('Platz für die nächste Note');
    expect(screen.getByText('c¹')).toBeTruthy();
    await increase('Viertelnote, eingestrichenes c, aktueller Ton');
    expect(screen.getByText('d¹')).toBeTruthy();
    await increase('Platz für die nächste Note');
    expect(screen.getByText('Ein Ganzton nach oben')).toBeTruthy();
    expect(screen.getByText('e¹')).toBeTruthy();
  });

  it('ändert Versetzungszeichen, löscht und beginnt von vorn', async () => {
    await white(0);
    await white(2);
    await fireEvent.press(screen.getByLabelText('b'));
    expect(screen.getByText('Kleine Terz nach oben')).toBeTruthy();
    expect(screen.getByText('Gleiche Taste wie dis¹')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Löschen'));
    expect(screen.getByText('c¹')).toBeTruthy();
    await white(4);
    await fireEvent.press(screen.getByLabelText('Von vorn'));
    expect(screen.getByText('Spiel etwas!')).toBeTruthy();
    expect(screen.getByLabelText('Platz für die nächste Note')).toBeTruthy();
  });

  it('behält acht Töne; der neunte schiebt den ältesten hinaus', async () => {
    for (let index = 0; index < 9; index++) await white(index);
    expect(screen.getAllByLabelText(/^Viertelnote/)).toHaveLength(FREE_LINE_NOTES);
    expect(screen.queryByLabelText('Viertelnote, eingestrichenes c')).toBeNull();
    expect(screen.getByLabelText('Viertelnote, zweigestrichenes d, aktueller Ton')).toBeTruthy();
  });

  it('hat im Bassschlüssel eine eigene Melodie und tiefere Tasten', async () => {
    await white(0);
    await fireEvent.press(screen.getByLabelText('Zum Bassschlüssel wechseln'));
    expect(screen.getByText('Spiel etwas!')).toBeTruthy();
    await white(0);
    expect(screen.getByText('C')).toBeTruthy();
    await tapStaff(pointFor([pitch('C', 2)], 1, pitch('C', 3), 'bass'));
    expect(screen.getByText('Reine Oktave nach oben')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Zum Violinschlüssel wechseln'));
    expect(screen.getByText('c¹')).toBeTruthy();
  });

  it('zeigt beim Anhören den klingenden Ton', async () => {
    await white(0);
    await white(2);
    mockSounding = 0;
    await white(4);
    expect(screen.getByLabelText('Viertelnote, eingestrichenes c, aktueller Ton')).toBeTruthy();
    expect(screen.getByLabelText('eingestrichenes c, aktueller Ton')).toBeTruthy();
    // Der letzte Einsatz ist die Pause auf dem freien Platz; so lange bleibt der letzte Ton stehen.
    mockSounding = 3;
    await fireEvent.press(screen.getByLabelText('b'));
    expect(screen.getByLabelText('Viertelnote, eingestrichenes ges, aktueller Ton')).toBeTruthy();
  });
});
