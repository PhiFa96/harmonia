import { expect, test } from '@playwright/test';
import { onboard } from './helpers.mjs';

for (const locale of ['de-DE', 'en-US', 'en-GB']) {
  test(locale + ' core web reference media', async ({ browser, request }, info) => {
    const response = await request.get('/harmonia-qa-fixture.json');
    const fixture = response.ok() ? await response.json() : null;
    test.skip(
      fixture?.variant !== 'production' || fixture.releaseScope !== 'kern-v1',
      'Requires isolated core export',
    );
    const context = await browser.newContext({ locale, viewport: { width: 440, height: 956 } });
    try {
      const page = await context.newPage();
      await page.goto('/');
      await expect(page.getByTestId('setup-next')).toBeVisible();
      await page.screenshot({ path: info.outputPath('onboarding.png') });
      await onboard(page, locale, { navigate: false });
      await page.screenshot({ path: info.outputPath('learning.png') });
      await page.goto('/practice');
      await expect(
        page.getByRole('tab', { name: locale === 'de-DE' ? 'Üben' : 'Practice' }),
      ).toBeVisible();
      await page.screenshot({ path: info.outputPath('practice.png') });
    } finally {
      await context.close();
    }
  });
}
