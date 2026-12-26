import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import expoConfig from '../../apps/mobile/app.config.ts';
import { COLORS } from '../../packages/ui/src/tokens.ts';
import { readOperatorConfig } from '../operator/load.mjs';
import { IMAGES, file, manifest, page } from './build.mjs';

/** Breite, Höhe und Farbtyp aus dem PNG-Kopf (6 = mit, 2 = ohne Deckkraft) */
function png(path) {
  const data = readFileSync(file(path));
  assert.equal(data.toString('latin1', 1, 4), 'PNG', path);
  return { width: data.readUInt32BE(16), height: data.readUInt32BE(20), alpha: data[25] === 6 };
}

test('Symbole und Startbild liegen in den vorgesehenen Größen vor', () => {
  for (const { path, size, opaque = false } of IMAGES)
    assert.deepEqual(png(path), { width: size, height: size, alpha: !opaque }, path);
});

test('Manifest und HTML-Rahmen entsprechen Betreiberangaben, Texten und Farbtokens', async () => {
  assert.equal(readFileSync(file('public/manifest.webmanifest'), 'utf8'), manifest());
  assert.equal(readFileSync(file('public/index.html'), 'utf8'), await page());
  const { name, icons } = JSON.parse(manifest());
  assert.equal(name, readOperatorConfig().brand.appName);
  for (const { src, sizes } of icons) {
    const { width, height } = png(`public${src}`);
    assert.equal(sizes, `${width}x${height}`);
  }
});

test('Die App-Konfiguration verweist nur auf vorhandene Bilder und die Farben der App', () => {
  const config = expoConfig({ config: {} });
  const options = (name) => config.plugins.find((plugin) => plugin[0] === name)[1];
  const splash = options('expo-splash-screen');
  for (const path of [
    config.icon,
    ...Object.values(config.ios.icon),
    ...Object.values(config.android.adaptiveIcon),
    config.web.favicon,
    options('expo-notifications').icon,
    splash.image,
    splash.dark.image,
  ])
    assert.ok(existsSync(file(path)), path);
  assert.equal(splash.backgroundColor, COLORS.light.hero);
  assert.equal(splash.dark.backgroundColor, COLORS.dark.hero);
});
