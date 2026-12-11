import { UiProvider } from '@harmonia/ui/native';
import { historyStops } from '@harmonia/content/history-journey';
import { catalogue, knowledgeStages } from '@harmonia/content/authoring';
import {
  knowledgeArticleParts,
  knowledgeArticleHref,
  knowledgeChunkFingerprint,
  resolveKnowledgeArticle,
} from '@harmonia/content';
import { contentTranslator, createHistoryJourneyText } from '@harmonia/i18n';
import { contentMessages } from '@harmonia/i18n/content-messages';
import { createHash } from 'node:crypto';
import { historyJourneyMessages } from '@harmonia/i18n/history-journey';
import { layoutScore, parseScore, scoreTimeline } from '@harmonia/notation';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { digestStringAsync } from 'expo-crypto';
import { router } from 'expo-router';
import { useExercisePlayback } from '@/components/use-exercise-playback';
import HistoryJourneyScreen from '@/app/history-journey';
import { i18n } from '@/i18n';
import { useSettings } from '@/state/settings';

jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageCode: 'de', regionCode: 'DE' }],
}));
jest.mock('@/components/use-exercise-playback', () => ({
  useExercisePlayback: jest.fn(),
}));
jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA256' },
  digestStringAsync: jest.fn(),
}));
beforeEach(async () => {
  useSettings.setState({ locale: 'de', noteNaming: 'auto' });
  await i18n.changeLanguage('de');
  jest.mocked(useExercisePlayback).mockReturnValue({
    playing: false,
    heard: true,
    error: false,
    play: jest.fn(() => Promise.resolve()),
    stop: jest.fn(),
  });
});
jest.mock('@/components/article-example', () => ({
  ArticleExample: () => null,
}));

async function renderJourney() {
  await renderRouter(
    { 'history-journey': HistoryJourneyScreen, index: () => null },
    {
      initialUrl: '/history-journey',
      wrapper: ({ children }) => <UiProvider scheme="light">{children}</UiProvider>,
    },
  );
}

describe.each(['de', 'en-US', 'en-GB'] as const)('%s: requested solutions', (locale) => {
  it.each(historyStops)(
    '$id: distinguishes solution viewing from a correct answer and resets it',
    async (stop) => {
      useSettings.setState({ locale, noteNaming: 'auto' });
      await i18n.changeLanguage(locale);
      await renderJourney();
      const copy = createHistoryJourneyText(locale, historyJourneyMessages)(stop.id);
      const press = async (
        key: 'next' | 'back' | 'check' | 'moreHint' | 'showSolution' | 'nextRevealed' | 'finish',
      ) => {
        await fireEvent.press(screen.getByText(i18n.t(`historyJourney.${key}`)));
      };
      await fireEvent.press(screen.getByText(copy.title));
      await press('next');
      await fireEvent.press(screen.getByText(copy.personaPrompts[0] ?? ''));
      await press('next');
      for (const kind of ['knowledge', 'listening'] as const) {
        const answer = kind === 'knowledge' ? stop.knowledgeAnswer : stop.listeningAnswer;
        const options = copy[`${kind}Options`];
        const hints = copy[`${kind}Hints`];
        const explanation = copy[`${kind}Explanation`];
        const wrong = options.filter((_, index) => index !== answer);
        expect(screen.queryByText(i18n.t('historyJourney.showSolution'))).toBeNull();
        await fireEvent.press(screen.getByText(wrong[0] ?? ''));
        await press('check');
        expect(screen.queryByText(i18n.t('historyJourney.showSolution'))).toBeNull();
        if (kind === 'knowledge') await press('moreHint');
        else {
          await fireEvent.press(screen.getByText(wrong[1] ?? ''));
          await press('check');
        }
        expect(screen.getByText(hints[1] ?? '')).toBeTruthy();
        expect(screen.queryByText(explanation, { exact: false })).toBeNull();
        expect(screen.getByRole('button', { name: i18n.t('historyJourney.next') })).toBeDisabled();
        await press('showSolution');
        expect(screen.getByTestId('history-question-feedback')).toHaveTextContent(
          `${i18n.t('historyJourney.revealed', { answer: options[answer] ?? '' })} ${explanation}`,
        );
        expect(screen.queryByText(i18n.t('historyJourney.correct'), { exact: false })).toBeNull();
        expect(screen.queryByTestId('history-hints')).toBeNull();
        expect(screen.queryByText(i18n.t('historyJourney.skipListening'))).toBeNull();
        for (const option of options)
          expect(screen.getByRole('button', { name: option })).toBeDisabled();
        expect(screen.getByRole('button', { name: i18n.t('historyJourney.check') })).toBeDisabled();
        const selected = (kind === 'knowledge' ? wrong[0] : wrong[1]) ?? '';
        expect(screen.getByTestId('history-chosen-answer')).toHaveTextContent(
          i18n.t('historyJourney.selectedAnswer', { answer: selected }),
        );
        for (const option of options)
          expect(
            screen.getByRole('button', { name: option, selected: option === selected }),
          ).toBeTruthy();
        await press('nextRevealed');
        await press('back');
        expect(screen.queryByTestId('history-question-feedback')).toBeNull();
        expect(screen.queryByTestId('history-hints')).toBeNull();
        expect(screen.queryByText(i18n.t('historyJourney.nextRevealed'))).toBeNull();
        expect(screen.getByRole('button', { name: i18n.t('historyJourney.check') })).toBeDisabled();
        await fireEvent.press(screen.getByText(options[answer] ?? ''));
        await press('check');
        expect(screen.getByTestId('history-question-feedback')).toHaveTextContent(
          `${i18n.t('historyJourney.correct')} ${explanation}`,
        );
        expect(screen.queryByText(i18n.t('historyJourney.showSolution'))).toBeNull();
        await press('next');
      }
      expect(screen.getByText(i18n.t('historyJourney.complete'))).toBeTruthy();
      await press('finish');
      await fireEvent.press(screen.getByText(copy.title));
      expect(screen.getByText(copy.scene)).toBeTruthy();
      expect(screen.queryByTestId('history-question-feedback')).toBeNull();
      expect(screen.queryByTestId('history-chosen-answer')).toBeNull();
    },
  );
});

