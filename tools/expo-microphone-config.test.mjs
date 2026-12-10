import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import expoConfig from '../apps/mobile/app.config.ts';

test('Expo config includes German and English iOS microphone permission strings', () => {
  const config = expoConfig({ config: {} });
  assert.equal(config.ios.infoPlist.CFBundleAllowMixedLocalizations, true);
  assert.deepEqual(config.locales, { de: './locales/de.json', en: './locales/en.json' });
  for (const [locale, expected] of [
    ['de', /Mikrofon.*weder gespeichert noch hochgeladen/],
    ['en', /microphone.*not saved or uploaded/],
  ]) {
    const file = new URL(config.locales[locale], new URL('../apps/mobile/', import.meta.url));
    const message = JSON.parse(readFileSync(file, 'utf8')).NSMicrophoneUsageDescription;
    assert.match(message, expected);
  }
});

test('internal variants keep fixed native IDs independently of store bindings', async (t) => {
  const { default: release } = await import('./release/readiness.json', { with: { type: 'json' } });
  const { default: beta } = await import('./beta/readiness.json', { with: { type: 'json' } });
  const original = release.nativeApplicationIds;
  const productionProject = release.productionEasProjectId;
  const betaProject = beta.bindings.easProjectId;
  const env = ['APP_VARIANT', 'EAS_BUILD_PROFILE', 'RELEASE_SCOPE', 'EAS_PROJECT_ID'];
  const saved = new Map(env.map((name) => [name, process.env[name]]));
  t.after(() => {
    release.nativeApplicationIds = original;
    release.productionEasProjectId = productionProject;
    beta.bindings.easProjectId = betaProject;
    for (const [name, value] of saved) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  });
  for (const name of env) delete process.env[name];

  delete release.nativeApplicationIds;
  for (const [variant, id] of [
    ['development', 'app.harmonia.mobile.dev'],
    ['preview', 'app.harmonia.mobile.preview'],
  ]) {
    process.env.APP_VARIANT = variant;
    process.env.EAS_BUILD_PROFILE = variant;
    const config = expoConfig({ config: {} });
    assert.equal(config.ios.bundleIdentifier, id);
    assert.equal(config.android.package, id);
  }

  process.env.APP_VARIANT = 'production';
  process.env.RELEASE_SCOPE = 'kern-v1';
  delete process.env.EAS_BUILD_PROFILE;
  const webConfig = expoConfig({ config: {} });
  assert.equal(webConfig.ios.bundleIdentifier, undefined);
  assert.equal(webConfig.android.package, undefined);
  release.productionEasProjectId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  beta.bindings.easProjectId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  for (const profile of ['production', 'beta']) {
    process.env.EAS_BUILD_PROFILE = profile;
    assert.throws(
      () => expoConfig({ config: {} }),
      /Store-Build benötigt Projektbindung und native App-IDs/,
    );
  }
  release.nativeApplicationIds = { ios: 'test.release.ios', android: 'test.release.android' };
  const store = expoConfig({ config: {} });
  assert.equal(store.ios.bundleIdentifier, 'test.release.ios');
  assert.equal(store.android.package, 'test.release.android');
  assert.equal(store.extra.eas.projectId, beta.bindings.easProjectId);
  process.env.EAS_BUILD_PROFILE = 'production';
  assert.equal(expoConfig({ config: {} }).extra.eas.projectId, release.productionEasProjectId);
  process.env.APP_VARIANT = 'preview';
  process.env.EAS_BUILD_PROFILE = 'preview';
  delete process.env.RELEASE_SCOPE;
  assert.equal(expoConfig({ config: {} }).ios.bundleIdentifier, 'app.harmonia.mobile.preview');
});
