import { test, expect } from '@playwright/test';
import { onboard, audit, noOverflow } from './helpers.mjs';
import { createI18n } from '../../packages/i18n/src/instance.ts';

const NOTES = {
  de: { c: 'c¹', e: 'e¹', g: 'g¹', bass: 'C' },
  en: { c: 'C4', e: 'E4', g: 'G4', bass: 'C2' },
};

for (const locale of ['de-DE', 'en-US', 'en-GB'])
  test(`${locale}: play on the letter keys and on the staff, then listen`, async ({
    browser,
  }, info) => {
    const { t } = createI18n(locale === 'de-DE' ? 'de' : locale);
    const names = locale === 'de-DE' ? NOTES.de : NOTES.en;
    const context = await browser.newContext({ locale, viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const button = (name) => page.getByRole('button', { name, exact: true });
    const row = page.getByTestId('free-play-names');
    const written = () => row.locator('> *').allInnerTexts();
    const marked = page.getByRole('slider', { name: new RegExp(`${t('highlight.now')}$`) });
    try {
      await onboard(page, locale);
      await page.goto('/practice');
      await button(t('freePlay.title')).click();
      await expect(page.getByText(t('freePlay.start'), { exact: true })).toBeVisible();
      await audit(page);
      // Die Buchstaben spielen sofort, ohne erst die Klaviatur anzuklicken.
      await page.keyboard.press('a');
      await expect(page.getByText(t('freePlay.more'), { exact: true })).toBeVisible();
      await page.keyboard.press('d');
      expect(await written()).toEqual([names.c, names.e]);
      // Kürzel des Browsers bleiben ihm überlassen.
      await page.keyboard.press('Alt+g');
      expect(await written()).toEqual([names.c, names.e]);
      // Ein Klick auf den freien Platz setzt die dritte Note; g¹ liegt auf der zweiten Linie von unten.
      const free = page.getByRole('slider', { name: t('freePlay.free'), exact: true });
      const slot = await free.boundingBox();
      const [bottom, second] = await page
        .getByTestId('free-play-stage')
        .locator('svg line')
        .evaluateAll((lines) =>
          lines
            .map((line) => line.getBoundingClientRect())
            .filter(({ width }) => width > 400)
            .map(({ top }) => top)
            .sort((a, b) => b - a),
        );
      expect(second).toBeLessThan(bottom);
      await page.mouse.click(slot.x + slot.width / 2, second);
      expect(await written()).toEqual([names.c, names.e, names.g]);
      // Danach stellen die Pfeiltasten dieselbe Note.
      await page.keyboard.press('ArrowUp');
      await page.keyboard.press('ArrowDown');
      expect(await written()).toEqual([names.c, names.e, names.g]);
      await audit(page);
      await page.screenshot({ path: info.outputPath('free-play.png') });
      // Beim Anhören wandert die Markierung von der ersten zur letzten Note.
      const start = (await marked.boundingBox()).x;
      await button(t('freePlay.listen')).click();
      await expect.poll(async () => (await marked.boundingBox()).x).toBeLessThan(start - 100);
      await expect(button(t('freePlay.listen'))).toBeVisible();
      await expect.poll(async () => (await marked.boundingBox()).x).toBe(start);
      await button(t('freePlay.toBass')).click();
      await expect(page.getByText(t('freePlay.start'), { exact: true })).toBeVisible();
      await page.keyboard.press('a');
      expect(await written()).toEqual([names.bass]);
      for (const width of [390, 320]) {
        await page.setViewportSize({ width, height: 700 });
        await noOverflow(page);
        await audit(page);
      }
      await button(t('freePlay.toTreble')).click();
      expect(await written()).toEqual([names.c, names.e, names.g]);
      await button(t('freePlay.clear')).click();
      await expect(page.getByText(t('freePlay.start'), { exact: true })).toBeVisible();
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test('opened directly: the letter keys play at once and only the keyboard focus shows a frame', async ({
  page,
}) => {
  const { t } = createI18n('de');
  const focus = () =>
    page.evaluate(() => {
      const { outlineStyle, outlineOffset } = getComputedStyle(document.activeElement);
      return { frame: document.activeElement.dataset.focus, outlineStyle, outlineOffset };
    });
  await onboard(page, 'de-DE');
  await page.goto('/note-input');
  await expect(page.getByText(t('freePlay.start'), { exact: true })).toBeVisible();
  expect(await focus()).toMatchObject({ outlineStyle: 'none' });
  await page.keyboard.press('a');
  await expect(page.getByTestId('free-play-names').locator('> *')).toHaveText([NOTES.de.c]);
  // Mit der Tastatur erreichbar bleibt die ganze Seite; ihr Rahmen liegt innen und wird nicht abgeschnitten.
  await page.keyboard.press('Shift+Tab');
  expect(await focus()).toEqual({ frame: 'inside', outlineStyle: 'solid', outlineOffset: '-3px' });
});