for (const stop of historyStops) {
  it(`${stop.id}: opens three scripted replies and counts each question once`, async () => {
    await renderJourney();
    const copy = createHistoryJourneyText('de', historyJourneyMessages)(stop.id);
    await fireEvent.press(screen.getByText(copy.title));
    await fireEvent.press(screen.getByText('Weiter'));
    expect(screen.getByText(i18n.t('historyJourney.fictional'))).toBeTruthy();
    expect(screen.getByText(copy.personaName)).toBeTruthy();
    expect(screen.queryByTestId('history-interview-reply')).toBeNull();
    expect(screen.getByRole('button', { name: 'Weiter' })).toBeDisabled();
    for (const index of [0, 1, 2] as const) {
      await fireEvent.press(screen.getByText(copy.personaPrompts[index] ?? ''));
      expect(screen.getByTestId('history-interview-reply')).toHaveTextContent(
        copy.personaReplies[index] ?? '',
      );
      expect(
        screen.getByText(
          i18n.t('historyJourney.interviewProgress', { count: index + 1, total: 3 }),
        ),
      ).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Weiter' })).not.toBeDisabled();
    }
    await fireEvent.press(screen.getByText(copy.personaPrompts[0] ?? ''));
    expect(
      screen.getByText(i18n.t('historyJourney.interviewProgress', { count: 3, total: 3 })),
    ).toBeTruthy();
    await fireEvent.press(screen.getByText('Weiter'));
    expect(screen.getByText(copy.knowledgePrompt)).toBeTruthy();
    await fireEvent.press(screen.getByText('Zurück'));
    expect(screen.queryByTestId('history-interview-reply')).toBeNull();
    expect(screen.getByRole('button', { name: 'Weiter' })).toBeDisabled();
  });
}

