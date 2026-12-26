import { catalogue } from '@harmonia/content/catalogue';
import { Button, ListItem, Segments, UiProvider } from '@harmonia/ui/native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { PathFilter } from '@/components/path-filter';
import { RestStage } from '@/components/rest-stage';
import { SummaryRows } from '@/components/summary-rows';
import { RoundRecap, TaskProgress } from '@/components/task-progress';
import { createKnowledgeSession } from '@/exercises/practice';
import { i18n } from '@/i18n';
import { useLearningState } from '@/state/learning';

jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageCode: 'de', regionCode: 'DE' }],
}));

const ui = (node: ReactNode) => (
  <UiProvider scheme="light" reduceMotion haptics={false}>
    {node}
  </UiProvider>
);
const checked = (name: string) =>
  screen.getByRole('button', { name }).props['accessibilityState'] as { selected?: boolean };

beforeEach(() => {
  void i18n.changeLanguage('de');
});

describe('Umschalter', () => {
  it('nennt die Gruppe und die gewählte Möglichkeit, Antippen meldet den Wert', async () => {
    const onSelect = jest.fn();
    await render(
      ui(
        <Segments
          label="Zeitraum"
          options={[
            { value: 'month', label: 'Monatlich' },
            { value: 'year', label: 'Jährlich' },
          ]}
          selected="year"
          onSelect={onSelect}
        />,
      ),
    );
    expect(screen.getByLabelText('Zeitraum')).toBeTruthy();
    expect(checked('Jährlich').selected).toBe(true);
    expect(checked('Monatlich').selected).toBe(false);
    await fireEvent.press(screen.getByRole('button', { name: 'Monatlich' }));
    expect(onSelect).toHaveBeenCalledWith('month');
  });
});

describe('Auswahl für den Lernpfad', () => {
  const filter = (levels: readonly number[], selectedLevel: 1 | 2 | null = null) =>
    ui(
      <PathFilter
        areas={catalogue.areas}
        selectedArea={null}
        levels={levels}
        selectedLevel={selectedLevel}
      />,
    );

  it('schaltet zwischen allen Stufen und einer einzelnen um', async () => {
    const view = await render(filter([1, 2]));
    expect(checked('Alle Stufen').selected).toBe(true);
    await fireEvent.press(screen.getByRole('button', { name: 'Stufe 2' }));
    expect(useLearningState.getState().level).toBe(2);
    await view.rerender(filter([1, 2], 2));
    expect(checked('Stufe 2').selected).toBe(true);
    await fireEvent.press(screen.getByRole('button', { name: 'Alle Stufen' }));
    expect(useLearningState.getState().level).toBeNull();
  });

  it('bei nur einer Stufe gibt es nichts umzuschalten', async () => {
    await render(filter([1]));
    expect(screen.queryByRole('button', { name: 'Alle Stufen' })).toBeNull();
    expect(screen.getByRole('radio', { name: 'Alle Bereiche' })).toBeTruthy();
  });
});

describe('Listen und Angaben', () => {
  it('eine Zeile nennt Bezeichnung und Wert zusammen', async () => {
    const onPress = jest.fn();
    await render(ui(<ListItem label="Sprache" value="Wie das Gerät" onPress={onPress} />));
    await fireEvent.press(screen.getByRole('button', { name: 'Sprache, Wie das Gerät' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('leere Angaben erscheinen nicht in der Übersicht zum Prüfen', async () => {
    await render(
      ui(
        <SummaryRows
          rows={[
            ['Name', 'Ada'],
            ['Kundennummer', ''],
          ]}
        />,
      ),
    );
    expect(screen.getByText('Ada')).toBeTruthy();
    expect(screen.queryByText('Kundennummer')).toBeNull();
  });
});

describe('Stand im Durchgang', () => {
  const full = createKnowledgeSession(7);
  const session = { ...full, items: full.items.slice(0, 4) };

  it('meldet den Anteil und nennt den Zähler', async () => {
    await render(
      ui(
        <TaskProgress
          session={{ ...session, index: 1, skipped: [0] }}
          label="Fortschritt"
          text="Aufgabe 2 von 4"
          note="Aktueller Stoff"
        />,
      ),
    );
    expect(
      screen.getByRole('progressbar', {
        name: 'Fortschritt',
        value: { now: 25, text: 'Aufgabe 2 von 4' },
      }),
    ).toBeTruthy();
    expect(screen.getByText('Aktueller Stoff')).toBeTruthy();
  });

  it('der Rückblick nennt das Ergebnis im Text, nicht nur als Notenbild', async () => {
    await render(
      ui(<RoundRecap session={session} label="Rückblick" text="3 von 4 Aufgaben gelöst" />),
    );
    expect(screen.getByText('3 von 4 Aufgaben gelöst')).toBeTruthy();
  });
});

it('eine unterbrochene Runde zeigt, wie es weitergeht', async () => {
  const onPress = jest.fn();
  await render(
    ui(
      <RestStage
        title="Deine Lektion wartet"
        text="Aufgabe 3 von 8"
        progress={0.3}
        action={<Button variant="hero" label="Lektion fortsetzen" onPress={onPress} />}
      />,
    ),
  );
  expect(screen.getByRole('heading', { name: 'Deine Lektion wartet' })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Lektion fortsetzen' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});
