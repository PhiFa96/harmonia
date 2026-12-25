import { test, expect } from '@playwright/test';
import { onboard, audit, noOverflow } from './helpers.mjs';
import { RESOURCES } from '../../packages/i18n/src/resources.ts';
import { contentTranslator } from '../../packages/i18n/src/instance.ts';
import { pieceMessages } from '../../packages/i18n/src/pieces-draft.ts';
import { pieces } from '../../packages/content/src/pieces-draft.ts';

const production = process.env.HARMONIA_QA_VARIANT === 'production';

for (const locale of ['de-DE', 'en-US', 'en-GB']) {
  const language = locale === 'de-DE' ? 'de' : locale;
  const ui = RESOURCES[locale === 'de-DE' ? 'de' : 'en-US'].translation.pieces;
  const common = RESOURCES[locale === 'de-DE' ? 'de' : 'en-US'].translation.exercise;
  const translate = contentTranslator(language, pieceMessages);
  const title = (id) => translate(`content.pieces.${id}.title`);

  if (production)
    test(`${locale}: production offers no draft pieces`, async ({ browser }) => {
      const context = await browser.newContext({ locale });
      try {
        const page = await context.newPage();
        await onboard(page, locale);
        await page.goto('/pieces');
        await expect(page.getByText(ui.unavailable, { exact: true })).toBeVisible();
        for (const { id } of pieces) await expect(page.getByText(title(id))).toHaveCount(0);
        await page.goto('/practice');
        await expect(page.getByRole('button', { name: ui.open })).toHaveCount(0);
      } finally {
        await context.close();
      }
    });
  else
    test(`${locale}: read along, choose a voice and hear a spot`, async ({ browser }, info) => {
      const context = await browser.newContext({ locale, viewport: { width: 390, height: 900 } });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      const button = (name) => page.getByRole('button', { name, exact: true });
      const marker = page.getByTestId('piece-marker');
      try {
        await onboard(page, locale);
        await page.goto('/practice');
        await button(ui.open).click();
        for (const { id } of pieces) await expect(button(title(id))).toBeVisible();
        await audit(page);
        await noOverflow(page);
        await button(title('ode')).click();
        await button(ui.play).click();
        await expect(marker).toBeVisible();
        const first = (await marker.boundingBox()).x;
        const left = () => marker.evaluate((node) => parseFloat(node.style.left));
        const start = await left();
        await expect.poll(left, { timeout: 15000 }).toBeGreaterThan(start + 350);
        // Die Markierung bleibt beim Mitlaufen im sichtbaren Ausschnitt.
        const box = await marker.boundingBox();
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(390);
        expect(first).toBeLessThan(200);
        await page.screenshot({ path: info.outputPath('ode.png') });
        await button(common.stop).click();
        await expect(marker).toHaveCount(0);
        await button(ui.back).click();
        await button(title('chorale')).click();
        await page.getByRole('button', { name: new RegExp(ui.parts) }).click();
        await page.getByRole('radio', { name: ui.part_tenor, exact: true }).click();
        await button(ui.playSpot.replace('{{number}}', '2')).click();
        await expect(marker).toBeVisible();
        // Die Noten kommen ins Bild, obwohl der Knopf darunter liegt.
        await expect(marker).toBeInViewport({ ratio: 0.9 });
        await page.screenshot({ path: info.outputPath('chorale.png') });
        await audit(page);
        await noOverflow(page);
        // Die Stelle endet von selbst.
        await expect(marker).toHaveCount(0, { timeout: 15000 });
        await expect(button(ui.play)).toBeVisible();
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
}