it('starts a fresh interview after returning to the scene or choosing another stop', async () => {
  await renderJourney();
  const medieval = createHistoryJourneyText('de', historyJourneyMessages)('medieval');
  const baroque = createHistoryJourneyText('de', historyJourneyMessages)('baroque');
  await fireEvent.press(screen.getByText(medieval.title));
  await fireEvent.press(screen.getByText('Weiter'));
  await fireEvent.press(screen.getByText(medieval.personaPrompts[2] ?? ''));
  await fireEvent.press(screen.getByText('Zurück'));
  await fireEvent.press(screen.getByText('Weiter'));
  expect(screen.queryByTestId('history-interview-reply')).toBeNull();
  expect(
    screen.getByText(i18n.t('historyJourney.interviewProgress', { count: 0, total: 3 })),
  ).toBeTruthy();
  await fireEvent.press(screen.getByText('Zurück'));
  await fireEvent.press(screen.getByText('Zurück'));
  await fireEvent.press(screen.getByText(baroque.title));
  await fireEvent.press(screen.getByText('Weiter'));
  expect(screen.getByText(baroque.personaName)).toBeTruthy();
  expect(screen.queryByTestId('history-interview-reply')).toBeNull();
  expect(screen.getByRole('button', { name: 'Weiter' })).toBeDisabled();
});

it('keeps four sourced, translated stages as drafts with playable original scores', () => {
  expect(historyStops).toHaveLength(4);
  for (const stop of historyStops) {
    expect(stop.status).toBe('entwurf');
    const article = catalogue.knowledgeArticles.find((entry) => entry.id === stop.source.articleId);
    // Nach dem M5-Erstdurchgang darf der Quellenartikel auf in_pruefung stehen, nicht freigegeben.
    expect(article?.status).toBeDefined();
    expect(article?.status).not.toBe('freigegeben');
    expect(stop.source.articleId).toBe('history.l2.period-contexts.article');
    expect(article?.sections[stop.source.section]).toBeDefined();
    expect(stop.source.section).toBe(
      { medieval: 0, renaissance: 1, baroque: 3, classical: 4 }[stop.id],
    );
    for (const score of [stop.sceneScore, stop.listeningScore]) {
      const parsed = parseScore(score);
      expect(scoreTimeline(parsed, { bpm: 90 }).tones.length).toBeGreaterThan(0);
      expect(layoutScore(parsed).items.length).toBeGreaterThan(0);
    }
    const tones = scoreTimeline(parseScore(stop.listeningScore), { bpm: 90 }).tones;
    const onsets = new Map<number, number>();
    for (const tone of tones)
      onsets.set(tone.onsetSeconds, (onsets.get(tone.onsetSeconds) ?? 0) + 1);
    expect([...onsets.values()]).toEqual(
      Array(stop.id === 'classical' ? 8 : 4).fill(
        stop.id === 'renaissance' || stop.id === 'baroque' ? 2 : 1,
      ),
    );
    for (const locale of ['de', 'en-US', 'en-GB'] as const) {
      const copy = historyJourneyMessages[locale][stop.id];
      expect(copy.title.trim()).not.toBe('');
      expect(copy.personaPrompts).toHaveLength(3);
      expect(copy.personaReplies).toHaveLength(3);
      expect(copy.personaReplies.every((reply) => reply.trim())).toBe(true);
      expect(copy.knowledgeOptions).toHaveLength(3);
      expect(copy.listeningOptions).toHaveLength(3);
      expect(copy.knowledgeOptions[stop.knowledgeAnswer]).toBeTruthy();
      expect(copy.listeningOptions[stop.listeningAnswer]).toBeTruthy();
    }
  }
});

it('opens the exact versioned source section in both languages', async () => {
  const digest = (value: string) =>
    Promise.resolve(createHash('sha256').update(value).digest('hex'));
  for (const stop of historyStops) {
    const article = catalogue.knowledgeArticles.find((entry) => entry.id === stop.source.articleId);
    const stage = knowledgeStages[stop.source.articleId];
    if (!article || !stage) throw new Error('Missing source fixture');
    for (const locale of ['de', 'en-US', 'en-GB'] as const) {
      const translate = contentTranslator(locale, contentMessages);
      const part = knowledgeArticleParts(article, stage, locale, translate).find(
        (entry) => entry.section === stop.source.section && entry.part === 0,
      );
      if (!part) throw new Error('Missing source part');
      const id = await digest(knowledgeChunkFingerprint(part));
      const href = knowledgeArticleHref({ ...part, id });
      const params = Object.fromEntries(new URL(href, 'https://example.test').searchParams);
      const resolved = await resolveKnowledgeArticle(
        catalogue,
        params,
        (language, key) => contentTranslator(language, contentMessages)(key),
        digest,
        knowledgeStages,
      );
      expect(resolved?.section).toBe(stop.source.section);
      expect(resolved?.locale).toBe(locale);
    }
  }
});

