import { test, expect } from '@playwright/test';
import { onboard, audit, noOverflow } from './helpers.mjs';
import { RESOURCES } from '../../packages/i18n/src/resources.ts';
import { historyJourneyMessages } from '../../packages/i18n/src/history-journey-draft.ts';
import { historyStops } from '../../packages/content/src/history-journey-draft.ts';
import { catalogue } from '../../packages/content/src/authoring.ts';
import { createHistoryJourneyText } from '../../packages/i18n/src/history-journey-text.ts';

const production = process.env.HARMONIA_QA_VARIANT === 'production';

/** Unter der Station bleibt die Übersicht geladen, aber ausgeblendet; gezählt wird nur, was zu sehen ist. */
const shownText = (page, name) => page.getByText(name, { exact: true }).filter({ visible: true });

for (const locale of ['de-DE', 'en-US', 'en-GB']) {
  const language = locale === 'de-DE' ? 'de' : locale;
  const resources = RESOURCES[language].translation;
  const fallback = RESOURCES['en-US'].translation;
  const ui = resources.historyJourney ?? fallback.historyJourney;
  const articleUi = resources.article ?? fallback.article;
  const headerBack = resources.common?.back ?? fallback.common.back;
  const check = resources.practice?.check ?? fallback.practice.check;
  const listen = resources.exercise?.play ?? fallback.exercise.play;
  const text = createHistoryJourneyText(language, historyJourneyMessages);
  const storyCopy = Object.fromEntries(historyStops.map((stop) => [stop.id, text(stop.id)]));
  const visitedCount = (visited) =>
    ui.visitedCount
      .replace('{{visited}}', String(visited))
      .replace('{{total}}', String(historyStops.length));

  if (!production)
    test(`${locale}: requested solutions keep the original answer and reset on return`, async ({
      browser,
    }, testInfo) => {
      const context = await browser.newContext({ locale, viewport: { width: 390, height: 900 } });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      const stop = historyStops[0];
      const story = storyCopy[stop.id];
      const button = (name) => page.getByRole('button', { name, exact: true });
      const shown = (name) => shownText(page, name);
      const answer = (index) => page.getByTestId(`answer-${index}`);
      try {
        await onboard(page, locale);
        await page.goto('/history-journey');
        await button(story.title).click();
        await button(ui.next).click();
        await button(story.personaPrompts[0]).click();
        await button(ui.next).click();
        for (const kind of ['knowledge', 'listening']) {
          const right = kind === 'knowledge' ? stop.knowledgeAnswer : stop.listeningAnswer;
          const options = story[`${kind}Options`];
          const explanation = story[`${kind}Explanation`];
          const wrong = [0, 1, 2].find((index) => index !== right);
          await expect(button(ui.showSolution)).toHaveCount(0);
          await answer(wrong).click();
          if (kind === 'listening') {
            await expect(button(check)).toBeDisabled();
            await button(listen).click();
          }
          await button(check).click();
          await expect(button(ui.showSolution)).toHaveCount(0);
          await button(ui.moreHint).click();
          await expect(button(ui.next)).toHaveCount(0);
          await expect(page.getByText(explanation, { exact: false })).toHaveCount(0);
          await button(ui.showSolution).click();
          await expect(shown(ui.revealedTitle)).toBeVisible();
          await expect(
            shown(`${ui.revealed.replace('{{answer}}', options[right])} ${explanation}`),
          ).toBeVisible();
          await expect(page.getByText(ui.correct, { exact: true })).toHaveCount(0);
          for (const index of [0, 1, 2]) {
            await expect(answer(index)).toBeDisabled();
            await expect(answer(index)).toHaveAttribute('aria-checked', String(index === wrong));
          }
          await expect(answer(wrong)).toBeInViewport();
          await expect(answer(right)).toBeInViewport();
          await expect(button(check)).toHaveCount(0);
          await expect(button(ui.skipListening)).toHaveCount(0);
          for (const hint of story[`${kind}Hints`])
            await expect(page.getByText(hint, { exact: true })).toHaveCount(0);
          await audit(page);
          await noOverflow(page);
          await page.screenshot({ path: testInfo.outputPath(`${kind}-solution.png`) });
          await button(ui.nextRevealed).click();
          await button(ui.back).click();
          await expect(page.getByText(ui.revealedTitle, { exact: true })).toHaveCount(0);
          await expect(button(ui.nextRevealed)).toHaveCount(0);
          await expect(page.locator('[aria-checked="true"]')).toHaveCount(0);
          await answer(right).click();
          await expect(button(ui.next)).toHaveCount(0);
          if (kind === 'listening') {
            await expect(button(check)).toBeDisabled();
            await button(listen).click();
          }
          await button(check).click();
          await expect(shown(ui.correct)).toBeVisible();
          await expect(shown(explanation)).toBeVisible();
          await button(ui.next).click();
        }
        await expect(shown(ui.complete)).toBeVisible();
        await expect(shown(visitedCount(1))).toBeVisible();
        await button(ui.finish).click();
        await button(`${story.title}, ${ui.visited}`).click();
        await expect(shown(story.scene)).toBeVisible();
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

  if (production) {
    test(`${locale}: history journey has no published stops`, async ({ browser }) => {
      const context = await browser.newContext({ locale, viewport: { width: 390, height: 900 } });
      const page = await context.newPage();
      try {
        await onboard(page, locale);
        await page.goto('/history-journey');
        await expect(page.getByText(ui.unavailable, { exact: true })).toBeVisible();
        for (const stop of historyStops)
          await expect(
            page.getByRole('button', { name: storyCopy[stop.id].title, exact: true }),
          ).toHaveCount(0);
        await expect(page.getByRole('button', { name: ui.start, exact: true })).toHaveCount(0);
        await expect(page.getByRole('button', { name: ui.play, exact: true })).toHaveCount(0);
        await audit(page);
        await noOverflow(page);
      } finally {
        await context.close();
      }
    });
  } else
    for (const stop of historyStops) {
      test(`${locale}: ${stop.id} completes the sourced internal journey with staged hints`, async ({
        browser,
      }, testInfo) => {
        const context = await browser.newContext({ locale, viewport: { width: 390, height: 900 } });
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        const story = storyCopy[stop.id];
        const button = (name) => page.getByRole('button', { name, exact: true });
        const shown = (name) => shownText(page, name);
        const answer = (index) => page.getByTestId(`answer-${index}`);
        const replies = page.getByTestId('history-interview-reply');
        try {
          await onboard(page, locale);
          await page.goto('/history-journey');
          await expect(shown(ui.draft)).toBeVisible();
          await audit(page);
          await noOverflow(page);
          await button(story.title).click();
          await expect(shown(story.scene)).toBeVisible();
          await expect(shown(story.modelCaption)).toBeVisible();
          await expect(shown(story.notationCaption)).toBeVisible();
          await expect(shown(ui.draft)).toBeVisible();
          await audit(page);
          await noOverflow(page);
          await page.screenshot({ path: testInfo.outputPath('scene.png') });
          await button(ui.play).click();
          await expect(button(ui.stop)).toBeVisible();
          await button(ui.stop).click();
          await expect(button(ui.play)).toBeVisible();
          await button(ui.source).click();
          await expect(shown(articleUi.citedSection)).toBeVisible();
          // Seit ADR 0090 sind die Quellartikel der Stufen 1–2 freigegeben und ohne Vorschauhinweis.
          const sourceArticle = catalogue.knowledgeArticles.find(
            (article) => article.id === stop.source.articleId,
          );
          await expect(page.getByText(articleUi.draft, { exact: true })).toHaveCount(
            sourceArticle?.status === 'freigegeben' ? 0 : 1,
          );
          const source = new URL(page.url()).searchParams;
          expect(source.get('articleId')).toBe(stop.source.articleId);
          expect(source.get('version')).toBe(String(sourceArticle?.contentVersion));
          expect(source.get('locale')).toBe(language);
          expect(source.get('section')).toBe(String(stop.source.section));
          expect(source.get('digest')).toMatch(/^[a-f0-9]{64}$/);
          await button(headerBack).click();
          await expect(shown(story.scene)).toBeVisible();
          await button(ui.next).click();
          await expect(shown(ui.fictional)).toBeVisible();
          await expect(replies).toHaveCount(0);
          await expect(button(ui.next)).toBeDisabled();
          for (const [index, question] of story.personaPrompts.entries()) {
            await button(question).click();
            await expect(replies).toHaveText(story.personaReplies.slice(0, index + 1));
            await expect(button(question)).toHaveCount(0);
            await expect(button(ui.next)).toBeEnabled();
          }
          await expect(replies.last()).toBeInViewport();
          await audit(page);
          await noOverflow(page);
          await button(ui.back).click();
          await button(ui.next).click();
          await expect(replies).toHaveCount(0);
          await expect(button(ui.next)).toBeDisabled();
          await button(story.personaPrompts[0]).click();
          await button(ui.next).click();

          for (const kind of ['knowledge', 'listening']) {
            const right = kind === 'knowledge' ? stop.knowledgeAnswer : stop.listeningAnswer;
            const hints = story[`${kind}Hints`];
            const explanation = story[`${kind}Explanation`];
            const wrong = [0, 1, 2].filter((index) => index !== right);
            for (const hint of hints)
              await expect(page.getByText(hint, { exact: true })).toHaveCount(0);
            await expect(page.getByText(explanation, { exact: false })).toHaveCount(0);
            await answer(wrong[0]).click();
            if (kind === 'listening') {
              await expect(button(check)).toBeDisabled();
              await button(listen).click();
            }
            await expect(button(check)).toBeEnabled();
            await button(check).click();
            await expect(shown(ui.incorrect)).toBeVisible();
            await expect(shown(hints[0])).toBeVisible();
            await expect(page.getByText(hints[1], { exact: true })).toHaveCount(0);
            await expect(answer(wrong[0])).toBeDisabled();
            await expect(button(check)).toBeDisabled();
            await expect(button(ui.next)).toHaveCount(0);
            if (kind === 'knowledge') {
              // More support must not require deliberately submitting another wrong answer.
              await button(ui.moreHint).click();
              await expect(shown(hints[1])).toBeVisible();
            }
            await answer(wrong[1]).click();
            await button(check).click();
            await expect(shown(hints[1])).toBeVisible();
            await expect(button(ui.moreHint)).toHaveCount(0);
            await expect(page.getByText(explanation, { exact: false })).toHaveCount(0);
            await expect(page.getByText(/\$t\(|glossary:/)).toHaveCount(0);
            if (kind === 'knowledge') {
              await audit(page);
              await noOverflow(page);
              if (stop.id === 'classical')
                await page.screenshot({ path: testInfo.outputPath('specific-hints.png') });
            }
            await answer(right).click();
            await button(check).click();
            await expect(shown(ui.correct)).toBeVisible();
            await expect(shown(explanation)).toBeVisible();
            for (const hint of hints)
              await expect(page.getByText(hint, { exact: true })).toHaveCount(0);
            for (const index of [0, 1, 2]) await expect(answer(index)).toBeDisabled();
            await button(ui.next).click();
          }
          await expect(shown(ui.complete)).toBeVisible();
          await audit(page);
          await noOverflow(page);
          await page.screenshot({ path: testInfo.outputPath('complete.png') });
          await button(ui.back).click();
          await expect(page.getByText(story.listeningExplanation, { exact: false })).toHaveCount(0);
          await answer(stop.listeningAnswer).click();
          await expect(button(check)).toBeDisabled();
          await button(ui.skipListening).click();
          await expect(shown(ui.complete)).toBeVisible();
          // Weiter zur nächsten Station; Zurück führt von dort zur Übersicht.
          const following = historyStops[(historyStops.indexOf(stop) + 1) % historyStops.length];
          await button(ui.nextStation).click();
          await expect(shown(storyCopy[following.id].scene)).toBeVisible();
          await page.goBack();
          await expect(button(`${story.title}, ${ui.visited}`)).toBeVisible();
          await noOverflow(page);
          expect(errors).toEqual([]);
        } finally {
          await context.close();
        }
      });
    }
}
