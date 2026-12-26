import { expect, test } from '@playwright/test';
import { audit, onboard, settled } from './helpers.mjs';

const disabled = [
  'tutor',
  'tutor-task',
  'leagues',
  'rush',
  'duel',
  'daily-puzzle',
  'friends',
  'tuner',
  'choir',
  'part-writing',
  'history-journey',
  'level-five',
  'exam',
];

for (const locale of ['de-DE', 'en-US', 'en-GB']) {
  test(
    locale + ' production core excludes disabled tabs and deep links',
    async ({ browser, request }) => {
      const response = await request.get('/harmonia-qa-fixture.json');
      const fixture = response.ok() ? await response.json() : null;
      test.skip(
        fixture?.variant !== 'production' || fixture.releaseScope !== 'kern-v1',
        'Requires an isolated production core export',
      );
      test.setTimeout(180000);
      const context = await browser.newContext({ locale });
      try {
        const page = await context.newPage();
        await onboard(page, locale);
        const tabs = page.getByRole('tab');
        await expect(tabs).toHaveCount(3);
        await page.goto('/practice');
        await expect(page.getByRole('tab')).toHaveCount(3);
        await expect(
          page.locator('a[href]').filter({ hasText: /Tutor|Ligen|Leagues/iu }),
        ).toHaveCount(0);
        // Die Verkaufsfassung nennt nichts, was sie nicht enthält. Nur der Text der freiwilligen Statistik
        // bleibt, wie er ist: Auf seinen Wortlaut bezieht sich die gespeicherte Einwilligung.
        for (const [route, words] of [
          ['profile', /Tutor|Liga|League|\bMax\b/u],
          ['preferences', /Tutor|Liga|League|\bMax\b/u],
          ['subscription', /Tutor|Liga|League|\bMax\b/u],
          ['cancel-subscription', /Tutor|Liga|League|\bMax\b/u],
          ['legal', /Tutor|Liga|League|\bMax\b/u],
          ['privacy', /Liga|League|\bMax\b/u],
        ]) {
          await page.goto('/' + route);
          await settled(page);
          await expect(page.getByRole('heading').first()).toBeVisible();
          await expect(page.getByText(words)).toHaveCount(0);
        }
        const notFound =
          locale === 'de-DE' ? 'Diese Seite gibt es nicht.' : 'This page could not be found.';
        for (const route of disabled) {
          await page.goto('/' + route);
          await expect(page.getByText(notFound, { exact: true }).last()).toBeVisible();
        }
        const home = locale === 'de-DE' ? 'Zum Lernbereich' : 'Go to learning';
        await audit(page);
        await page.getByRole('button', { name: home }).click();
        await expect(page).toHaveURL(/\/$/u);
        await expect(
          page.getByRole('tab', { name: locale === 'de-DE' ? 'Lernen' : 'Learn' }),
        ).toBeVisible();
      } finally {
        await context.close();
      }
    },
  );
}
