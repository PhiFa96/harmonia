// Echte Ansichten der App für die Website: pnpm website:shots [--app-dir <Export>]
// Nimmt die Fassung auf, die verkauft wird (`RELEASE_SCOPE=kern-v1 pnpm qa:build --production`), je
// Sprache hell und dunkel, dazu das Vorschaubild für geteilte Links. Nach sichtbaren Änderungen an der
// App neu ausführen und einchecken.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { copy, onboard, startLesson } from '../../e2e/web/helpers.mjs';
import { createI18n } from '../../packages/i18n/src/index.ts';
import { createPreviewServer } from '../serve-web.mjs';
import { buildSite } from './build.mjs';
import { locales, pagePath, slug } from './model.mjs';
import { SHARE_SIZE } from './render.mjs';

export const SHOTS_DIR = fileURLToPath(new URL('../../website/shots/', import.meta.url));
/** Bilder je Sprache; ihre Maße stehen in shots.json. */
export const SHOTS = ['answer', 'sound', 'keys', 'path', 'mistake', 'pieces'];
/** Feste Uhr: Aus ihr entstehen die Aufgaben, so zeigen alle Sprachen dieselben. */
const CLOCK = new Date('2026-10-05T10:00:00+02:00');
const PHONE = { width: 390, height: 844 };
/** Bühne ohne Rand und ohne Knöpfe; das Handy ragt unten aus dem Bild. */
const SHARE_STYLE = `
  body { overflow: hidden }
  header, footer, .skip, .stage .lead, .actions, .note-line, main > section:not(.hero) { display: none }
  main, main > .hero { max-width: none; padding: 0 }
  .stage { width: 100vw; height: 100vh; margin: 0; padding-inline: 72px; border-radius: 0; overflow: hidden }
  .hero-copy { padding-block: 64px 0 }
  .hero-ribbon.wide { clip-path: none }
  .stage .brand { margin-block-end: 28px; color: inherit; font-size: 34px }
  .stage .brand img { width: 56px; height: 56px; border-radius: 13px; box-shadow: 0 0 0 1.5px #ffffff59 }
  h1 { font-size: 74px }
  .phone { align-self: start; margin-block: 64px 0 }
`;
/** Rand über und unter einem Ausschnitt; Schatten und Unterkanten der Karten bleiben darin sichtbar. */
const MARGIN = 12;

/** Richtige Antwort allein aus dem Notenbild: Lage des Notenkopfs im Violinschlüssel. */
const correctAnswer = (page) =>
  page.locator('svg:visible').evaluateAll((drawings) => {
    const heads = ['\uE0A2', '\uE0A3', '\uE0A4'];
    const isHead = (text) => heads.includes(text.textContent);
    const score = drawings.find((svg) => [...svg.querySelectorAll('text')].some(isHead));
    const number = (node, name) => Number(node.getAttribute(name));
    const lines = [...score.querySelectorAll('line')]
      .filter((line) => number(line, 'y1') === number(line, 'y2'))
      .filter((line) => number(line, 'x2') - number(line, 'x1') > 100)
      .map((line) => number(line, 'y1'));
    const staff = [...new Set(lines)].sort((a, b) => a - b);
    const head = number([...score.querySelectorAll('text')].find(isHead), 'y');
    const step = Math.round((staff[4] - head) / ((staff[1] - staff[0]) / 2));
    const place = step % 2 === 0 ? `line:${step / 2 + 1}` : `space:${(step + 1) / 2}`;
    const byPlace = `answer-${place}`;
    return document.querySelector(`[data-testid="${byPlace}"]`)
      ? byPlace
      : `answer-${['E', 'F', 'G', 'A', 'B', 'C', 'D'][step % 7]}:0`;
  });

/** Oberer und unterer Rand der Karte um ein Element, erkennbar an ihren runden Ecken */
const cardAround = (locator) =>
  locator.evaluate((node) => {
    let card = node;
    while (parseFloat(getComputedStyle(card).borderTopLeftRadius) < 20) card = card.parentElement;
    const { top, bottom } = card.getBoundingClientRect();
    return { top, bottom };
  });

