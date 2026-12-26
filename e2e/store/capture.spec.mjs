import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { recordPage } from '../../tools/storefront/record.mjs';
import { locales } from '../../tools/storefront/model.mjs';
import { copy, onboard, expandFirstLesson, startLesson } from '../web/helpers.mjs';
for (const locale of locales)
  test(locale + ' genuine guest app reference media', async ({ browser }) => {
    const output = process.env.HARMONIA_STORE_CAPTURE_DIR;
    if (!output) throw Error('Use store:capture with a verified isolated preview fixture');
    const dir = join(output, locale);
    mkdirSync(dir, { recursive: true });
    const context = await browser.newContext({
      locale,
      colorScheme: 'light',
      viewport: { width: 440, height: 956 },
      deviceScaleFactor: 3,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    try {
      await onboard(page, locale);
      const recording = await recordPage(page, join(dir, 'frames'));
      const started = Date.now(),
        errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page
        .getByRole('heading', {
          name: locale === 'de-DE' ? 'Dein Lernpfad' : 'Your learning path',
          exact: true,
        })
        .waitFor();
      const shot = async (id) => {
        await page.screenshot({ path: join(dir, id + '.png'), animations: 'disabled' });
        await page.waitForTimeout(2500);
      };
      await shot('learning-path');
      await expandFirstLesson(page, locale);
      // The lesson page loads on demand; an immediate picture would be blank.
      await page.getByRole('button', { name: copy(locale).intro, exact: true }).waitFor();
      await shot('introduction');
      await startLesson(page, locale);
      await shot('exercise');
      await page
        .getByRole('button', { name: locale === 'de-DE' ? 'Hinweis 1' : 'Hint 1', exact: true })
        .click();
      await page
        .getByRole('heading', {
          name: locale === 'de-DE' ? 'Dein Hinweis' : 'Your hint',
          exact: true,
        })
        .waitFor();
      await shot('hint');
      const remaining = 22000 - (Date.now() - started);
      if (remaining > 0) await page.waitForTimeout(remaining);
      expect(errors).toEqual([]);
      await recording.stop();
      await page.close();
    } finally {
      await context.close();
    }
  });
