import { test, expect } from '@playwright/test';
import { audit, copy, expandFirstLesson, noOverflow, onboard } from './helpers.mjs';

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
      let missed = false;
      for (let task = 0; task < 8 && !missed; task++) {
        await page.keyboard.press('2');
        await expect(answers.nth(1)).toBeFocused();
        await expect(answers.nth(1)).toHaveAttribute('aria-checked', 'true');
        await page.keyboard.press('Enter');
        await expect(next).toBeFocused();
        missed = (await wrong.count()) > 0;
        if (!missed) {
          await page.keyboard.press('Enter');
          await expect(question).toBeFocused();
        }
      }
      expect(missed).toBe(true);
      await audit(page);
      await noOverflow(page);
      await page.screenshot({ path: info.outputPath('rueckmeldung.png') });
      for (const part of [
        page.getByRole('img').first(),
        answers.first(),
        answers.last(),
        page.getByTestId('answer-diagnosis'),
        wrong,
        next,
      ])
        await expect(part).toBeInViewport({ ratio: 0.95 });
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
