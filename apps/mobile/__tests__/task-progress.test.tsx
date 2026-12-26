import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ExerciseSession } from '@harmonia/exercises';
import {
  answerSession,
  createRng,
  createSession,
  currentItem,
  expectedAnswer,
  generateExercise,
  nextExercise,
} from '@harmonia/exercises';
import { UiProvider } from '@harmonia/ui/native';
import { TaskProgress } from '@/components/task-progress';

const rng = createRng('fortschritt');
const start = createSession(
  Array.from({ length: 4 }, () =>
    generateExercise({ type: 'NOTE_NAME', params: { clefs: ['treble'] } }, rng),
  ),
);
/** Die erste Aufgabe richtig oder falsch beantwortet, die zweite ist dran. */
function answered(correct: boolean): ExerciseSession {
  const item = currentItem(start);
  if (item?.type !== 'NOTE_NAME') throw new Error('Aufgabe fehlt');
  const answer = item.choices.find((choice) => (choice === expectedAnswer(item)) === correct);
  const next = answerSession(start, answer ?? '');
  expect(next.result?.correct).toBe(correct);
  return nextExercise(next);
}

async function drawing(session: ExerciseSession, resultsHidden?: boolean) {
  const view = await render(
    <UiProvider scheme="light">
      <TaskProgress
        session={session}
        resultsHidden={resultsHidden}
        label="Fortschritt"
        text="Aufgabe 2 von 4"
      />
    </UiProvider>,
  );
  // Die Noten entstehen erst, wenn die Breite bekannt ist.
  await fireEvent(screen.getByRole('progressbar'), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 350, height: 48 } },
  });
  const drawn = JSON.stringify(screen.toJSON());
  await view.unmount();
  return drawn;
}

describe('Fortschritt als Melodie', () => {
  it('zeigt beim Üben, welche Aufgabe noch nicht saß', async () => {
    expect(await drawing(answered(false))).not.toBe(await drawing(answered(true)));
  });

  it('verrät in einer Prüfung nicht, ob eine Antwort stimmt', async () => {
    const wrong = await drawing(answered(false), true);
    expect(wrong).toBe(await drawing(answered(true), true));
    // Der Stand selbst bleibt sichtbar: beantwortet sieht anders aus als offen.
    expect(wrong).not.toBe(await drawing(start, true));
  });
});
