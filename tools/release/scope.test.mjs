import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { buildReleaseScope, releaseManifest } from '../../packages/content/src/release-scope.ts';
import { catalogue } from '../../packages/content/src/authoring.ts';
import { COLORS } from '../../packages/ui/src/tokens.ts';
import {
  publishedScopeProblems,
  releaseClosure,
  applicableProblems,
  scopeExclusions,
} from './scope.mjs';
import { releaseProblems } from './check.mjs';
import appConfig from '../../apps/mobile/app.config.ts';

test('production requires an explicit known scope and core keeps local notifications', () => {
  const prior = { variant: process.env.APP_VARIANT, scope: process.env.RELEASE_SCOPE };
  try {
    process.env.APP_VARIANT = 'production';
    delete process.env.RELEASE_SCOPE;
    assert.throws(() => appConfig({ config: {} }), /Release-Umfang/u);
    process.env.RELEASE_SCOPE = 'kern-v2';
    assert.throws(() => appConfig({ config: {} }), /Release-Umfang/u);
    process.env.RELEASE_SCOPE = 'kern-v1';
    const core = appConfig({ config: {} });
    assert.equal(core.extra.releaseScope, 'kern-v1');
    assert.ok(core.android.blockedPermissions.includes('android.permission.RECORD_AUDIO'));
    assert.equal(
      core.plugins.find((item) => item[0] === 'react-native-audio-api')[1].iosMicrophonePermission,
      false,
    );
    assert.deepEqual(core.plugins.find((item) => item[0] === 'expo-notifications')[1], {
      icon: './assets/brand/notification.png',
      color: COLORS.light.hero,
      defaultChannel: 'learning',
      enableRemoteNotifications: false,
      enableBackgroundRemoteNotifications: false,
    });
    process.env.RELEASE_SCOPE = 'full-v1';
    const full = appConfig({ config: {} });
    assert.equal(full.extra.releaseScope, 'full-v1');
    assert.ok(!full.android.blockedPermissions.includes('android.permission.RECORD_AUDIO'));
    assert.equal(
      full.plugins.find((item) => item[0] === 'expo-notifications')[1].enableRemoteNotifications,
      true,
    );
    assert.equal(buildReleaseScope(undefined, false), 'full-v1');
  } finally {
    if (prior.variant === undefined) delete process.env.APP_VARIANT;
    else process.env.APP_VARIANT = prior.variant;
    if (prior.scope === undefined) delete process.env.RELEASE_SCOPE;
    else process.env.RELEASE_SCOPE = prior.scope;
  }
});

test('both deployment allowlists refer to actual Functions and core excludes disabled products', () => {
  const full = releaseManifest('full-v1').functions;
  const core = releaseManifest('kern-v1').functions;
  const directories = readdirSync(new URL('../../supabase/functions/', import.meta.url), {
    withFileTypes: true,
  })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
    .map((entry) => entry.name)
    .sort();
  assert.deepEqual([...full].sort(), directories);
  for (const id of core) assert.ok(full.includes(id));
  for (const id of ['tutor', 'reminder-dispatch', 'daily-puzzle', 'rush', 'duel', 'friends'])
    assert.ok(!core.includes(id));
});

test('core requires the actual dependency closure and excludes voice even in an extra set', () => {
  const empty = { ...catalogue };
  const full = { ...catalogue };
  const { references } = releaseClosure('kern-v1');
  const simulated = { ...catalogue };
  for (const key of [
    'areas',
    'levels',
    'units',
    'skills',
    'exerciseSets',
    'knowledgeArticles',
    'knowledgeCards',
    'lessons',
  ]) {
    empty[key] = [];
    simulated[key] = catalogue[key]
      .filter(({ id }) => references.has(id))
      .map((row) => ({ ...row, status: 'freigegeben' }));
    full[key] = catalogue[key].map((row) => ({ ...row, status: 'freigegeben' }));
  }
  assert.deepEqual(publishedScopeProblems('kern-v1', simulated, simulated), []);
  assert.ok(publishedScopeProblems('kern-v1', empty).includes('complete published stages 1 and 2'));
  assert.ok(publishedScopeProblems('kern-v1', full).includes('content.microphoneExercise'));
  assert.ok(simulated.levels.every((level) => level.number <= 2));
});

test('core reports disabled requirements and preserves active approvals', () => {
  const config = JSON.parse(readFileSync(new URL('./readiness.json', import.meta.url)));
  const args = {
    store: [
      'aiAct.review.real-written-assessment',
      'aiAct.tutor.classification',
      'legal.approvals.anthropicDpa',
    ],
    tutor: ['current real accepted calibration'],
  };
  const full = releaseProblems(config, { ...args, scope: 'full-v1' });
  const core = releaseProblems(config, { ...args, scope: 'kern-v1' });
  assert.ok(full.includes('approvals.pushDelivery'));
  assert.ok(full.includes('store.aiAct.tutor.classification'));
  assert.ok(!core.includes('approvals.pushDelivery'));
  assert.ok(!core.includes('store.aiAct.tutor.classification'));
  assert.ok(core.includes('store.aiAct.review.real-written-assessment'));
  assert.ok(core.includes('approvals.billingAndCancellation'));
  assert.ok(scopeExclusions('kern-v1').every((item) => item.reason === 'nicht im Umfang kern-v1'));
  assert.deepEqual(
    applicableProblems(['legal.approvals.anthropicDpa', 'legal.approvals.supabaseDpa'], 'kern-v1'),
    ['legal.approvals.supabaseDpa'],
  );
});
