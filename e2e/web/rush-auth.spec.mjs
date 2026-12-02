// Real local JWT/Edge/Postgres; only own disposable fixture accounts.
import { expect } from '@playwright/test';
import { createRng, generateExercise, expectedAnswer } from '../../packages/exercises/src/index.ts';
import { audit, noOverflow } from './helpers.mjs';
import { test } from './local-auth-fixture.mjs';
const enabled = process.env.HARMONIA_QA_LOCAL_AUTH === '1';
const postRun = (page, action) =>
  page.waitForResponse(
    (r) =>
      r.url().endsWith('/functions/v1/rush') &&
      r.request().method() === 'POST' &&
      r.request().postDataJSON()?.action === action,
  );
test.describe('authenticated Theory Rush', () => {
  test.skip(!enabled, 'Explicit local Auth fixture build required.');
  for (const scenario of [
    { locale: 'de-DE', mode: 'three', label: '3 Minuten', width: 375 },
    { locale: 'en-US', mode: 'five', label: '5 minutes', width: 1280 },
    { locale: 'en-GB', mode: 'survival', label: 'Survival', width: 375 },
  ])
    test(
      scenario.locale + ' ' + scenario.mode + ' verified run, reconnect and leaderboard',
      async ({ browser, backend }, testInfo) => {
        const session = await backend.account('rush');
        const context = await browser.newContext({
            locale: scenario.locale,
            viewport: { width: scenario.width, height: 900 },
            colorScheme: scenario.locale === 'en-GB' ? 'dark' : 'light',
            reducedMotion: 'reduce',
          }),
          page = await context.newPage();
        const de = scenario.locale === 'de-DE',
          errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        try {
          await backend.restoreSession(page, scenario.locale, session);
          await page.goto('/rush');
          await page.getByRole('button', { name: scenario.label, exact: true }).click();
          const started = postRun(page, 'start');
          await page
            .getByRole('button', { name: de ? 'Lauf starten' : 'Start run', exact: true })
            .click();
          const startResponse = await started;
          expect(startResponse.status()).toBe(200);
          let run = await startResponse.json();
          expect(run.mode).toBe(scenario.mode);
          await page.getByTestId('exercise-question').waitFor();
          await expect(
            page.getByRole('button', { name: /^Hinweis [123]$|^Hint [123]$/ }),
          ).toHaveCount(0);
          await audit(page);
          await noOverflow(page);
          for (let i = 0; i < 5; i++) {
            const item = generateExercise(run.question.spec, createRng(run.question.seed)),
              right = expectedAnswer(item);
            const value = i < 2 ? right : item.choices.find((c) => c !== right);
            await page.getByTestId('answer-' + value).click();
            await page.waitForTimeout(400); // Exercise the actual server response-time bound.
            const answered = postRun(page, 'answer');
            await page.getByRole('button', { name: de ? 'Prüfen' : 'Check', exact: true }).click();
            const response = await answered;
            expect(response.status()).toBe(200);
            run = await response.json();
            await page.getByTestId('exercise-next').click();
            if (i === 1) {
              await page.reload();
              await page.getByTestId('exercise-question').waitFor();
              await expect(
                page.getByText(
                  de ? 'Aufgabe 3 · Schwierigkeitsstufe 1' : 'Question 3 · Difficulty level 1',
                  { exact: true },
                ),
              ).toBeVisible();
              await context.route('**/functions/v1/rush', (route) =>
                route.abort('internetdisconnected'),
              );
              await page
                .getByTestId(
                  'answer-' +
                    expectedAnswer(
                      generateExercise(run.question.spec, createRng(run.question.seed)),
                    ),
                )
                .click();
              await page
                .getByRole('button', { name: de ? 'Prüfen' : 'Check', exact: true })
                .click();
              await expect(page.getByRole('alert')).toContainText(de ? 'Verbindung' : 'connection');
              await context.unroute('**/functions/v1/rush');
              const [resumed] = await Promise.all([
                page.waitForResponse(
                  (response) =>
                    response.url().endsWith('/functions/v1/rush') &&
                    response.request().method() === 'GET',
                ),
                page
                  .getByRole('button', {
                    name: de ? 'Bestätigten Stand laden' : 'Load confirmed progress',
                    exact: true,
                  })
                  .click(),
              ]);
              expect(resumed.status()).toBe(200);
              expect((await resumed.json()).run).toMatchObject({ id: run.id, index: run.index });
              await expect(page.getByRole('alert')).toHaveCount(0);
            }
          }
          expect(run.state).toBe('finished');
          expect(run.xp).toBe(2);
          await expect(
            page.getByText(de ? '2 XP wurden gutgeschrieben.' : '2 XP has been credited.', {
              exact: true,
            }),
          ).toBeVisible();
          await expect(page.getByTestId('rush-own-rank')).toContainText('20');
          await expect(
            page.getByRole('button', { name: de ? 'Lauf starten' : 'Start run', exact: true }),
          ).toBeDisabled();
          await page.getByRole('button', { name: de ? 'Freunde' : 'Friends', exact: true }).click();
          await expect(page.getByTestId('rush-own-rank')).toContainText('20');
          await audit(page);
          await noOverflow(page);
          await page.screenshot({
            path: testInfo.outputPath('rush-confirmed.png'),
            fullPage: true,
          });
          expect(errors).toEqual([]);
        } finally {
          await context.close();
        }
      },
    );
});