it('allows correction, completes a station, and awards no progress', async () => {
  void i18n.changeLanguage('de');
  await renderRouter(
    { 'history-journey': HistoryJourneyScreen, index: () => null },
    {
      initialUrl: '/history-journey',
      wrapper: ({ children }) => <UiProvider scheme="light">{children}</UiProvider>,
    },
  );
  const stop = historyStops[0];
  if (!stop) throw new Error('Missing story fixture');
  const copy = createHistoryJourneyText('de', historyJourneyMessages)(stop.id);
  const wrongOption = copy.knowledgeOptions[0];
  const knowledgeAnswer = copy.knowledgeOptions[stop.knowledgeAnswer];
  const listeningAnswer = copy.listeningOptions[stop.listeningAnswer];
  if (!wrongOption || !knowledgeAnswer || !listeningAnswer) throw new Error('Missing options');
  await fireEvent.press(screen.getByText(copy.title));
  expect(screen.getByText(copy.scene)).toBeTruthy();
  await fireEvent.press(screen.getByText('Weiter'));
  expect(screen.queryByTestId('history-interview-reply')).toBeNull();
  expect(screen.getByRole('button', { name: 'Weiter' })).toBeDisabled();
  await fireEvent.press(screen.getByText(copy.personaPrompts[0] ?? ''));
  expect(screen.getByText(copy.personaReplies[0] ?? '')).toBeTruthy();
  await fireEvent.press(screen.getByText('Weiter'));
  await fireEvent.press(screen.getByText(wrongOption));
  await fireEvent.press(screen.getByText('Antwort prüfen'));
  expect(screen.getByText(/Noch nicht richtig/)).toBeTruthy();
  expect(screen.getByText(copy.knowledgeHints[0] ?? '', { exact: false })).toBeTruthy();
  expect(screen.queryByText(copy.knowledgeHints[1] ?? '')).toBeNull();
  await fireEvent.press(screen.getByText(i18n.t('historyJourney.moreHint')));
  expect(screen.getByText(copy.knowledgeHints[1] ?? '')).toBeTruthy();
  expect(screen.queryByText(i18n.t('historyJourney.moreHint'))).toBeNull();
  expect(screen.queryByText(copy.knowledgeExplanation, { exact: false })).toBeNull();
  expect(screen.getByRole('button', { name: 'Weiter' })).toBeDisabled();
  await fireEvent.press(screen.getByText(knowledgeAnswer));
  expect(screen.queryByText(/Noch nicht richtig/)).toBeNull();
  expect(screen.getByText(copy.knowledgeHints[1] ?? '')).toBeTruthy();
  await fireEvent.press(screen.getByText('Antwort prüfen'));
  expect(screen.getByText(copy.knowledgeExplanation, { exact: false })).toBeTruthy();
  expect(screen.queryByTestId('history-hints')).toBeNull();
  await fireEvent.press(screen.getByText('Weiter'));
  expect(screen.getByText(copy.listeningPrompt)).toBeTruthy();
  expect(screen.queryByTestId('history-hints')).toBeNull();
  const wrongListening = copy.listeningOptions[1];
  if (!wrongListening) throw new Error('Missing listening distractor');
  await fireEvent.press(screen.getByText(wrongListening));
  await fireEvent.press(screen.getByText('Antwort prüfen'));
  expect(screen.getByText(copy.listeningHints[0] ?? '', { exact: false })).toBeTruthy();
  expect(screen.queryByText(copy.listeningExplanation, { exact: false })).toBeNull();
  expect(screen.getByRole('button', { name: 'Weiter' })).toBeDisabled();
  await fireEvent.press(screen.getByText(listeningAnswer));
  await fireEvent.press(screen.getByText('Antwort prüfen'));
  expect(screen.getByText(copy.listeningExplanation, { exact: false })).toBeTruthy();
  await fireEvent.press(screen.getByText('Weiter'));
  expect(screen.getByText(/vergibt keine XP/)).toBeTruthy();
  await fireEvent.press(screen.getByText('Zurück'));
  expect(screen.queryByText(copy.listeningHints[0] ?? '', { exact: false })).toBeNull();
  expect(screen.queryByText(copy.listeningExplanation, { exact: false })).toBeNull();
  expect(screen.getByRole('button', { name: 'Antwort prüfen' })).toBeDisabled();
  await fireEvent.press(screen.getByText('Gerade nicht hören – Frage überspringen'));
  expect(screen.getByText(/vergibt keine XP/)).toBeTruthy();
});

