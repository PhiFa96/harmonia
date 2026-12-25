import { UiProvider } from '@harmonia/ui/native';
import { historyStops } from '@harmonia/content/history-journey';
import { catalogue, knowledgeStages } from '@harmonia/content/authoring';
import {
  knowledgeArticleParts,
  knowledgeArticleHref,
  knowledgeChunkFingerprint,
  resolveKnowledgeArticle,
} from '@harmonia/content';
import type { HistoryJourneyText, RESOURCES } from '@harmonia/i18n';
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
import { useJourney } from '@/state/journey';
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
  useJourney.getState().restart();
  await i18n.changeLanguage('de');
  jest.mocked(useExercisePlayback).mockReturnValue({
    playing: false,
    startedAt: null,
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

type StoryKey = keyof typeof RESOURCES.de.translation.historyJourney;
const say = (key: Exclude<StoryKey, 'years' | 'step'>) => i18n.t(`historyJourney.${key}`);
const button = (name: string) => screen.getByRole('button', { name });
const press = (name: string) => fireEvent.press(button(name));
const answer = (index: number) => screen.getByTestId(`answer-${String(index)}`);
const choose = (index: number) => fireEvent.press(answer(index));
const check = () => fireEvent.press(button(i18n.t('practice.check')));
const at = (texts: readonly string[], index: number) => {
  const text = texts[index];
  if (!text) throw new Error('Missing text');
  return text;
};
const prompt = (name: string) => screen.getByRole('heading', { name });
/** Öffnet eine Station über ihre Karte in der Übersicht. */
const enter = (title: string) =>
  fireEvent.press(
    screen.getByRole('button', { name: new RegExp(`^${title}(, ${say('visited')})?$`) }),
  );
/** Von der Szene über eine Interviewfrage zur Wissensfrage */
async function reachKnowledge(copy: HistoryJourneyText) {
  await press(say('next'));
  await press(at(copy.personaPrompts, 0));
  await press(say('next'));
}

describe.each(['de', 'en-US', 'en-GB'] as const)('%s: requested solutions', (locale) => {
  it.each(historyStops)(
    '$id: distinguishes solution viewing from a correct answer and resets it',
    async (stop) => {
      useSettings.setState({ locale, noteNaming: 'auto' });
      await i18n.changeLanguage(locale);
      await renderJourney();
      const copy = createHistoryJourneyText(locale, historyJourneyMessages)(stop.id);
      await enter(copy.title);
      await reachKnowledge(copy);
      for (const kind of ['knowledge', 'listening'] as const) {
        const right = kind === 'knowledge' ? stop.knowledgeAnswer : stop.listeningAnswer;
        const options = copy[`${kind}Options`];
        const hints = copy[`${kind}Hints`];
        const explanation = copy[`${kind}Explanation`];
        const [first = 0, second = 0] = [0, 1, 2].filter((index) => index !== right);
        expect(screen.queryByText(say('showSolution'))).toBeNull();
        await choose(first);
        await check();
        expect(screen.queryByText(say('showSolution'))).toBeNull();
        if (kind === 'knowledge') await press(say('moreHint'));
        else {
          await choose(second);
          await check();
        }
        expect(screen.getByText(at(hints, 1))).toBeTruthy();
        expect(screen.queryByText(explanation, { exact: false })).toBeNull();
        expect(screen.queryByRole('button', { name: say('next') })).toBeNull();
        await press(say('showSolution'));
        expect(screen.getByText(say('revealedTitle'))).toBeTruthy();
        expect(
          screen.getByText(
            `${i18n.t('historyJourney.revealed', { answer: at(options, right) })} ${explanation}`,
          ),
        ).toBeTruthy();
        expect(screen.queryByText(say('correct'))).toBeNull();
        expect(screen.queryByText(at(hints, 1))).toBeNull();
        expect(screen.queryByText(say('skipListening'))).toBeNull();
        expect(screen.queryByText(i18n.t('practice.check'))).toBeNull();
        // Die eigene Wahl bleibt angekreuzt stehen, daneben steht die richtige Antwort.
        const chosen = kind === 'knowledge' ? first : second;
        for (const index of [0, 1, 2]) {
          expect(answer(index)).toBeDisabled();
          if (index === chosen) expect(answer(index)).toBeChecked();
          else expect(answer(index)).not.toBeChecked();
        }
        expect(answer(right)).toHaveAccessibleName(
          `${at(options, right)}, ${i18n.t('highlight.correct')}`,
        );
        expect(answer(chosen)).toHaveAccessibleName(
          `${at(options, chosen)}, ${i18n.t('highlight.wrong')}`,
        );
        await press(say('nextRevealed'));
        await press(say('back'));
        expect(screen.queryByText(say('revealedTitle'))).toBeNull();
        expect(screen.queryByText(say('nextRevealed'))).toBeNull();
        for (const hint of hints) expect(screen.queryByText(hint)).toBeNull();
        expect(button(i18n.t('practice.check'))).toBeDisabled();
        await choose(right);
        await check();
        expect(screen.getByText(say('correct'))).toBeTruthy();
        expect(screen.getByText(explanation)).toBeTruthy();
        expect(screen.queryByText(say('showSolution'))).toBeNull();
        await press(say('next'));
      }
      expect(screen.getByText(say('complete'))).toBeTruthy();
      await press(say('finish'));
      expect(
        screen.getByText(i18n.t('historyJourney.visitedCount', { visited: 1, total: 4 })),
      ).toBeTruthy();
      await enter(copy.title);
      expect(screen.getByText(copy.scene)).toBeTruthy();
      expect(screen.queryByText(say('correct'))).toBeNull();
    },
  );
});

const asked = (count: number) =>
  screen.getByText(i18n.t('historyJourney.interviewProgress', { asked: count, total: 3 }));

for (const stop of historyStops) {
  it(`${stop.id}: keeps three scripted replies in the conversation and asks each question once`, async () => {
    await renderJourney();
    const copy = createHistoryJourneyText('de', historyJourneyMessages)(stop.id);
    await enter(copy.title);
    await press('Weiter');
    expect(screen.getByText(say('fictional'))).toBeTruthy();
    expect(screen.getByText(copy.personaName)).toBeTruthy();
    expect(screen.getByText(say('interviewChoose'))).toBeTruthy();
    expect(screen.queryByTestId('history-interview-reply')).toBeNull();
    expect(button('Weiter')).toBeDisabled();
    for (const index of [0, 1, 2] as const) {
      await press(at(copy.personaPrompts, index));
      const replies = screen.getAllByTestId('history-interview-reply');
      expect(replies).toHaveLength(index + 1);
      for (const [turn, reply] of replies.entries())
        expect(reply).toHaveTextContent(at(copy.personaReplies, turn));
      // Die gestellte Frage steht im Gespräch und lässt sich nicht noch einmal stellen.
      expect(screen.getByText(at(copy.personaPrompts, index))).toBeTruthy();
      expect(screen.queryByRole('button', { name: at(copy.personaPrompts, index) })).toBeNull();
      expect(asked(index + 1)).toBeTruthy();
      expect(button('Weiter')).not.toBeDisabled();
    }
    await press('Weiter');
    expect(prompt(copy.knowledgePrompt)).toBeTruthy();
    await press('Zurück');
    expect(screen.queryByTestId('history-interview-reply')).toBeNull();
    expect(button('Weiter')).toBeDisabled();
  });
}

it('starts a fresh interview after returning to the scene or choosing another stop', async () => {
  await renderJourney();
  const medieval = createHistoryJourneyText('de', historyJourneyMessages)('medieval');
  const baroque = createHistoryJourneyText('de', historyJourneyMessages)('baroque');
  await enter(medieval.title);
  await press('Weiter');
  await press(at(medieval.personaPrompts, 2));
  await press('Zurück');
  await press('Weiter');
  expect(screen.queryByTestId('history-interview-reply')).toBeNull();
  expect(screen.getByText(say('interviewChoose'))).toBeTruthy();
  await act(() => {
    router.back();
    return Promise.resolve();
  });
  await enter(baroque.title);
  await press('Weiter');
  expect(screen.getByText(baroque.personaName)).toBeTruthy();
  expect(screen.queryByTestId('history-interview-reply')).toBeNull();
  expect(button('Weiter')).toBeDisabled();
});

it('keeps four sourced, translated stages as drafts with playable original scores', () => {
  expect(historyStops).toHaveLength(4);
  for (const stop of historyStops) {
    expect(stop.status).toBe('entwurf');
    const article = catalogue.knowledgeArticles.find((entry) => entry.id === stop.source.articleId);
    // Der Quellenartikel gehört zu Stufe 2 und ist seit ADR 0090 vorläufig freigegeben;
    // die Stationen selbst bleiben Entwurf.
    expect(article?.status).not.toBe('entwurf');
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
  await renderJourney();
  const stop = historyStops[0];
  if (!stop) throw new Error('Missing story fixture');
  const copy = createHistoryJourneyText('de', historyJourneyMessages)(stop.id);
  await enter(copy.title);
  expect(screen.getByText(copy.scene)).toBeTruthy();
  await press('Weiter');
  expect(button('Weiter')).toBeDisabled();
  await press(at(copy.personaPrompts, 0));
  expect(screen.getByText(at(copy.personaReplies, 0))).toBeTruthy();
  await press('Weiter');
  await choose(0);
  await check();
  expect(screen.getByText('Noch nicht richtig.')).toBeTruthy();
  expect(screen.getByText(at(copy.knowledgeHints, 0))).toBeTruthy();
  expect(screen.queryByText(at(copy.knowledgeHints, 1))).toBeNull();
  // Die falsche Antwort bleibt angekreuzt und lässt sich nicht noch einmal wählen.
  expect(answer(0)).toBeDisabled();
  expect(answer(0)).toHaveAccessibleName(
    `${at(copy.knowledgeOptions, 0)}, ${i18n.t('highlight.wrong')}`,
  );
  await press(say('moreHint'));
  expect(screen.getByText(at(copy.knowledgeHints, 1))).toBeTruthy();
  expect(screen.queryByText(say('moreHint'))).toBeNull();
  expect(screen.queryByText(copy.knowledgeExplanation, { exact: false })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Weiter' })).toBeNull();
  await choose(stop.knowledgeAnswer);
  expect(screen.queryByText('Noch nicht richtig.')).toBeNull();
  expect(screen.getByText(at(copy.knowledgeHints, 1))).toBeTruthy();
  await check();
  expect(screen.getByText(copy.knowledgeExplanation)).toBeTruthy();
  expect(screen.queryByText(at(copy.knowledgeHints, 1))).toBeNull();
  await press('Weiter');
  expect(prompt(copy.listeningPrompt)).toBeTruthy();
  for (const hint of copy.listeningHints) expect(screen.queryByText(hint)).toBeNull();
  await choose(1);
  await check();
  expect(screen.getByText(at(copy.listeningHints, 0))).toBeTruthy();
  expect(screen.queryByText(copy.listeningExplanation, { exact: false })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Weiter' })).toBeNull();
  await choose(stop.listeningAnswer);
  await check();
  expect(screen.getByText(copy.listeningExplanation)).toBeTruthy();
  await press('Weiter');
  expect(screen.getByText('Station beendet')).toBeTruthy();
  expect(screen.getByText(/vergibt keine XP/)).toBeTruthy();
  await press('Zurück');
  expect(screen.queryByText(at(copy.listeningHints, 0))).toBeNull();
  expect(screen.queryByText(copy.listeningExplanation)).toBeNull();
  expect(button('Prüfen')).toBeDisabled();
  await press(say('skipListening'));
  expect(screen.getByText(/vergibt keine XP/)).toBeTruthy();
});

it('travels on through the remaining stations and starts over after the last one', async () => {
  await renderJourney();
  const text = createHistoryJourneyText('de', historyJourneyMessages);
  await press(say('start'));
  for (const [index, stop] of historyStops.entries()) {
    const copy = text(stop.id);
    expect(screen.getByText(copy.scene)).toBeTruthy();
    await reachKnowledge(copy);
    await choose(stop.knowledgeAnswer);
    await check();
    await press('Weiter');
    await press(say('skipListening'));
    expect(
      screen.getByText(i18n.t('historyJourney.visitedCount', { visited: index + 1, total: 4 })),
    ).toBeTruthy();
    if (index < historyStops.length - 1) await press(say('nextStation'));
  }
  expect(screen.queryByText(say('nextStation'))).toBeNull();
  await press(say('finish'));
  for (const stop of historyStops)
    expect(button(`${text(stop.id).title}, ${say('visited')}`)).toBeTruthy();
  await press(say('restart'));
  expect(screen.getByText(text('medieval').scene)).toBeTruthy();
  expect(useJourney.getState().visited).toEqual([]);
});

it.each(historyStops)(
  '$id: advances the hints after two different incorrect answers',
  async (stop) => {
    await renderJourney();
    const copy = createHistoryJourneyText('de', historyJourneyMessages)(stop.id);
    await enter(copy.title);
    await reachKnowledge(copy);
    for (const [kind, right, hints] of [
      ['knowledge', stop.knowledgeAnswer, copy.knowledgeHints],
      ['listening', stop.listeningAnswer, copy.listeningHints],
    ] as const) {
      for (const hint of hints) expect(screen.queryByText(hint)).toBeNull();
      const wrong = [0, 1, 2].filter((index) => index !== right);
      for (const [turn, index] of wrong.entries()) {
        await choose(index);
        await check();
        // In der Leiste steht immer der neueste Hinweis.
        expect(screen.getByText(at(hints, turn))).toBeTruthy();
        expect(screen.queryByText(at(hints, 1 - turn))).toBeNull();
      }
      await choose(right);
      await check();
      for (const hint of hints) expect(screen.queryByText(hint)).toBeNull();
      expect(screen.getByText(copy[`${kind}Explanation`])).toBeTruthy();
      await press('Weiter');
    }
    expect(screen.getByText(say('complete'))).toBeTruthy();
  },
);

it('keeps an unheard answer uncheckable after audio failure and allows an explicit skip', async () => {
  jest.mocked(useExercisePlayback).mockReturnValue({
    playing: false,
    startedAt: null,
    heard: false,
    error: true,
    play: jest.fn(() => Promise.resolve()),
    stop: jest.fn(),
  });
  const stop = historyStops[0];
  if (!stop) throw Error('Missing stop');
  const copy = createHistoryJourneyText('de', historyJourneyMessages)(stop.id);
  await renderJourney();
  await enter(copy.title);
  await reachKnowledge(copy);
  await choose(stop.knowledgeAnswer);
  await check();
  await press('Weiter');
  await choose(stop.listeningAnswer);
  expect(screen.getByRole('alert')).toHaveTextContent(say('audioError'));
  expect(button('Prüfen')).toBeDisabled();
  expect(screen.queryByText(say('showSolution'))).toBeNull();
  await press(say('skipListening'));
  expect(screen.getByText(say('complete'))).toBeTruthy();
});

it('reports a failed source lookup and permits retrying without losing the current scene', async () => {
  const digest = jest.mocked(digestStringAsync);
  digest
    .mockRejectedValueOnce(new Error('Unavailable'))
    .mockImplementationOnce((_algorithm, value) =>
      Promise.resolve(createHash('sha256').update(value).digest('hex')),
    );
  await renderJourney();
  const copy = createHistoryJourneyText('de', historyJourneyMessages)('classical');
  await enter(copy.title);
  const push = jest.spyOn(router, 'push').mockImplementation(() => undefined);
  try {
    await press(say('source'));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(say('sourceError'));
    });
    expect(screen.getByText(copy.scene)).toBeTruthy();
    await press(say('source'));
    await waitFor(() => {
      expect(push).toHaveBeenCalled();
    });
    expect(push.mock.calls[0]?.[0]).toEqual(
      expect.stringContaining('version=53&locale=de&section=4'),
    );
    expect(screen.queryByRole('alert')).toBeNull();
  } finally {
    push.mockRestore();
  }
});

it.each(['step', 'station'] as const)(
  'ignores a source link that finishes after changing the %s',
  async (change) => {
    let finish: (digest: string) => void = () => undefined;
    jest.mocked(digestStringAsync).mockReturnValueOnce(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    await renderJourney();
    const text = createHistoryJourneyText('de', historyJourneyMessages);
    await enter(text('classical').title);
    await press(say('source'));
    if (change === 'step') await press('Weiter');
    else {
      await act(() => {
        router.back();
        return Promise.resolve();
      });
      await enter(text('medieval').title);
    }
    const push = jest.spyOn(router, 'push').mockImplementation(() => undefined);
    try {
      await act(() => {
        finish('a'.repeat(64));
        return Promise.resolve();
      });
      expect(push).not.toHaveBeenCalled();
      expect(
        screen.getByText(
          change === 'step' ? text('classical').personaName : text('medieval').scene,
        ),
      ).toBeTruthy();
    } finally {
      push.mockRestore();
    }
  },
);

it('opens a station by its address and falls back to the overview for an unknown one', async () => {
  const text = createHistoryJourneyText('de', historyJourneyMessages);
  await renderRouter(
    { 'history-journey': HistoryJourneyScreen, index: () => null },
    {
      initialUrl: '/history-journey?station=baroque',
      wrapper: ({ children }) => <UiProvider scheme="light">{children}</UiProvider>,
    },
  );
  expect(screen.getByText(text('baroque').scene)).toBeTruthy();
  await act(() => {
    router.replace('/history-journey?station=romantic');
    return Promise.resolve();
  });
  expect(screen.getByText(say('intro'))).toBeTruthy();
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
