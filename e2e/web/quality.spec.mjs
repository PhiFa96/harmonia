import { test, expect } from '@playwright/test';
import {
  audit,
  copy,
  deliveredFonts,
  expandFirstLesson,
  noOverflow,
  onboard,
  openFirstTask,
  settled,
  startLesson,
} from './helpers.mjs';
for (const scenario of [
  { name: 'DE phone', locale: 'de-DE', width: 375, colorScheme: 'light' },
  { name: 'US keyboard', locale: 'en-US', width: 1280, colorScheme: 'light' },
  {
    name: 'UK dark reduced motion',
    locale: 'en-GB',
    width: 375,
    colorScheme: 'dark',
    reducedMotion: 'reduce',
  },
])
  test(
    scenario.name + ' guest learning, reload, keyboard and accessibility',
    async ({ browser }, testInfo) => {
      const context = await browser.newContext({
        locale: scenario.locale,
        colorScheme: scenario.colorScheme,
        reducedMotion: scenario.reducedMotion ?? 'no-preference',
        viewport: { width: scenario.width, height: 900 },
      });
      await context.addInitScript(() => {
        if (window.Notification)
          window.Notification.requestPermission = () => {
            throw new Error('Unrequested notification permission');
          };
      });
      const page = await context.newPage(),
        errors = [],
        unexpected = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('request', (r) => {
        if (/\/functions\/v1\/analytics|api\.anthropic|revenuecat/.test(r.url()))
          unexpected.push(r.url());
      });
      try {
        await page.goto('/');
        await page.getByTestId('setup-next').waitFor();
        await audit(page);
        await noOverflow(page);
        const first = page.getByTestId('setup-choice-device');
        await first.focus();
        await page.keyboard.press('ArrowRight');
        await expect(page.getByTestId('setup-choice-de')).toHaveAttribute('aria-checked', 'true');
        // Restore device locale before going through the real persisted guest flow.
        await first.focus();
        await page.keyboard.press('Space');
        await expect(first).toHaveAttribute('aria-checked', 'true');
        await expect(page.locator('html')).toHaveAttribute(
          'lang',
          scenario.locale.startsWith('de') ? 'de' : scenario.locale,
        );
        // Keep this page: reloading here can precede the asynchronous SQLite preference save.
        await onboard(page, scenario.locale, { navigate: false });
        await audit(page);
        await deliveredFonts(page);
        await page.screenshot({ path: testInfo.outputPath('learning-path.png'), fullPage: true });
        await noOverflow(page);
        await page.reload();
        await page
          .getByRole('button', { name: copy(scenario.locale).open, exact: true })
          .or(
            page.getByRole('heading', {
              name: scenario.locale.startsWith('de') ? 'Dein Lernpfad' : 'Your learning path',
              exact: true,
            }),
          )
          .first()
          .waitFor();
        await expandFirstLesson(page, scenario.locale);
        await startLesson(page, scenario.locale);
        await audit(page);
        await deliveredFonts(page);
        await context.setOffline(true);
        await page
          .getByRole('button', {
            name: scenario.locale.startsWith('de') ? 'Hinweis 1' : 'Hint 1',
            exact: true,
          })
          .click();
        await expect(
          page.getByText(
            scenario.locale.startsWith('de')
              ? 'Dein aktueller Stand ist auf diesem Gerät gespeichert.'
              : 'Your current progress is saved on this device.',
            { exact: true },
          ),
        ).toBeVisible();
        await context.setOffline(false);
        await page.reload();
        await page.getByRole('button', { name: copy(scenario.locale).resume, exact: true }).click();
        await expect(
          page.getByRole('heading', {
            name: scenario.locale.startsWith('de') ? 'Dein Hinweis' : 'Your hint',
            exact: true,
          }),
        ).toBeVisible();
        await page.getByTestId('exercise-question').waitFor();
        await page.goto('/profile');
        const appearance = page.getByRole('button', {
          name: new RegExp('^' + copy(scenario.locale).appearance + ','),
        });
        await appearance.focus();
        if (scenario.reducedMotion === 'reduce') {
          await page.evaluate(() => {
            window.__sheetOpacityProbe = new Promise((resolve) => {
              const samples = [];
              const observer = new MutationObserver(() => {
                const panel = document.querySelector('[data-testid="bottom-sheet-panel"]');
                if (!panel) return;
                observer.disconnect();
                const end = performance.now() + 250;
                const sample = () => {
                  samples.push(Number(getComputedStyle(panel).opacity));
                  if (performance.now() < end) requestAnimationFrame(sample);
                  else resolve(samples);
                };
                sample();
              });
              observer.observe(document.body, { childList: true, subtree: true });
            });
          });
        }
        await appearance.click();
        const dialog = page.getByRole('dialog', {
          name: copy(scenario.locale).appearance,
          exact: true,
        });
        await expect(dialog).toBeVisible();
        await audit(page);
        if (scenario.reducedMotion === 'reduce') {
          const samples = await page.evaluate(() => window.__sheetOpacityProbe);
          expect(samples.length).toBeGreaterThan(0);
          expect(samples.every((opacity) => opacity >= 0.999)).toBe(true);
        }
        await page.setViewportSize({ width: scenario.width, height: 420 });
        await dialog.evaluate((element) => {
          for (const node of element.querySelectorAll('*')) {
            if (
              !(node instanceof HTMLElement) ||
              !Array.from(node.childNodes).some(
                (child) => child.nodeType === Node.TEXT_NODE && child.textContent.trim(),
              )
            )
              continue;
            const style = getComputedStyle(node);
            node.style.fontSize = parseFloat(style.fontSize) * 2 + 'px';
            node.style.lineHeight = parseFloat(style.lineHeight) * 2 + 'px';
          }
        });
        await page.screenshot({ path: testInfo.outputPath('dialog-large-text.png') });
        const box = await page.getByTestId('bottom-sheet-panel').boundingBox();
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height).toBeLessThanOrEqual(421);
        await page.getByRole('radio').first().focus();
        await page.keyboard.press('ArrowDown');
        // Pfeile bewegen nur den Fokus; erst Leertaste übernimmt und schließt (WCAG 3.2.2).
        await expect(dialog).toBeVisible();
        await expect(page.getByRole('radio').nth(1)).toBeFocused();
        await page.keyboard.press('Space');
        await expect(dialog).toBeHidden();
        await expect(appearance).toBeFocused();
        await page.setViewportSize({ width: scenario.width, height: 900 });
        await page.goto('/privacy');
        await page
          .getByRole('heading', {
            name: scenario.locale.startsWith('de')
              ? 'Freiwillige Nutzungsstatistik'
              : 'Optional usage statistics',
            exact: true,
          })
          .waitFor();
        await audit(page);
        await noOverflow(page);
        await page.goto('/does-not-exist-qa');
        await page
          .getByRole('heading', {
            name: scenario.locale.startsWith('de')
              ? 'Diese Seite gibt es nicht.'
              : 'This page could not be found.',
            exact: true,
          })
          .last()
          .waitFor();
        await audit(page);
        expect(errors).toEqual([]);
        expect(unexpected).toEqual([]);
      } finally {
        await context.close();
      }
    },
  );
