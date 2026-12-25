import {
  createRng,
  dictationAnswerId,
  dictationInputValues,
  evaluateExercise,
  expectedAnswer,
  generateDictation,
} from '@harmonia/exercises';
import type { DictationItem } from '@harmonia/exercises';
import { UiProvider } from '@harmonia/ui/native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type * as ReactModule from 'react';
import type { ComponentProps } from 'react';

import { DictationAnswerInput } from '@/components/dictation-answer-input';
import { i18n } from '@/i18n';
import { useSettings } from '@/state/settings';

jest.mock('expo-router', () => ({
  useFocusEffect: (effect: () => undefined | (() => void)) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- Attrappe braucht React erst hier
    (require('react') as typeof ReactModule).useEffect(effect, [effect]);
  },
}));

const rhythm = generateDictation({ level: 1 }, createRng(3), 'RHYTHM_DICTATION');
const melody = generateDictation({ level: 1 }, createRng(3), 'MELODY_DICTATION');

async function show(
  item: DictationItem,
  props: Partial<ComponentProps<typeof DictationAnswerInput>>,
) {
  const onSelect = jest.fn<undefined, [string | null]>();
  await render(
    <UiProvider scheme="light">
      <DictationAnswerInput item={item} answer={null} onSelect={onSelect} {...props} />
    </UiProvider>,
  );
  return onSelect;
}

beforeEach(async () => {
  useSettings.setState({ locale: 'de' });
  await i18n.changeLanguage('de');
});

it('setzt mit jeder Taste die nächste Note und nimmt die letzte wieder weg', async () => {
  const onSelect = await show(rhythm, { answer: 'dictation:quarter' });
  expect(screen.getByText(`1 von ${String(rhythm.pitches.length)} Noten gesetzt`)).toBeTruthy();
  expect(screen.getByRole('img', { name: 'Deine Noten: Viertelnote' })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'halbe Note' }));
  expect(onSelect).toHaveBeenLastCalledWith('dictation:quarter,half');
  await fireEvent.press(screen.getByRole('button', { name: 'Letzte Note entfernen' }));
  expect(onSelect).toHaveBeenLastCalledWith(null);
});

it('nimmt keine Note mehr an, wenn alle Plätze belegt sind', async () => {
  const onSelect = await show(rhythm, { answer: expectedAnswer(rhythm) });
  expect(screen.getByRole('button', { name: 'halbe Note' })).toBeDisabled();
  await fireEvent.press(screen.getByRole('button', { name: 'halbe Note' }));
  expect(onSelect).not.toHaveBeenCalled();
  expect(
    screen.getByText('Prüfe deine Antwort oder nimm die letzte Note wieder weg.'),
  ).toBeTruthy();
});

it('nennt nach der Wertung zu jeder Note, ob sie stimmt', async () => {
  const values = dictationInputValues(melody, expectedAnswer(melody)) ?? [];
  const answer = dictationAnswerId([...values.slice(0, -1), 'F#4']);
  await show(melody, { answer, result: evaluateExercise(melody, answer) });
  const label = String(screen.getByRole('img', { name: /^Deine Noten/ }).props['aria-label']);
  expect(label.match(/: richtig/g)).toHaveLength(values.length - 1);
  expect(label).toMatch(/fis¹: falsch$/);
  expect(screen.queryByRole('button', { name: 'Letzte Note entfernen' })).toBeNull();
});
