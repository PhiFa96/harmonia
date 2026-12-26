import { UiProvider } from '@harmonia/ui/native';
import { render, screen } from '@testing-library/react-native';

import { PromptText, splitPrompt } from '@/components/prompt-text';

describe('splitPrompt', () => {
  it('trennt die Frage von der Angabe danach', () => {
    expect(splitPrompt('Wie heißt diese Note? Wähle den Namen ohne Oktavlage.')).toEqual({
      before: '',
      question: 'Wie heißt diese Note?',
      after: 'Wähle den Namen ohne Oktavlage.',
    });
  });

  it('stellt Angaben vor der Frage voran', () => {
    expect(splitPrompt('Du hörst zuerst C. Danach folgt ein Akkord. Welcher ist es?')).toEqual({
      before: 'Du hörst zuerst C. Danach folgt ein Akkord.',
      question: 'Welcher ist es?',
      after: '',
    });
  });

  it('ohne Fragezeichen steht der erste Satz groß', () => {
    expect(splitPrompt('Setze die Note auf die Linie. Die Oktave zählt mit.')).toEqual({
      before: '',
      question: 'Setze die Note auf die Linie.',
      after: 'Die Oktave zählt mit.',
    });
  });

  it('lässt einen einzelnen Satz ganz', () => {
    expect(splitPrompt('Tippe den Rhythmus mit')).toEqual({
      before: '',
      question: 'Tippe den Rhythmus mit',
      after: '',
    });
  });

  for (const sentence of [
    'Welche Note liegt auf der 5. Linie von unten?',
    'Welche Taktart passt, z. B. Drei-Viertel-Takt?',
    'Welcher Akkord gehört zu Nr. 2 im Beispiel?',
    'Which note, e.g. D, sits on the 2nd line?',
  ])
    it(`trennt nicht mitten im Satz: ${sentence}`, () => {
      expect(splitPrompt(sentence)).toEqual({ before: '', question: sentence, after: '' });
    });

  it('verliert keinen Text', () => {
    const prompt = 'Der Takt hat 4 Schläge. Was fehlt? Eine Viertel. Oder eine Halbe?';
    const { before, question, after } = splitPrompt(prompt);
    expect([before, question, after].filter(Boolean).join(' ')).toBe(prompt);
  });
});

describe('PromptText', () => {
  it('bleibt für den Screenreader eine Überschrift mit dem ganzen Aufgabentext', async () => {
    const prompt = 'Wie heißt diese Note? Wähle den Namen ohne Oktavlage.';
    await render(
      <UiProvider scheme="light" reduceMotion haptics={false}>
        <PromptText>{prompt}</PromptText>
      </UiProvider>,
    );
    expect(screen.getAllByRole('heading')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: prompt })).toBeTruthy();
    expect(screen.getByText('Wie heißt diese Note?')).toBeTruthy();
    expect(screen.getByText('Wähle den Namen ohne Oktavlage.')).toBeTruthy();
  });
});
