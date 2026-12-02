import { test as base, expect } from '@playwright/test';
import { localBackend } from './local-backend.mjs';
import { onboard } from './helpers.mjs';

export const test = base.extend({
  backend: async ({ baseURL }, use) => {
    const backend = localBackend();
    try {
      await use({
        ...backend,
        restoreSession: (page, locale, session) =>
          restoreLocalSession(page, locale, backend.storageKey, session, baseURL),
      });
    } finally {
      await backend.close();
    }
  },
});

async function restoreLocalSession(page, locale, storageKey, session, baseURL) {
  const marker = await page.request.get('/harmonia-qa-fixture.json');
  expect((await marker.json()).localAuth).toBe(true);
  await onboard(page, locale);
  const origin = new URL(baseURL).origin;
  // The binding result stays out of Playwright action parameters and is read once.
  await page.exposeBinding('takeLocalAuthSession', ({ frame }) => {
    if (frame !== page.mainFrame() || new URL(frame.url()).origin !== origin) return null;
    const value = session;
    session = null;
    return value;
  });
  await page.evaluate(async (key) => {
    const value = await window.takeLocalAuthSession();
    if (!value) throw new Error('Local Auth session unavailable');
    localStorage.setItem(key, JSON.stringify(value));
  }, storageKey);
}