it.each(historyStops)(
  '$id: advances the hints after two different incorrect answers',
  async (stop) => {
    await renderJourney();
    const copy = createHistoryJourneyText('de', historyJourneyMessages)(stop.id);
    await fireEvent.press(screen.getByText(copy.title));
    await fireEvent.press(screen.getByText('Weiter'));
    await fireEvent.press(screen.getByText(copy.personaPrompts[0] ?? ''));
    await fireEvent.press(screen.getByText('Weiter'));
    for (const [stage, answer, options, hints] of [
      ['knowledge', stop.knowledgeAnswer, copy.knowledgeOptions, copy.knowledgeHints],
      ['listening', stop.listeningAnswer, copy.listeningOptions, copy.listeningHints],
    ] as const) {
      expect(screen.queryByTestId('history-hints')).toBeNull();
      const wrong = options.filter((_, index) => index !== answer);
      for (let index = 0; index < wrong.length; index++) {
        await fireEvent.press(screen.getByText(wrong[index] ?? ''));
        await fireEvent.press(screen.getByText('Antwort prüfen'));
        expect(screen.getByText(hints[0] ?? '')).toBeTruthy();
        if (index === 0) expect(screen.queryByText(hints[1] ?? '')).toBeNull();
        else expect(screen.getByText(hints[1] ?? '')).toBeTruthy();
      }
      await fireEvent.press(screen.getByText(options[answer] ?? ''));
      await fireEvent.press(screen.getByText('Antwort prüfen'));
      expect(screen.queryByTestId('history-hints')).toBeNull();
      expect(
        screen.getByText(
          stage === 'knowledge' ? copy.knowledgeExplanation : copy.listeningExplanation,
          { exact: false },
        ),
      ).toBeTruthy();
      await fireEvent.press(screen.getByText('Weiter'));
    }
    expect(screen.getByText(i18n.t('historyJourney.complete'))).toBeTruthy();
  },
);

it('keeps an unheard answer uncheckable after audio failure and allows an explicit skip', async () => {
  jest.mocked(useExercisePlayback).mockReturnValue({
    playing: false,
    heard: false,
    error: true,
    play: jest.fn(() => Promise.resolve()),
    stop: jest.fn(),
  });
  const stop = historyStops[0];
  if (!stop) throw Error('Missing stop');
  const copy = createHistoryJourneyText('de', historyJourneyMessages)(stop.id);
  await renderJourney();
  await fireEvent.press(screen.getByText(copy.title));
  await fireEvent.press(screen.getByText('Weiter'));
  await fireEvent.press(screen.getByText(copy.personaPrompts[0] ?? ''));
  await fireEvent.press(screen.getByText('Weiter'));
  await fireEvent.press(screen.getByText(copy.knowledgeOptions[stop.knowledgeAnswer] ?? ''));
  await fireEvent.press(screen.getByText('Antwort prüfen'));
  await fireEvent.press(screen.getByText('Weiter'));
  await fireEvent.press(screen.getByText(copy.listeningOptions[stop.listeningAnswer] ?? ''));
  expect(screen.getByRole('alert')).toHaveTextContent(i18n.t('historyJourney.audioError'));
  expect(screen.getByRole('button', { name: 'Antwort prüfen' })).toBeDisabled();
  expect(screen.queryByText(i18n.t('historyJourney.showSolution'))).toBeNull();
  await fireEvent.press(screen.getByText(i18n.t('historyJourney.skipListening')));
  expect(screen.getByText(i18n.t('historyJourney.complete'))).toBeTruthy();
});

