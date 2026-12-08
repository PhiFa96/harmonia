import { test, expect } from '@playwright/test';
import { catalogue } from '../../packages/content/src/authoring.ts';
import { lessonEvent, resolveLesson } from '../../packages/content/src/index.ts';
import {
  createLessonSession,
  currentItem,
  expectedAnswer,
  answerLesson,
  nextLessonExercise,
} from '../../packages/exercises/src/index.ts';
import { audit, copy, noOverflow, onboard } from './helpers.mjs';

const lessonId = 'rhythm.l1.values.fill';

// Seed a completed attempt in the disposable browser's guest database so the real lesson can be reopened.
async function seedGuestLesson(page) {
  const scriptUrls = await page
    .locator('script[src]')
    .evaluateAll((nodes) => nodes.map((node) => node.src));
  const scripts = await Promise.all(
    scriptUrls.map(async (url) => (await page.request.get(url)).text()),
  );
  const workerPath = scripts
    .map((js) => js.match(/[^"'\s]*\/worker-[a-z\d]+\.js/u)?.[0])
    .find(Boolean);
  expect(workerPath).toBeTruthy();
  const lesson = resolveLesson(catalogue, lessonId);
  let session = createLessonSession(lesson, 'k3-browser');
  while (session.phase === 'initial')
    session = nextLessonExercise(
      answerLesson(session, expectedAnswer(currentItem(session.initial))),
    );
  const event = lessonEvent('k3-browser-fixture', session, 1, 2);
  await page.goto('/metadata.json');
  await page.evaluate(
    async ({ workerPath, event }) => {
      const worker = new Worker(workerPath);
      let id = 0;
      async function rpc(type, data) {
        return new Promise((resolve, reject) => {
          const requestId = ++id;
          worker.onmessage = ({ data: response }) => {
            if (
              response.id !== requestId &&
              !(type === 'shutdown' && response.type === 'workerShutdown')
            )
              return;
            if (response.error) reject(new Error(type + ': ' + response.error));
            else resolve(response.result);
          };
          worker.onerror = (event) => reject(new Error(event.message));
          worker.postMessage({ id: requestId, type, data, isSync: false });
        });
      }
      const db = { nativeDatabaseId: 1 };
      try {
        await rpc('open', { ...db, databasePath: '/harmonia-learning.db', options: {} });
        const json = JSON.stringify(event).replaceAll("'", "''");
        await rpc('exec', {
          ...db,
          source: `INSERT INTO learning_events(scope,id,payload) VALUES ('guest','k3-browser-fixture','${json}')`,
        });
        await rpc('close', db);
        await rpc('shutdown', {});
      } finally {
        worker.terminate();
      }
    },
    { workerPath, event },
  );
}

for (const locale of ['de-DE', 'en-US', 'en-GB'])
  test(locale + ' Wiederholungszeichen auf der Einführungskarte', async ({ browser }, info) => {
    test.setTimeout(180000);
    const context = await browser.newContext({ locale, viewport: { width: 390, height: 900 } });
    try {
      const page = await context.newPage();
      await onboard(page, locale);
      await seedGuestLesson(page);
      await page.goto('/lesson?id=' + lessonId);
      const next = page.getByRole('button', { name: copy(locale).intro, exact: true });
      await next.click();
      await next.click();
      await expect(
        page.getByText(
          locale === 'de-DE' ? 'Ein Abschnitt erklingt zweimal' : 'A section is played twice',
          { exact: true },
        ),
      ).toBeVisible();
      const begin = page.locator('svg text').filter({ hasText: '\uE040' });
      const end = page.locator('svg text').filter({ hasText: '\uE041' });
      await expect(begin).toBeInViewport();
      const play = page.getByRole('button', {
        name: locale === 'de-DE' ? 'Klangbeispiel' : 'Sound example',
        exact: true,
      });
      await play.click();
      await expect(
        page.getByRole('button', {
          name: locale === 'de-DE' ? 'Wiedergabe stoppen' : 'Stop playback',
          exact: true,
        }),
      ).toBeVisible();
      await audit(page);
      await noOverflow(page);
      await page.screenshot({ path: info.outputPath('wiederholungszeichen.png'), fullPage: true });
      await page.getByTestId('lesson-example-scroll').evaluate((node) => {
        node.scrollLeft = node.scrollWidth;
      });
      await expect(end).toBeInViewport();
      await page.screenshot({ path: info.outputPath('wiederholungsende.png'), fullPage: true });
    } finally {
      await context.close();
    }
  });
