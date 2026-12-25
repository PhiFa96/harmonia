import { expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { catalogue } from '../../packages/content/src/authoring.ts';
import { lessonPlan, lessonEvent } from '../../packages/content/src/index.ts';
import {
  createLessonSession,
  answerLesson,
  expectedAnswer,
  nextLessonExercise,
} from '../../packages/exercises/src/index.ts';
import { audit, noOverflow } from './helpers.mjs';
import { test } from './local-auth-fixture.mjs';
const enabled = process.env.HARMONIA_QA_LOCAL_AUTH === '1';
async function seedLeague(backend) {
  const session = await backend.account('league');
  const token = session.access_token;
  await backend.api('/rest/v1/rpc/save_profile_settings', {
    method: 'POST',
    token,
    body: { patch: { displayName: 'PRIVATE PROFILE NAME' } },
  });
  const plan = lessonPlan(catalogue, 'notation.l1.staff.anchor');
  const id = randomUUID();
  let lesson = createLessonSession(plan, id);
  for (const item of lesson.initial.items)
    lesson = nextLessonExercise(answerLesson(lesson, expectedAnswer(item)));
  const event = lessonEvent(id, lesson, Date.now() - 1000, Date.now(), 'UTC');
  await backend.api('/functions/v1/access', {
    token,
    method: 'POST',
    body: {
      id,
      source: {
        kind: 'lesson',
        lessonId: event.lessonId,
        contentVersion: event.contentVersion,
        seed: event.seed,
        planKey: event.planKey,
      },
    },
  });
  await backend.api('/functions/v1/learning-sync', {
    token,
    method: 'POST',
    body: { events: [event], since: 0, rowFormat: 4, rewardFormat: 2 },
  });
  return session;
}

test.describe('local authenticated league integration', () => {
  test.skip(!enabled, 'Explicit local Auth fixture required; use tools/qa/export-local-auth.mjs.');
  for (const scenario of [
    { locale: 'de-DE', width: 375, colorScheme: 'light' },
    { locale: 'en-US', width: 1280, colorScheme: 'light' },
    { locale: 'en-GB', width: 375, colorScheme: 'dark', reducedMotion: 'reduce' },
  ])
    test(
      scenario.locale + ' real league, offline recovery and privacy',
      async ({ browser, backend }, testInfo) => {
        const session = await seedLeague(backend);
        await seedLeague(backend);
        const { width, ...options } = scenario;
        const context = await browser.newContext({
            ...options,
            timezoneId: 'Europe/Berlin',
            viewport: { width, height: 900 },
          }),
          page = await context.newPage();
        const de = scenario.locale.startsWith('de'),
          errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        try {
          await backend.restoreSession(page, scenario.locale, session);
          await page.goto('/leagues');
          const ownRow = page.getByRole('listitem', {
            name: de ? /Platz \d+ · Du · \d+ XP/ : /Rank \d+ · You · \d+ XP/,
          });
          await expect(ownRow).toBeVisible();
          await expect(
            page
              .getByRole('listitem', {
                name: de ? /Platz \d+ · Lernperson \d+ ·/ : /Rank \d+ · Learner \d+ ·/,
              })
              .first(),
          ).toBeVisible();
          await expect(page.getByText('PRIVATE PROFILE NAME', { exact: false })).toHaveCount(0);
          await expect(page.getByText(/Montag, 00:00 UTC|Monday at 00:00 UTC/)).toBeVisible();
          await expect(
            page.getByText(de ? /Im Web erscheinen Ergebnisse/ : /On the web, results appear/),
          ).toBeVisible();
          await audit(page);
          await noOverflow(page);
          await page.screenshot({
            path: testInfo.outputPath('leagues-authenticated.png'),
            fullPage: true,
          });
          const leagueRpc = '**/rest/v1/rpc/learner_league';
          const refresh = page.getByRole('button', {
            name: de ? 'Liga aktualisieren' : 'Refresh league',
            exact: true,
          });
          const stale = page.getByText(
            de
              ? /Diese Rangliste stammt vom letzten Abruf/
              : /This leaderboard shows the last update/,
          );
          await context.route(leagueRpc, (route) => route.abort('internetdisconnected'));
          await refresh.click();
          await expect(stale).toBeVisible();
          await expect(ownRow).toBeVisible();
          await context.unroute(leagueRpc);
          const [refreshed] = await Promise.all([
            page.waitForResponse(
              (response) =>
                response.url().endsWith('/rest/v1/rpc/learner_league') &&
                response.request().method() === 'POST',
            ),
            refresh.click(),
          ]);
          expect(refreshed.status()).toBe(200);
          await expect(stale).toHaveCount(0);
          await page.reload();
          await expect(ownRow).toBeVisible();
          expect(errors).toEqual([]);
        } finally {
          await context.close();
        }
      },
    );
});