it('reports a failed source lookup and permits retrying without losing the current scene', async () => {
  const digest = jest.mocked(digestStringAsync);
  digest
    .mockRejectedValueOnce(new Error('Unavailable'))
    .mockImplementationOnce((_algorithm, value) =>
      Promise.resolve(createHash('sha256').update(value).digest('hex')),
    );
  await renderJourney();
  const push = jest.spyOn(router, 'push').mockImplementation(() => undefined);
  try {
    const copy = createHistoryJourneyText('de', historyJourneyMessages)('classical');
    await fireEvent.press(screen.getByText(copy.title));
    await fireEvent.press(screen.getByText(i18n.t('historyJourney.source')));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(i18n.t('historyJourney.sourceError'));
    });
    expect(screen.getByText(copy.scene)).toBeTruthy();
    await fireEvent.press(screen.getByText(i18n.t('historyJourney.source')));
    await waitFor(() => {
      expect(push).toHaveBeenCalled();
    });
    expect(push.mock.calls[0]?.[0]).toEqual(
      expect.stringContaining('version=34&locale=de&section=4'),
    );
    expect(screen.queryByRole('alert')).toBeNull();
  } finally {
    push.mockRestore();
  }
});

it('ignores a source link that finishes after changing the station', async () => {
  let finish: (digest: string) => void = () => undefined;
  jest.mocked(digestStringAsync).mockReturnValueOnce(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  await renderJourney();
  const push = jest.spyOn(router, 'push').mockImplementation(() => undefined);
  try {
    const text = createHistoryJourneyText('de', historyJourneyMessages);
    await fireEvent.press(screen.getByText(text('classical').title));
    await fireEvent.press(screen.getByText(i18n.t('historyJourney.source')));
    await fireEvent.press(screen.getByText('Zurück'));
    await fireEvent.press(screen.getByText(text('medieval').title));
    await act(() => {
      finish('a'.repeat(64));
      return Promise.resolve();
    });
    expect(push).not.toHaveBeenCalled();
    expect(screen.getByText(text('medieval').scene)).toBeTruthy();
  } finally {
    push.mockRestore();
  }
});

it('keeps the sound models free of parallel fifths and octaves and audibly separates the short motifs', () => {
  const natural: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const perfect = (low: number, high: number) => [0, 7].includes((high - low) % 12);
  for (const stop of historyStops)
    for (const source of [stop.sceneScore, stop.listeningScore]) {
      const byOnset = new Map<number, number[]>();
      for (const { onsetSeconds, pitch } of scoreTimeline(parseScore(source), { bpm: 90 }).tones)
        byOnset.set(onsetSeconds, [
          ...(byOnset.get(onsetSeconds) ?? []),
          12 * (pitch.octave + 1) + (natural[pitch.letter] ?? 0) + pitch.alter,
        ]);
      const pairs: (readonly [number, number])[] = [];
      for (const [, notes] of [...byOnset.entries()].sort(([a], [b]) => a - b)) {
        const [low, high] = notes.sort((a, b) => a - b);
        if (notes.length === 2 && low !== undefined && high !== undefined) pairs.push([low, high]);
      }
      for (let index = 1; index < pairs.length; index++) {
        const [beforeLow, beforeHigh] = pairs[index - 1] ?? [0, 0];
        const [low, high] = pairs[index] ?? [0, 0];
        const parallel =
          Math.sign(low - beforeLow) === Math.sign(high - beforeHigh) &&
          low !== beforeLow &&
          perfect(low, high) &&
          perfect(beforeLow, beforeHigh) &&
          (high - low) % 12 === (beforeHigh - beforeLow) % 12;
        expect({ stop: stop.id, pair: index, parallel }).toEqual({
          stop: stop.id,
          pair: index,
          parallel: false,
        });
      }
    }
  const classical = historyStops.find((stop) => stop.id === 'classical');
  if (!classical) throw new Error('Missing classical stop');
  for (const source of [classical.sceneScore, classical.listeningScore]) {
    const score = parseScore(source);
    const firstMeasure = score.staves[0]?.measures[0];
    expect(firstMeasure?.voices[0]?.events.at(-1)?.kind).toBe('rest');
    const tones = scoreTimeline(score, { bpm: 90 }).tones;
    const gaps = tones.filter((tone, index) => {
      const previous = tones[index - 1];
      return (
        previous !== undefined &&
        tone.onsetSeconds - (previous.onsetSeconds + previous.durationSeconds) > 0.1
      );
    });
    expect(tones).toHaveLength(8);
    expect(gaps).toHaveLength(1);
  }
});
