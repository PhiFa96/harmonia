import { test, expect } from '@playwright/test';
import { audit, copy, expandFirstLesson, noOverflow, onboard, startLesson } from './helpers.mjs';

// Eine Lektion am Laptop: Enter blättert, Ziffern wählen, Enter prüft und geht weiter. Nach einem
// Fehler bleiben Note, Antworten, Erklärung und „Weiter“ zusammen im Fenster.
for (const { name, ...options } of [
  { name: 'DE light', locale: 'de-DE', colorScheme: 'light' },
  { name: 'UK dark reduced motion', locale: 'en-GB', colorScheme: 'dark', reducedMotion: 'reduce' },
])
  test(`${name}: a lesson works with the keyboard and keeps note and feedback together`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      ...options,
      viewport: { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const german = options.locale.startsWith('de');
    try {
      await onboard(page, options.locale);
      await expandFirstLesson(page, options.locale);
      const turn = page.getByRole('button', { name: copy(options.locale).intro, exact: true });
      const start = page.getByRole('button', {
        name: german ? /^Mit \d+ Aufgaben starten$/ : /^Start \d+ questions$/,
      });
      await turn.focus();
      for (let card = 0; card < 10 && (await turn.count()); card++) {
        await page.keyboard.press('Enter');
        // Die Taste behält den Fokus, sonst müsste man nach jeder Karte neu dorthin.
        await expect(turn.or(start)).toBeFocused();
      }
      await page.keyboard.press('Enter');
      const question = page.getByTestId('exercise-question');
      await expect(question).toBeFocused();

      const answers = page.getByRole('radio');
      const next = page.getByTestId('exercise-next');
      const wrong = page.getByRole('heading', {
        name: german ? 'Noch nicht ganz' : 'Not quite',
        exact: true,
      });
      // Höraufgaben brauchen Klang und werden ausgelassen; es bleiben Notennamen und Intervalle.
      const listening = page.getByRole('button', {
        name: german ? 'Gerade nicht hören' : 'Cannot listen right now',
        exact: true,
      });
      const review = page.getByRole('button', {
        name: german ? 'Wiederholung starten' : 'Start review',
        exact: true,
      });
      let missed = 0;
      while (!(await review.count())) {
        if (await listening.count()) {
          await listening.click();
          await expect(listening).toHaveCount(0);
          continue;
        }
        await expect(question).toBeFocused();
        await page.keyboard.press('2');
        await expect(answers.nth(1)).toBeFocused();
        await expect(answers.nth(1)).toHaveAttribute('aria-checked', 'true');
        await page.keyboard.press('Enter');
        await expect(next).toBeFocused();
        if (await wrong.count()) {
          missed++;
          for (const part of [
            page.getByRole('img').first(),
            answers.first(),
            answers.last(),
            page.getByTestId('answer-diagnosis'),
            wrong,
            next,
          ])
            await expect(part).toBeInViewport({ ratio: 0.95 });
          if (missed === 1) {
            await audit(page);
            await noOverflow(page);
          }
          await page.screenshot({ path: info.outputPath(`rueckmeldung-${missed}.png`) });
        }
        await page.keyboard.press('Enter');
        await expect(next).toHaveCount(0);
      }
      expect(missed).toBeGreaterThan(0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// Safari gibt angeklickten Tasten keinen Fokus. „Weiter“ bekommt ihn trotzdem, einen Rahmen aber nur,
// wenn zuletzt die Tastatur benutzt wurde.
test('the next button shows a frame after the keyboard, not after a click', async ({ page }) => {
  await page.addInitScript(() => {
    addEventListener(
      'mousedown',
      (event) => {
        if (event.target.closest('button')) event.preventDefault();
      },
      true,
    );
  });
  await onboard(page, 'de-DE');
  await expandFirstLesson(page, 'de-DE');
  await startLesson(page, 'de-DE');
  const next = page.getByTestId('exercise-next');
  const framed = () => next.evaluate((node) => node.matches(':focus-visible'));
  await page.keyboard.press('1');
  await expect(page.getByRole('radio').first()).toBeFocused();
  await page.getByRole('button', { name: 'Prüfen', exact: true }).click();
  await expect(next).toBeFocused();
  expect(await framed()).toBe(false);
  await next.click();
  await expect(next).toHaveCount(0);
  await page.keyboard.press('1');
  await page.keyboard.press('Enter');
  await expect(next).toBeFocused();
  expect(await framed()).toBe(true);
});