for (const path of ['/legal', '/privacy', '/cancel-subscription', '/withdraw'])
  test('Public accessible ' + path, async ({ page }) => {
    await page.goto(path);
    await page.getByRole('heading').last().waitFor();
    await audit(page);
    await page.setViewportSize({ width: 320, height: 800 });
    await noOverflow(page);
  });
// Regressionswache: Der Web-Export zeigte /_sitemap auch vor `sitemap: false` nicht an (Gegenprobe
// 16.10.2026, mit und ohne abgeschlossenes Onboarding). Die Option sichert Entwicklung/native Deep Links ab.
test('Interne Routenübersicht /_sitemap wird nicht ausgeliefert', async ({ page }) => {
  await page.goto('/_sitemap');
  await page
    .getByRole('heading', { name: /Diese Seite gibt es nicht\.|This page could not be found\./ })
    .last()
    .waitFor();
  await expect(page.getByText('_sitemap', { exact: false })).toHaveCount(0);
});
test('Die erste Aufgabe passt in ein Laptopfenster und leuchtet beim Anhören', async ({ page }) => {
  // So niedrig ist das Fenster auf einem kleinen MacBook mit Leisten und Dock.
  await page.setViewportSize({ width: 1440, height: 720 });
  await page.goto('/');
  await openFirstTask(page);
  await audit(page);
  const listen = page.getByRole('button', { name: 'Töne anhören', exact: true });
  for (const part of [
    page.getByRole('heading', { name: 'Deine erste kleine Aufgabe' }),
    listen,
    ...['up', 'same', 'down'].map((way) => page.getByTestId('answer-interval-direction:' + way)),
    page.getByRole('button', { name: 'Prüfen', exact: true }),
  ])
    await expect(part).toBeInViewport({ ratio: 1 });
  await expect(page.getByTestId('piece-marker')).toHaveCount(0);
  await listen.click();
  await expect(page.getByTestId('piece-marker')).toBeVisible();
  // Eine Antwort unterbricht den Klang nicht, erst „Prüfen“ hält ihn an.
  await page.getByTestId('answer-interval-direction:up').click();
  await expect(page.getByRole('button', { name: 'Stopp', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Prüfen', exact: true }).click();
  await expect(listen).toBeVisible();
  await expect(page.getByTestId('piece-marker')).toHaveCount(0);
});
// Karten, die nach dem Startbild noch dazukommen, schöben alles darunter weg.
test('Lernen, Üben und Profil erscheinen in einem Stück', async ({ page }) => {
  await page.addInitScript(() => {
    globalThis.moved = 0;
    let shown = Infinity;
    new MutationObserver((_, observer) => {
      if (document.getElementById('start')?.className !== 'done') return;
      // Das erste Bild danach liegt noch unter dem deckenden Startbild.
      shown = performance.now() + 50;
      observer.disconnect();
    }).observe(document, { subtree: true, attributeFilter: ['class'] });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        if (entry.startTime > shown) globalThis.moved += entry.value;
    }).observe({ type: 'layout-shift' });
  });
  await onboard(page, 'de-DE');
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of ['/', '/practice', '/profile']) {
      await page.goto(path);
      await expect(page.locator('#start')).toHaveCount(0);
      await page.waitForTimeout(700);
      expect
        .soft(await page.evaluate(() => globalThis.moved), `${path}, ${width} px`)
        .toBeLessThan(0.01);
    }
  }
  // Der Code aller Seiten ist schon da. Einzeln nachgeladen bliebe jede beim ersten Öffnen kurz leer.
  const loaded = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') loaded.push(request.url());
  });
  await page.getByRole('button', { name: 'Lernziele anpassen' }).click();
  await page.waitForURL('/preferences');
  await page.getByRole('heading').last().waitFor();
  expect(loaded).toEqual([]);
});
// axe prüft nicht, ob der Fokus zu sehen ist: Karten schneiden einen äußeren Rahmen ab, Nachbarn verdecken ihn.
for (const [path, stops] of [
  ['/profile', 12],
  ['/note-input', 6],
])
  test('Der Tastaturfokus ist an jedem Halt zu sehen ' + path, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await onboard(page, 'de-DE');
    await page.goto(path);
    await page.getByRole('heading').last().waitFor();
    await settled(page);
    /** Streifen an der oberen und unteren Kante des Elements, das gerade den Fokus hat */
    const edges = async () => {
      const { x, y, width, height } = await page.evaluate(() =>
        document.activeElement.getBoundingClientRect().toJSON(),
      );
      const strip = (top) =>
        page.screenshot({ clip: { x, y: Math.max(0, top - 6), width, height: 12 } });
      return [await strip(y), await strip(y + height)];
    };
    for (let stop = 1; stop <= stops; stop++) {
      await page.keyboard.press('Tab');
      const name = await page.evaluate(
        () => document.activeElement.ariaLabel ?? document.activeElement.textContent.slice(0, 40),
      );
      const shown = await edges();
      const hide = await page.addStyleTag({
        content:
          '*:focus { outline: none !important; box-shadow: none !important; } *:focus::after { display: none; }',
      });
      const hidden = await edges();
      await hide.evaluate((node) => {
        node.remove();
      });
      for (const [index, edge] of ['oben', 'unten'].entries())
        expect
          .soft(shown[index].equals(hidden[index]), `Halt ${stop}, „${name}“, ${edge}`)
          .toBe(false);
    }
  });
