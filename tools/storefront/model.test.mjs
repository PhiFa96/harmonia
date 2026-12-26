import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, symlinkSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  catalog,
  locales,
  readiness,
  slug,
  validateCatalog,
  validateConfig,
  releaseProblems,
  publicOrigin,
} from './model.mjs';
import { measure } from './art.mjs';
import { SHARE_SIZE, renderPage, shotSizes } from './render.mjs';
import { SHOTS, SHOTS_DIR } from './shots.mjs';
import { verifiedAsset, sha256 } from './media.mjs';
test('all three complete localizations fit both store text budgets', () => {
  validateCatalog(catalog);
  validateConfig(readiness);
});
test('missing translations and overlong multibyte keywords are rejected', () => {
  const missing = structuredClone(catalog);
  delete missing['en-GB'].supportPrivacy;
  assert.throws(() => validateCatalog(missing), /shape/);
  const long = structuredClone(catalog);
  long['de-DE'].store.keywords = 'ä'.repeat(51);
  assert.throws(() => validateCatalog(long), /Keyword byte/);
  const title = structuredClone(catalog);
  title['en-US'].store.name = 'x'.repeat(31);
  assert.throws(() => validateCatalog(title), /Store length/);
});
test('release configuration rejects private origins and spoofed store links', () => {
  for (const value of [
    'http://harmonia.app',
    'https://user:password@harmonia.app',
    'https://harmonia.app/app',
    'https://127.0.0.1',
    'https://localhost',
    'https://preview.test',
  ])
    assert.throws(() => publicOrigin(value));
  assert.equal(publicOrigin('https://harmonia.app/'), 'https://harmonia.app');
  const config = structuredClone(readiness);
  config.links.appStore = 'https://apps.apple.com.evil.test/app/id123';
  assert.throws(() => validateConfig(config), /Store URL/);
  config.links.appStore = null;
  config.availability.ios = true;
  assert.throws(() => validateConfig(config), /real store URL/);
});
test('HTML escapes text and contact values; review pages stay unindexed without fake store badges', () => {
  const original = catalog['de-DE'].headline;
  try {
    catalog['de-DE'].headline = '<script>alert("private")</script>';
    const html = renderPage('de-DE', readiness);
    assert.ok(!html.includes('<script>'));
    assert.ok(html.includes('&lt;script&gt;'));
    assert.ok(html.includes('noindex,nofollow'));
    assert.ok(!html.includes('rel="canonical"'));
    assert.ok(!html.includes('href="null"'));
    assert.ok(html.includes('href="/"'));
    assert.ok(html.includes('href="/privacy"'));
    assert.ok(!html.includes('https://apps.apple.com'));
  } finally {
    catalog['de-DE'].headline = original;
  }
  const config = structuredClone(readiness);
  config.supportEmail = 'help+music@harmonia.app';
  validateConfig(config);
  assert.ok(
    renderPage('en-US', config, { support: true }).includes('mailto:help+music@harmonia.app'),
  );
});
test('canonical and locale links use only the configured origin', () => {
  const config = { ...readiness, publicOrigin: 'https://harmonia.app' };
  const html = renderPage('en-GB', config);
  assert.ok(html.includes('rel="canonical" href="https://harmonia.app/about/en-gb.html"'));
  assert.equal((html.match(/rel="alternate"/g) ?? []).length, 3);
  assert.ok(html.includes('lang="en-GB"'));
});
/** Maße aus dem Kopf einer WebP-Datei, mit und ohne erweiterten Kopf */
function webpSize(file) {
  const data = readFileSync(file);
  assert.equal(data.toString('latin1', 8, 12), 'WEBP');
  return data.toString('latin1', 12, 16) === 'VP8X'
    ? { width: data.readUIntLE(24, 3) + 1, height: data.readUIntLE(27, 3) + 1 }
    : { width: data.readUInt16LE(26) & 0x3fff, height: data.readUInt16LE(28) & 0x3fff };
}
/** Maße aus dem Bildkopf (SOF0 oder SOF2) einer JPEG-Datei */
function jpegSize(file) {
  const data = readFileSync(file);
  let at = 2;
  while (![0xc0, 0xc2].includes(data[at + 1])) at += 2 + data.readUInt16BE(at + 2);
  return { width: data.readUInt16BE(at + 7), height: data.readUInt16BE(at + 5) };
}
test('every app picture exists per language in light and dark at twice its recorded size', () => {
  const sizes = shotSizes();
  assert.deepEqual(Object.keys(sizes), locales);
  for (const locale of locales) {
    assert.deepEqual(Object.keys(sizes[locale]).sort(), [...SHOTS].sort());
    assert.deepEqual(Object.keys(catalog[locale].shots).sort(), [...SHOTS].sort());
    const folder = join(SHOTS_DIR, slug(locale));
    for (const [name, { width, height }] of Object.entries(sizes[locale]))
      for (const file of [`${name}.webp`, `${name}-dark.webp`])
        assert.deepEqual(webpSize(join(folder, file)), { width: width * 2, height: height * 2 });
    assert.deepEqual(jpegSize(join(folder, 'share.jpg')), SHARE_SIZE);
  }
});
test('the start page names its status only before release and stores only when available', () => {
  const t = catalog['de-DE'];
  const draft = renderPage('de-DE', readiness);
  for (const text of [t.status, t.faqStatus.question, t.mobileStatus])
    assert.ok(draft.includes(text));
  const config = structuredClone(readiness);
  config.availability.ios = true;
  config.links.appStore = 'https://apps.apple.com/de/app/harmonia/id123';
  validateConfig(config);
  const released = renderPage('de-DE', config, { release: true });
  for (const text of [t.status, t.faqStatus.question, t.mobileStatus])
    assert.ok(!released.includes(text));
  assert.ok(released.includes('href="https://apps.apple.com/de/app/harmonia/id123"'));
  assert.ok(!released.includes(t.google));
});
test('shared links get a preview picture only with a configured origin', () => {
  assert.ok(!renderPage('en-US', readiness).includes('og:image'));
  const html = renderPage('en-US', { ...readiness, publicOrigin: 'https://harmonia.app' });
  assert.ok(html.includes('content="https://harmonia.app/about/shots/en-us/share.jpg"'));
  assert.ok(html.includes('content="summary_large_image"'));
});
test('the three measures show the C major triad C4, E4 and G4', () => {
  const lines = (html) => [...html.matchAll(/M0 (\d+)H/g)].map((match) => Number(match[1]));
  const note = (html) => Number(/class="note" transform="translate\(\d+ ([\d.]+)\)/.exec(html)[1]);
  const positions = [0, 1, 2].map((index) => {
    const html = measure(index);
    const staff = lines(html);
    return (staff[4] - note(html)) / ((staff[4] - staff[3]) / 2);
  });
  assert.deepEqual(positions, [-2, 0, 2]);
  assert.ok(measure(0).includes('class="ledger"'));
  assert.ok(!measure(1).includes('class="ledger"'));
});
test('missing manual approvals, legal and device evidence cannot pass release', () => {
  const missing = releaseProblems(readiness);
  for (const key of [
    'publicOrigin',
    'supportEmail',
    'approvals.brand',
    'legal.not evaluated',
    'device.not evaluated',
    'reviewedNativeMedia',
  ])
    assert.ok(missing.includes(key));
  const config = structuredClone(readiness);
  config.publicOrigin = 'https://harmonia.app';
  config.supportEmail = 'support@harmonia.app';
  for (const approval of Object.values(config.approvals)) {
    approval.approved = true;
    approval.evidenceReference = 'own-private-review';
  }
  const media = {
    captureKind: 'web-preview-reference',
    reviewed: true,
    reviewReference: 'own-private-review',
    assets: [],
  };
  assert.ok(
    releaseProblems(config, { legalMissing: [], deviceMissing: [], media }).includes(
      'reviewedNativeMedia',
    ),
  );
  config.approvals.website.evidenceReference = ' ';
  assert.ok(
    releaseProblems(config, { target: 'website', legalMissing: [] }).includes('approvals.website'),
  );
});
test('verified media rejects edits, traversal and a symlink outside the package', () => {
  const dir = mkdtempSync(join(tmpdir(), 'harmonia-store-media-'));
  const outside = mkdtempSync(join(tmpdir(), 'harmonia-store-outside-'));
  try {
    const file = join(dir, 'own.txt');
    writeFileSync(file, 'own fixture');
    const asset = { path: 'own.txt', sha256: sha256(file) };
    assert.equal(verifiedAsset(dir, asset), file);
    writeFileSync(file, 'changed');
    assert.throws(() => verifiedAsset(dir, asset), /checksum/);
    assert.throws(() => verifiedAsset(dir, { ...asset, path: '../other' }), /inside/);
    const target = join(outside, 'private.txt');
    writeFileSync(target, 'own outside fixture');
    symlinkSync(target, join(dir, 'link.txt'));
    assert.throws(() => verifiedAsset(dir, { path: 'link.txt', sha256: sha256(target) }), /leaves/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
    rmSync(outside, { recursive: true, force: true });
  }
});
test('adding the website preserves the Expo entry and blocks a premature public release', async () => {
  const { buildSite } = await import('./build.mjs');
  const { existsSync } = await import('node:fs');
  const dir = mkdtempSync(join(tmpdir(), 'harmonia-store-site-'));
  try {
    const entry = '<html><title>Own Expo fixture</title></html>';
    writeFileSync(join(dir, 'index.html'), entry);
    buildSite(dir);
    assert.equal(readFileSync(join(dir, 'index.html'), 'utf8'), entry);
    assert.ok(existsSync(join(dir, 'about', 'de.html')));
    assert.ok(existsSync(join(dir, 'about', 'support-en-gb.html')));
    assert.ok(!existsSync(join(dir, 'about', 'sitemap.xml')));
    assert.throws(() => buildSite(dir, { release: true }), /Website release still open/);
    assert.equal(readFileSync(join(dir, 'index.html'), 'utf8'), entry);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
test('native media from only one platform cannot stand in for both stores', () => {
  const config = structuredClone(readiness);
  config.publicOrigin = 'https://harmonia.app';
  config.supportEmail = 'support@harmonia.app';
  for (const approval of Object.values(config.approvals)) {
    approval.approved = true;
    approval.evidenceReference = 'own-private-review';
  }
  const media = {
    captureKind: 'native-device',
    reviewed: true,
    reviewReference: 'own-private-review',
    assets: ['de-DE', 'en-US', 'en-GB'].flatMap((locale) => [
      ...Array.from({ length: 4 }, () => ({ locale, platform: 'ios', kind: 'screenshot' })),
      { locale, platform: 'ios', kind: 'video' },
    ]),
  };
  const missing = releaseProblems(config, { legalMissing: [], deviceMissing: [], media });
  assert.ok(!missing.includes('reviewedNativeMedia'));
  for (const locale of ['de-DE', 'en-US', 'en-GB'])
    assert.ok(missing.includes('media.' + locale + '.android'));
});
