import type { Session } from '@supabase/supabase-js';
import { randomUUID } from 'expo-crypto';
import type { TutorRequest, TutorStreamEvent } from '@harmonia/content';
import { parseScore, scoreTimeline } from '@harmonia/notation';
import { UiProvider } from '@harmonia/ui/native';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { useAuthState } from '@/auth';
import { i18n } from '@/i18n';
import { useSettings } from '@/state/settings';
import { TutorScreen } from '@/components/tutor-screen';
import { tutorTransport } from '@/tutor/client';
import { tutorExchanges } from '@/tutor/exchanges';
import { TutorError } from '@/tutor/transport';
import {
  newTutorConversation,
  openTaskTutor,
  resetTutor,
  useTutor,
  sendTutor,
  stopTutor,
} from '@/tutor/state';
import {
  answerLabel,
  createFreePracticeSession,
  exercisePrompt,
  expectedAnswer,
  PRACTICE_SETS,
} from '@harmonia/exercises';

jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageCode: 'de', regionCode: 'DE' }],
}));
jest.mock('expo-crypto', () => ({
  randomUUID: jest.fn(() => '00000000-0000-4000-8000-000000000001'),
}));
const mockPlay = jest.fn(() => Promise.resolve());
jest.mock('@/components/use-exercise-playback', () => ({
  useExercisePlayback: () => ({
    playing: false,
    startedAt: null,
    error: false,
    play: mockPlay,
    stop: jest.fn(),
  }),
}));
const actorA = 'aaaaaaaa-0000-4000-8000-aaaaaaaaaaaa',
  actorB = 'bbbbbbbb-0000-4000-8000-bbbbbbbbbbbb';