async function capture(browser, base, locale, encode) {
  const text = copy(locale);
  const { t } = createI18n(locale === 'de-DE' ? 'de' : locale);
  const context = await browser.newContext({
    baseURL: base,
    locale,
    timezoneId: 'Europe/Berlin',
    viewport: PHONE,
    // Die Bilder zeigen die App auf dem Handy, also mit den Hinweisen für den Finger.
    hasTouch: true,
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.clock.setFixedTime(CLOCK);
  const button = (name) => page.getByRole('button', { name, exact: true });
  const sizes = {};
  /**
   * Dieselbe Stelle hell und dunkel; die App folgt der Einstellung des Geräts sofort. `ready` bringt
   * die Seite vor jeder Aufnahme in den gewünschten Zustand.
   */
  const shoot = async (name, { top, bottom }, { margin = MARGIN, ready } = {}) => {
    const y = Math.round(top) - margin;
    const clip = { x: 0, y, width: PHONE.width, height: Math.round(bottom) + margin - y };
    await page.mouse.move(0, 0);
    for (const colorScheme of ['dark', 'light']) {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.waitForTimeout(400);
      await ready?.();
      const file = colorScheme === 'dark' ? `${name}-dark` : name;
      const image = await encode(await page.screenshot({ clip }));
      writeFileSync(join(SHOTS_DIR, slug(locale), `${file}.webp`), image);
    }
    sizes[name] = { width: clip.width, height: clip.height };
  };

  const question = page.getByTestId('exercise-question');
  const next = page.getByTestId('exercise-next');
  /** Antwortet und prüft; die Rückmeldung bleibt stehen. `choose` wählt statt der richtigen Antwort. */
  const answer = async (choose = (right) => right) => {
    await question.waitFor();
    await page.getByTestId(await choose(await correctAnswer(page))).click();
    await button(text.check).click();
    await next.waitFor();
  };
  const wrong = (right) =>
    page
      .getByRole('radio')
      .evaluateAll((all, id) => all.map((n) => n.dataset.testid).find((t) => t !== id), right);
  const finishLesson = async () => {
    const review = button(t('lesson.reviewStart'));
    const done = page.getByTestId('lesson-next');
    for (let step = 0; step < 40; step++) {
      await question.or(review).or(done).first().waitFor();
      if (await done.count()) return;
      if (await review.count()) await review.click();
      else {
        await answer();
        await next.click();
        await page.waitForTimeout(120);
      }
    }
    throw Error('Lesson did not end');
  };

  await onboard(page, locale);
  await page.goto('/lesson?id=notation.l1.staff.anchor');
  const example = page.getByTestId('lesson-example-scroll');
  await example.waitFor();
  await shoot('sound', await cardAround(example));

  await startLesson(page, locale);
  await answer();
  // Ohne die Rechtslinks, die nur das Web unter der App zeigt
  const legal = await page.getByRole('link', { name: t('legal.footer') }).boundingBox();
  await shoot('answer', { top: 0, bottom: legal.y }, { margin: 0 });
  await next.click();
  await answer(wrong);
  const keys = await page.getByRole('radio').first().boundingBox();
  const { bottom } = await cardAround(page.getByTestId('answer-diagnosis'));
  await shoot('mistake', { top: keys.y, bottom });
  await next.click();
  await finishLesson();

  await page.goto('/lesson?id=notation.l1.staff.positions');
  await startLesson(page, locale);
  await finishLesson();
  await page.setViewportSize({ ...PHONE, height: 2400 });
  await page.goto('/');
  const unit = page.getByTestId('lesson-group-notation.l1.staff');
  await unit.waitFor();
  await page.waitForTimeout(800);
  const { y: top, height } = await unit.boundingBox();
  await shoot('path', { top, bottom: top + height });

  await page.setViewportSize(PHONE);
  await page.goto('/note-input');
  const stage = page.getByTestId('free-play-stage');
  await stage.waitFor();
  const key = (number) => page.getByTestId(`piano-key-${number}`);
  for (const number of [60, 64, 67]) {
    await key(number).click({ force: true });
    await page.waitForTimeout(200);
  }
  await page.waitForTimeout(700);
  const { y: stageTop } = await stage.boundingBox();
  await shoot('keys', { top: stageTop, bottom: (await cardAround(key(67))).bottom });

  await page.goto('/pieces?id=ode');
  const play = button(t('pieces.play'));
  await play.waitFor();
  const { y: titleTop } = await page.getByRole('heading').first().boundingBox();
  await shoot(
    'pieces',
    { top: titleTop, bottom: (await cardAround(play)).bottom },
    {
      // Das Stück läuft während der Aufnahme weiter; je Bild neu starten, dann steht die Markierung gleich.
      ready: async () => {
        const stop = button(t('exercise.stop'));
        if (await stop.count()) await stop.click();
        await play.click();
        await page.waitForFunction((middle) => {
          const marker = document.querySelector('[data-testid="piece-marker"]');
          return marker !== null && marker.getBoundingClientRect().left > middle;
        }, PHONE.width / 2);
      },
    },
  );
  await context.close();
  return sizes;
}

/** Vorschaubild für geteilte Links: die Bühne der Startseite, nur mit Zeichen, Überschrift und Handy. */
export async function captureShare(browser, base, locale) {
  const context = await browser.newContext({
    baseURL: base,
    viewport: SHARE_SIZE,
    colorScheme: 'light',
    reducedMotion: 'reduce',
    bypassCSP: true,
  });
  const page = await context.newPage();
  await page.goto(pagePath(locale));
  await page.addStyleTag({ content: SHARE_STYLE });
  await page.evaluate(async () => {
    const brand = document.querySelector('.brand');
    document.querySelector('.eyebrow').replaceWith(brand);
    await document.fonts.ready;
    await document.querySelector('.phone img').decode();
  });
  await page.screenshot({
    path: join(SHOTS_DIR, slug(locale), 'share.jpg'),
    type: 'jpeg',
    quality: 88,
  });
  await context.close();
}

async function main() {
  const at = process.argv.indexOf('--app-dir');
  const app = resolve(at >= 0 ? process.argv[at + 1] : 'artifacts/quality/web-production');
  const fixture = JSON.parse(readFileSync(join(app, 'harmonia-qa-fixture.json'), 'utf8'));
  if (fixture.variant !== 'production' || fixture.releaseScope !== 'kern-v1')
    throw Error('Website pictures need the kern-v1 production export (qa:build --production)');
  const server = createPreviewServer(app);
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const base = `http://127.0.0.1:${server.address().port}`;
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  try {
    const converter = await browser.newPage();
    /** Bei dieser Güte weichen Flächen höchstens um eine Farbstufe vom Hintergrund der Website ab. */
    const encode = async (png) => {
      const url = await converter.evaluate(async (data) => {
        const image = new Image();
        image.src = 'data:image/png;base64,' + data;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        canvas.getContext('2d').drawImage(image, 0, 0);
        return canvas.toDataURL('image/webp', 0.9);
      }, png.toString('base64'));
      return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
    };
    const sizes = {};
    for (const locale of locales) {
      rmSync(join(SHOTS_DIR, slug(locale)), { recursive: true, force: true });
      mkdirSync(join(SHOTS_DIR, slug(locale)), { recursive: true });
      sizes[locale] = await capture(browser, base, locale, encode);
      console.log(locale, JSON.stringify(sizes[locale]));
    }
    writeFileSync(join(SHOTS_DIR, 'shots.json'), JSON.stringify(sizes, null, 2) + '\n');
    // Die Website braucht die neuen Bilder, bevor ihre Bühne aufgenommen werden kann.
    buildSite(app);
    for (const locale of locales) await captureShare(browser, base, locale);
  } finally {
    await browser.close();
    server.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
