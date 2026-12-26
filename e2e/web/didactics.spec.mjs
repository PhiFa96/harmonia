import { test, expect } from '@playwright/test';
import { audit, copy, noOverflow, onboard, startLesson, uncovered } from './helpers.mjs';

for (const locale of ['de-DE', 'en-GB'])
  test(
    locale + ' Heute lernen, Fehlerrückmeldung und Können am Ende',
    async ({ browser }, info) => {
      test.setTimeout(180000);
      const de = locale === 'de-DE';
      const context = await browser.newContext({ locale, viewport: { width: 390, height: 844 } });
      try {
        const page = await context.newPage();
        await onboard(page, locale);
        await expect(page.getByTestId('today-plan')).toBeVisible();
        await audit(page);
        await noOverflow(page);
        await page.getByTestId('today-lesson').click();
        await startLesson(page, locale);

        let ruleRead = false;
        // Always choosing by position guarantees wrong answers without reading a hidden solution.
        for (let task = 0; task < 40; task++) {
          const answers = page.locator('[data-testid^="answer-"]');
          const mastery = page.getByTestId('lesson-mastery');
          const review = page.getByRole('button', {
            name: de ? 'Wiederholung starten' : 'Start review',
            exact: true,
          });
          await answers.first().or(mastery).or(review).first().waitFor();
          if (await mastery.count()) break;
          if (await review.count()) {
            await review.click();
            await answers.first().waitFor();
          }
          const listen = page.getByRole('button', {
            name: de ? /^(Töne|Akkord|Klang).*anhören$/ : /^(Play|Listen)/,
          });
          if (await listen.count()) await listen.first().click();
          const choice = answers.nth(task % (await answers.count()));
          await expect(choice).toBeEnabled();
          await choice.click();
          await page.getByRole('button', { name: copy(locale).check, exact: true }).click();
          await page.getByTestId('exercise-next').waitFor();
          const rule = page.getByRole('button', {
            name: de ? 'Regel dazu nachlesen' : 'Look up the rule',
            exact: true,
          });
          if (!ruleRead && (await rule.count())) {
            await expect(page.getByTestId('answer-diagnosis')).toBeVisible();
            await rule.click();
            await audit(page);
            await noOverflow(page);
            await page.screenshot({ path: info.outputPath('rueckmeldung.png'), fullPage: true });
            ruleRead = true;
          }
          await page.getByTestId('exercise-next').click();
        }
        expect(ruleRead).toBe(true);
        await expect(page.getByTestId('lesson-mastery')).toBeVisible();
        await audit(page);
        await noOverflow(page);
        await page.screenshot({ path: info.outputPath('koennen.png'), fullPage: true });
      } finally {
        await context.close();
      }
    },
  );

test('die feste Leiste verdeckt weder Antworten noch die geöffnete Regel', async ({ browser }) => {
  const context = await browser.newContext({
    locale: 'de-DE',
    viewport: { width: 375, height: 667 },
  });
  try {
    const page = await context.newPage();
    await onboard(page, 'de-DE');
    await page.getByTestId('today-lesson').click();
    await startLesson(page, 'de-DE');
    const answers = page.locator('[data-testid^="answer-"]');
    for (const label of ['Hinweis 1', 'Hinweis 2', 'Lösung erklären']) {
      await page.getByRole('button', { name: label, exact: true }).click();
      await uncovered(answers.last());
    }
    const rule = page.getByRole('button', { name: 'Regel dazu nachlesen', exact: true });
    // Always the first answer: the correct one changes its place, so one of the tasks goes wrong.
    for (let task = 0; task < 10; task++) {
      const listen = page.getByRole('button', { name: 'Töne anhören', exact: true });
      if (await listen.count()) await listen.click();
      await expect(answers.first()).toBeEnabled();
      await answers.first().click();
      await page.getByRole('button', { name: 'Prüfen', exact: true }).click();
      await page.getByTestId('exercise-next').waitFor();
      if (await rule.count()) break;
      await page.getByTestId('exercise-next').click();
    }
    await rule.click();
    await uncovered(page.getByTestId('rule-lookup').getByRole('heading').first());
  } finally {
    await context.close();
  }
});

test('breite Notenbilder sind per Tastatur erreichbar, passende sind kein eigener Halt', async ({
  browser,
}) => {
  const context = await browser.newContext({
    locale: 'de-DE',
    viewport: { width: 390, height: 844 },
  });
  try {
    const page = await context.newPage();
    await onboard(page, 'de-DE');
    await page.getByTestId('today-lesson').click();
    // Die dritte Karte zeigt vier Noten. Auf dem Handy passen sie ins Bild, bei sehr starker
    // Vergrößerung bleiben sie lesbar und lassen sich stattdessen schieben.
    const next = page.getByRole('button', { name: 'Nächste Einführungskarte', exact: true });
    await next.click();
    await next.click();
    await expect(page.getByText('Einführung 3 von 3', { exact: true })).toBeVisible();
    const scores = () =>
      page.locator('[role="img"]').evaluateAll((images) =>
        images.flatMap((image) => {
          let box = image.parentElement;
          while (box && getComputedStyle(box).overflowX !== 'auto') box = box.parentElement;
          return box && box.clientHeight < innerHeight / 2
            ? [{ wide: box.scrollWidth > box.clientWidth, focusable: box.tabIndex === 0 }]
            : [];
        }),
      );
    await expect.poll(scores).toContainEqual({ wide: false, focusable: false });
    await page.setViewportSize({ width: 200, height: 844 });
    await expect.poll(scores).toContainEqual({ wide: true, focusable: true });
    await audit(page);
  } finally {
    await context.close();
  }
});