const account = {
  day: '2026-10-14',
  resetAt: '2026-10-15T00:00:00+00:00',
  tier: 'premium',
  requestsUsed: 0,
  requestsLimit: 30,
  requestsRemaining: 30,
  availability: 'available',
  simulation: true,
};
const scope = {
  locale: 'de' as const,
  noteNaming: 'de' as const,
  mode: 'chat' as const,
  hintLevel: null,
  context: null,
};
const date = '2026-10-14T10:00:00Z';
const proof = {
  id: 'cccccccc-0000-4000-8000-cccccccccccc',
  issuedAt: 1_800_000_000_000,
  expiresAt: 1_800_001_800_000,
  signature: 'a'.repeat(64),
};
function signIn(id = actorA) {
  const session = { access_token: 'test-only-token', user: { id, is_anonymous: false } } as Session;
  useAuthState.setState({ session, ready: true, error: false });
}
function view() {
  return renderRouter(
    { tutor: () => <TutorScreen />, account: () => null, index: () => null },
    {
      initialUrl: '/tutor',
      wrapper: ({ children }) => <UiProvider scheme="light">{children}</UiProvider>,
    },
  );
}
let json: jest.SpyInstance, stream: jest.SpyInstance;
beforeEach(() => {
  jest.mocked(randomUUID).mockReset().mockReturnValue('00000000-0000-4000-8000-000000000001');
  useAuthState.setState({ session: null, ready: true, error: false });
  resetTutor();
  useSettings.setState({ locale: null });
  void i18n.changeLanguage('de');
  mockPlay.mockClear();
  json = jest.spyOn(tutorTransport, 'json').mockImplementation((path) =>
    Promise.resolve(
      path === '?view=status'
        ? account
        : path === '?view=attempt'
          ? { proof }
          : path === ''
            ? { conversations: [], next: null }
            : {
                conversation: {
                  id: useTutor.getState().conversationId,
                  context: scope,
                  created_at: date,
                  updated_at: date,
                },
                messages: [],
                next: null,
                older: null,
              },
    ),
  );
  stream = jest.spyOn(tutorTransport, 'stream').mockResolvedValue(undefined);
});
afterEach(() => {
  resetTutor();
  jest.restoreAllMocks();
});
it('zeigt KI-Kennzeichnung, Premium und Kontoaufruf für Gäste ohne API-Zugriff', async () => {
  await view();
  expect(screen.getByText(/Du sprichst mit einer KI/)).toBeTruthy();
  expect(screen.getByText(/Melde dich mit deinem Konto/)).toBeTruthy();
  expect(screen.getByText('Zum Konto')).toBeTruthy();
  expect(screen.queryByTestId('tutor-question')).toBeNull();
  expect(json).not.toHaveBeenCalled();
});
it('zeigt serverseitiges Kontingent und sperrt neue Anfragen bei aufgebrauchtem Budget', async () => {
  signIn();
  json.mockResolvedValue({ ...account, requestsRemaining: 0, availability: 'quota' });
  await view();
  await waitFor(() => {
    expect(screen.getByText('Heute noch 0 von 30 Fragen')).toBeTruthy();
  });
  await fireEvent.changeText(screen.getByTestId('tutor-question'), 'Eine Frage');
  expect(screen.getByRole('button', { name: 'Frage senden' })).toBeDisabled();
  expect(screen.getByText(/Dein Tageskontingent ist aufgebraucht/)).toBeTruthy();
  expect(stream).not.toHaveBeenCalled();
});
it('zeigt eine abgeschlossene Antwort ohne Quellen mit dem vorhandenen Hinweis', async () => {
  signIn();
  const question = 'Wie lange muss Reis kochen?';
  const text = 'Der Reis ist nach etwa 15 Minuten gar.';
  const defaultJson = json.getMockImplementation() as
    ((path: string) => Promise<unknown>) | undefined;
  json.mockImplementation((path: string) => {
    if (!path.includes('&after=')) return defaultJson?.(path);
    return Promise.resolve({
      conversation: {
        id: useTutor.getState().conversationId,
        context: scope,
        created_at: date,
        updated_at: date,
      },
      messages: [
        { id: 1, role: 'user', content: { text: question }, created_at: date },
        {
          id: 2,
          role: 'assistant',
          content: {
            text,
            examples: [],
            errors: ['no_library_source'],
            citations: [],
            sourceState: 'no_source',
            status: 'complete',
          },
          created_at: date,
        },
      ],
      next: null,
      older: null,
    });
  });
  stream.mockImplementation(
    (_request: TutorRequest, _signal: AbortSignal, emit: (event: TutorStreamEvent) => void) => {
      emit({
        type: 'knowledge',
        state: 'empty',
        count: 0,
        snapshot: 'a'.repeat(64),
        preview: true,
      });
      emit({ type: 'text', text });
      emit({ type: 'notice', code: 'no_library_source' });
      emit({ type: 'done', status: 'complete', replay: false });
      return Promise.resolve();
    },
  );
  await view();
  await waitFor(() => {
    expect(screen.getByText('Heute noch 30 von 30 Fragen')).toBeTruthy();
  });
  await fireEvent.changeText(screen.getByTestId('tutor-question'), question);
  await fireEvent.press(screen.getByRole('button', { name: 'Frage senden' }));
  await waitFor(() => {
    expect(useTutor.getState().messages).toHaveLength(2);
    expect(screen.getByText(i18n.t('tutor.noSource'))).toBeTruthy();
  });
  expect(screen.getByText(text)).toBeTruthy();
  expect(screen.queryByText(i18n.t('tutor.sources'))).toBeNull();
});
it('zeigt Teiltext während des Streams und ruft nach Abbruch dieselbe Anfrage erneut ab', async () => {
  signIn();
  let release: (() => void) | undefined;
  const requests: TutorRequest[] = [];
  stream.mockImplementation(
    async (
      request: TutorRequest,
      _signal: AbortSignal,
      emit: (event: TutorStreamEvent) => void,
    ) => {
      requests.push(request);
      emit({
        type: 'meta',
        id: request.id,
        conversationId: request.conversationId,
        promptVersion: 2,
        toolVersion: 1,
        simulation: true,
      });
      emit({ type: 'text', text: 'Empfangener Teil' });
      if (requests.length === 1) {
        await new Promise<void>((resolve) => {
          release = resolve;
        });
        throw new TutorError('interrupted');
      }
      emit({ type: 'done', status: 'complete', replay: true });
    },
  );
  await view();
  await waitFor(() => {
    expect(screen.getByText('Heute noch 30 von 30 Fragen')).toBeTruthy();
  });
  await fireEvent.changeText(screen.getByTestId('tutor-question'), 'Meine Frage');
  await fireEvent.press(screen.getByRole('button', { name: 'Frage senden' }));
  await waitFor(() => {
    expect(screen.getByText('Empfangener Teil')).toBeTruthy();
  });
  expect(screen.getByRole('button', { name: 'Antwort stoppen' })).toBeTruthy();
  await act(() => {
    if (!release) throw new Error('Stream fixture');
    release();
  });
  await waitFor(() => {
    expect(screen.getByText('Dieselbe Antwort erneut abrufen')).toBeTruthy();
  });
  await fireEvent.press(screen.getByText('Dieselbe Antwort erneut abrufen'));
  await waitFor(() => {
    expect(requests).toHaveLength(2);
  });
  expect(requests[1]).toEqual(requests[0]);
});
it('löscht Antworten und Eingabe sofort beim Kontowechsel und verwirft verspätete Pakete', async () => {
  signIn();
  let emitLater: ((event: TutorStreamEvent) => void) | undefined, finish: (() => void) | undefined;
  stream.mockImplementation(
    async (
      _request: TutorRequest,
      _signal: AbortSignal,
      emit: (event: TutorStreamEvent) => void,
    ) => {
      emitLater = emit;
      emit({ type: 'text', text: 'Privat für A' });
      await new Promise<void>((resolve) => {
        finish = resolve;
      });
    },
  );
  await view();
  await waitFor(() => {
    expect(screen.getByText('Heute noch 30 von 30 Fragen')).toBeTruthy();
  });
  await fireEvent.changeText(screen.getByTestId('tutor-question'), 'Private Frage A');
  await fireEvent.press(screen.getByRole('button', { name: 'Frage senden' }));
  await waitFor(() => {
    expect(screen.getByText('Privat für A')).toBeTruthy();
  });
  await act(() => {
    signIn(actorB);
    emitLater?.({ type: 'text', text: 'Spätes Paket A' });
    finish?.();
  });
  expect(screen.queryByText('Privat für A')).toBeNull();
  expect(screen.queryByText('Private Frage A')).toBeNull();
  expect(screen.queryByText(/Spätes Paket A/)).toBeNull();
  expect(useTutor.getState().messages).toHaveLength(0);
});
it('öffnet gespeicherte Antworten mit Beispiel, meldet sie und löscht das Gespräch erst nach Bestätigung', async () => {
  signIn();
  const conversationId = '33333333-0000-4000-8000-333333333333';
  const source = 'treble | 4/4 | C4/1',
    score = parseScore(source);
  const conversation = {
    id: conversationId,
    context: scope,
    question: 'Wie heißt dieser Ton?',
    created_at: date,
    updated_at: date,
  };
  json.mockImplementation((path: string, method?: string, body?: unknown) => {
    if (path === '?view=status') return Promise.resolve(account);
    if (method === 'DELETE') return Promise.resolve(null);
    if (path === '?view=report') {
      const report = body as { id: string };
      return Promise.resolve({ accepted: report.id });
    }
    if (path === '') return Promise.resolve({ conversations: [conversation], next: null });
    return Promise.resolve({
      conversation,
      messages: [
        { id: 1, role: 'user', content: { text: 'Meine Frage' }, created_at: date },
        {
          id: 2,
          role: 'assistant',
          content: {
            text: 'Gespeicherte Erklärung',
            examples: [
              {
                id: 'example_1',
                example: { source, bpm: 120, score, timeline: scoreTimeline(score, { bpm: 120 }) },
              },
            ],
            errors: [],
            status: 'complete',
            simulation: true,
          },
          created_at: date,
        },
      ],
      next: null,
      older: null,
    });
  });
  await view();
  await fireEvent.changeText(
    screen.getByTestId('tutor-question'),
    'Ungesendeter Text aus anderem Gespräch',
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Gespräche ansehen' }));
  await waitFor(() => {
    expect(screen.getByText('Wie heißt dieser Ton?')).toBeTruthy();
  });
  await fireEvent.press(screen.getByText('Wie heißt dieser Ton?'));
  await waitFor(() => {
    expect(screen.getByText('Gespeicherte Erklärung')).toBeTruthy();
  });
  expect(screen.getByText('Geprüftes Notenbeispiel')).toBeTruthy();
  expect(screen.getByTestId('tutor-question').props['value']).toBe('');
  expect(mockPlay).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText('Klangbeispiel'));
  expect(mockPlay).toHaveBeenCalledTimes(1);
  await fireEvent.press(screen.getByText('KI-Antwort melden'));
  await fireEvent.changeText(
    screen.getByLabelText('Was sollte verbessert werden?'),
    'Bitte prüfen',
  );
  await fireEvent.press(screen.getByText('Meldung senden'));
  await waitFor(() => {
    expect(screen.getByText('Deine Meldung wurde gespeichert. Danke.')).toBeTruthy();
  });
  expect(json).toHaveBeenCalledWith(
    '?view=report',
    'POST',
    expect.objectContaining({ conversationId, messageId: 2, message: 'Bitte prüfen' }),
  );
  await fireEvent.press(screen.getByText('Abbrechen'));
  await waitFor(() => {
    expect(screen.getByRole('button', { name: 'Gespräche ansehen' })).toBeTruthy();
  });
  await fireEvent.press(screen.getByRole('button', { name: 'Gespräche ansehen' }));
  const remove = { name: /^Gespräch löschen: Wie heißt dieser Ton\?, 14\. Oktober/ };
  await waitFor(() => {
    expect(screen.getByRole('button', remove)).toBeTruthy();
  });
  await fireEvent.press(screen.getByRole('button', remove));
  expect(json.mock.calls.filter((call: unknown[]) => call[1] === 'DELETE')).toHaveLength(0);
  await fireEvent.press(screen.getByText('Dauerhaft löschen'));
  await waitFor(() => {
    expect(screen.queryByText('Gespeicherte Erklärung')).toBeNull();
  });
  // Danach beginnt gleich ein neues Gespräch, das Feld bleibt benutzbar.
  expect(useTutor.getState().scope).toMatchObject({ mode: 'chat', context: null });
  expect(useTutor.getState().conversations).toHaveLength(0);
  expect(screen.getByText('Was möchtest du wissen?')).toBeTruthy();
});
it('zeigt Gästen ein vorbereitetes, hörbares Beispiel ohne Anfrage an die KI', async () => {
  await view();
  expect(screen.getByText(/Dieses Gespräch haben wir vorbereitet/)).toBeTruthy();
  expect(screen.getByText('Geprüftes Notenbeispiel')).toBeTruthy();
  expect(screen.queryByText('KI-Antwort melden')).toBeNull();
  await fireEvent.press(screen.getByText('Klangbeispiel'));
  expect(mockPlay).toHaveBeenCalledTimes(1);
  expect(json).not.toHaveBeenCalled();
  expect(stream).not.toHaveBeenCalled();
});
it('übernimmt einen Vorschlag in das Feld, ohne ihn zu senden', async () => {
  signIn();
  await view();
  await waitFor(() => {
    expect(screen.getByTestId('tutor-question')).toBeTruthy();
  });
  await fireEvent.press(screen.getByRole('button', { name: 'Wie bestimme ich ein Intervall?' }));
  expect(screen.getByTestId('tutor-question').props['value']).toBe(
    'Wie bestimme ich ein Intervall?',
  );
  expect(stream).not.toHaveBeenCalled();
});
it('lässt beim Scheitern der Gesprächsliste weiter fragen und lädt sie auf Wunsch neu', async () => {
  signIn();
  const usual = json.getMockImplementation() as (path: string) => Promise<unknown>;
  let lists = 0;
  json.mockImplementation((path: string) =>
    path === '' && ++lists === 1 ? Promise.reject(new TutorError('network')) : usual(path),
  );
  await view();
  await waitFor(() => {
    expect(screen.getByTestId('tutor-question')).toBeTruthy();
  });
  await fireEvent.changeText(screen.getByTestId('tutor-question'), 'Eine Frage');
  await fireEvent.press(screen.getByRole('button', { name: 'Gespräche ansehen' }));
  await waitFor(() => {
    expect(screen.getByText('Deine Gespräche konnten nicht geladen werden.')).toBeTruthy();
  });
  expect(screen.getByTestId('tutor-question').props['value']).toBe('Eine Frage');
  await fireEvent.press(screen.getByText('Erneut versuchen'));
  await waitFor(() => {
    expect(screen.getByText('Noch keine gespeicherten Gespräche.')).toBeTruthy();
  });
  await fireEvent.press(screen.getByRole('button', { name: 'Schließen' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Frage senden' }));
  await waitFor(() => {
    expect(stream).toHaveBeenCalledTimes(1);
  });
});
it('lässt ohne Abo alte Gespräche lesen, aber keine neuen Fragen stellen', async () => {
  signIn();
  const id = '44444444-0000-4000-8000-444444444444';
  const conversation = { id, context: scope, created_at: date, updated_at: date };
  json.mockImplementation((path: string) =>
    Promise.resolve(
      path === '?view=status'
        ? {
            ...account,
            tier: 'free',
            requestsLimit: 0,
            requestsRemaining: 0,
            availability: 'subscription',
          }
        : path === ''
          ? { conversations: [conversation], next: null }
          : {
              conversation,
              messages: [
                { id: 1, role: 'user', content: { text: 'Alte Frage' }, created_at: date },
              ],
              next: null,
              older: null,
            },
    ),
  );
  await view();
  await waitFor(() => {
    expect(screen.getByText('Frag nach, bis es klar ist')).toBeTruthy();
  });
  await fireEvent.press(screen.getByRole('button', { name: 'Gespräche ansehen' }));
  await waitFor(() => {
    expect(screen.getByText('Freie Frage')).toBeTruthy();
  });
  await fireEvent.press(screen.getByText('Freie Frage'));
  await waitFor(() => {
    expect(screen.getByText('Alte Frage')).toBeTruthy();
  });
  expect(screen.getByText(/Deine bisherigen Gespräche bleiben lesbar/)).toBeTruthy();
  expect(screen.getByText('Abos vergleichen')).toBeTruthy();
  expect(screen.queryByTestId('tutor-question')).toBeNull();
});
it('ordnet Antworten ihrer Frage zu, auch wenn die Frage auf einer älteren Seite steht', () => {
  const answer = { text: 'Antwort', examples: [], errors: [], status: 'complete' as const };
  const ask = (id: number, text: string) =>
    ({ id, role: 'user', content: { text }, created_at: date }) as const;
  const reply = (id: number) =>
    ({ id, role: 'assistant', content: answer, created_at: date }) as const;
  expect(tutorExchanges([reply(2), ask(3, 'A'), reply(4), ask(5, 'B')])).toEqual([
    { question: null, answer, answerId: 2 },
    { question: 'A', answer, answerId: 4 },
    { question: 'B', answer: null, answerId: null },
  ]);
});
it('behält den kanonischen Aufgabenkontext samt Hinweisstufe bei Rückfragen', async () => {
  signIn();
  const source = {
    kind: 'practice' as const,
    set: 'pitch' as const,
    contentVersion: 1 as const,
    seed: 'original-seed',
    index: 0,
  };
  openTaskTutor(
    { ...scope, mode: 'hint', hintLevel: 2, context: { source, answer: null, checked: false } },
    'Ursprüngliche Aufgabe',
  );
  newTutorConversation('de'); // Kein Vermischen mit einem freien Dialog.
  openTaskTutor(
    { ...scope, mode: 'hint', hintLevel: 2, context: { source, answer: null, checked: false } },
    'Ursprüngliche Aufgabe',
  );
  await view();
  await waitFor(() => {
    expect(screen.getByText('Heute noch 30 von 30 Fragen')).toBeTruthy();
  });
  await fireEvent.press(screen.getByText('KI-Hinweis anfordern'));
  await waitFor(() => {
    expect(stream).toHaveBeenCalled();
  });
  const calls = stream.mock.calls as unknown[][];
  expect(calls[0]?.[0]).toMatchObject({
    mode: 'hint',
    hintLevel: 2,
    context: { source, answer: null, checked: false },
  });
});
it('zeigt englische Oberfläche mit gleicher KI- und Premium-Kennzeichnung', async () => {
  useSettings.setState({ locale: 'en-GB' });
  await view();
  expect(screen.getByText(/You are talking to an AI/)).toBeTruthy();
  expect(screen.getByText('Practise freely')).toBeTruthy();
});

function auralTask() {
  const seed = 'tutor-visibility';
  for (const set of PRACTICE_SETS.filter((entry) => entry !== 'harmony')) {
    const items = createFreePracticeSession(set, seed).items;
    const index = items.findIndex((item) => item.type === 'INTERVAL_IDENTIFY_AURAL');
    const item = items[index];
    if (item)
      return {
        item,
        source: { kind: 'practice' as const, set, contentVersion: 1 as const, seed, index },
      };
  }
  throw new Error('Missing aural fixture');
}

for (const mode of ['hint', 'chat'] as const) {
  it(`${mode}: zeigt trotz checked=true kein verstecktes Hör-Notenbild`, async () => {
    signIn();
    const { item, source } = auralTask();
    openTaskTutor(
      {
        ...scope,
        mode,
        hintLevel: mode === 'hint' ? 2 : null,
        context: { source, answer: expectedAnswer(item), checked: true },
      },
      'Aufgabenfrage',
    );
    await view();
    await waitFor(() => {
      expect(screen.getByText('Heute noch 30 von 30 Fragen')).toBeTruthy();
    });
    expect(screen.getByText(exercisePrompt(item, 'de'))).toBeTruthy();
    expect(screen.queryByTestId('tutor-original-score')).toBeNull();
    expect(screen.queryByText(/^Deine Antwort:/)).toBeNull();
  });
}

it('holt vor der Erklärung einen Servernachweis, unabhängig vom checked-Flag', async () => {
  signIn();
  const { item, source } = auralTask();
  const answer = expectedAnswer(item);
  openTaskTutor(
    { ...scope, mode: 'explain', context: { source, answer, checked: false } },
    'Aufgabenfrage',
  );
  await view();
  await waitFor(() => {
    expect(screen.getByText('Heute noch 30 von 30 Fragen')).toBeTruthy();
  });
  expect(screen.getByTestId('tutor-original-score')).toBeTruthy();
  expect(screen.getByText(`Deine Antwort: ${answerLabel(item, answer, 'de')}`)).toBeTruthy();
  await fireEvent.press(screen.getByText(i18n.t('tutor.taskSend_explain')));
  await waitFor(() => {
    expect(stream).toHaveBeenCalled();
  });
  const calls = stream.mock.calls as unknown[][];
  expect(calls[0]?.[0]).toMatchObject({
    mode: 'explain',
    context: { source, answer, checked: false },
    attemptProof: proof,
  });
  expect(json).toHaveBeenCalledWith(
    '?view=attempt',
    'POST',
    { source, answer },
    expect.any(AbortSignal),
  );
});

it.each(['explain', 'solution'] as const)(
  '%s: kein Modellaufruf bei abgewiesenem Nachweis',
  async (mode) => {
    signIn();
    const { source, item } = auralTask();
    openTaskTutor(
      { ...scope, mode, context: { source, answer: expectedAnswer(item), checked: true } },
      'Aufgabe',
    );
    json.mockRejectedValue(new TutorError('attempt_invalid'));
    await sendTutor('Warum?');
    expect(stream).not.toHaveBeenCalled();
    expect(useTutor.getState()).toMatchObject({ sending: false, error: 'attempt_invalid' });
  },
);
it('verifiziert Wiederholungen mit derselben Anfrage und demselben Nachweis', async () => {
  signIn();
  const { source, item } = auralTask();
  openTaskTutor(
    { ...scope, mode: 'explain', context: { source, answer: expectedAnswer(item), checked: true } },
    'Aufgabe',
  );
  stream.mockRejectedValue(new TutorError('interrupted'));
  await sendTutor('Warum?');
  const calls = stream.mock.calls as unknown[][];
  const first = calls[0]?.[0];
  await sendTutor('', true);
  expect(calls[1]?.[0]).toEqual(first);
  expect(json.mock.calls.filter((call: unknown[]) => call[0] === '?view=attempt')).toHaveLength(1);
});
it('entsperrt nach abgelaufenem Nachweis eine neue Anfrage mit neuer Prüfung', async () => {
  signIn();
  const { source, item } = auralTask();
  openTaskTutor(
    { ...scope, mode: 'explain', context: { source, answer: expectedAnswer(item), checked: true } },
    'Aufgabe',
  );
  // The global screen fixture always returns the same UUID; model distinct sends here.
  jest
    .mocked(randomUUID)
    .mockReturnValueOnce('11111111-1111-4111-8111-111111111111')
    .mockReturnValueOnce('22222222-2222-4222-8222-222222222222');
  stream.mockRejectedValueOnce(new TutorError('attempt_expired'));
  await sendTutor('Warum?');
  expect(useTutor.getState()).toMatchObject({
    sending: false,
    retry: null,
    current: null,
    error: 'attempt_expired',
  });
  await sendTutor('Noch einmal bitte');
  const calls = stream.mock.calls as unknown[][];
  const first = calls[0]?.[0] as TutorRequest;
  const second = calls[1]?.[0] as TutorRequest;
  expect(second.id).not.toEqual(first.id);
  expect(json.mock.calls.filter((call: unknown[]) => call[0] === '?view=attempt')).toHaveLength(2);
});
it.each(['switch', 'stop'] as const)(
  'kein später Modellaufruf nach %s während der Nachweisprüfung',
  async (change) => {
    signIn();
    const { source, item } = auralTask();
    openTaskTutor(
      {
        ...scope,
        mode: 'explain',
        context: { source, answer: expectedAnswer(item), checked: true },
      },
      'Aufgabe',
    );
    let finish: ((value: unknown) => void) | undefined;
    json.mockImplementation((path) =>
      path === '?view=attempt'
        ? new Promise((resolve) => {
            finish = resolve;
          })
        : Promise.resolve(account),
    );
    const pending = sendTutor('Warum?');
    expect(finish).toBeDefined();
    if (change === 'switch') signIn(actorB);
    else stopTutor();
    finish?.({ proof });
    await pending;
    expect(stream).not.toHaveBeenCalled();
    expect(useTutor.getState().sending).toBe(false);
  },
);
it('fängt alte Lösungsdialoge ohne geprüfte Antwort ab und weist fehlerhafte Nachweise zurück', async () => {
  signIn();
  const { source, item } = auralTask();
  openTaskTutor(
    { ...scope, mode: 'solution', context: { source, answer: null, checked: true } },
    'Aufgabe',
  );
  await sendTutor('Lösung');
  expect(useTutor.getState().error).toBe('attempt_required');
  expect(json.mock.calls.filter((call: unknown[]) => call[0] === '?view=attempt')).toHaveLength(0);
  openTaskTutor(
    { ...scope, mode: 'explain', context: { source, answer: expectedAnswer(item), checked: true } },
    'Aufgabe',
  );
  json.mockResolvedValue({ proof: { ...proof, signature: 'forged' } });
  await sendTutor('Warum?');
  expect(useTutor.getState().error).toBe('protocol');
  expect(stream).not.toHaveBeenCalled();
});
