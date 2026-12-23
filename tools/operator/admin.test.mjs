import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleOperator } from '../../supabase/functions/_shared/operator-settings.ts';
import { pullOperator } from './pull.mjs';
import { readOperatorConfig } from './load.mjs';

function fakeDeps({ admins = ['admin'], row = null } = {}) {
  const state = { row, saves: [] };
  return {
    state,
    deps: {
      user: async (authorization) =>
        authorization === 'Bearer admin'
          ? 'admin'
          : authorization === 'Bearer user'
            ? 'user'
            : null,
      isAdmin: async (user) => admins.includes(user),
      read: async () => state.row,
      save: async (user, config, expected) => {
        if ((state.row?.revision ?? 0) !== expected) return 'conflict';
        const revision = expected + 1;
        state.row = { config, revision, updatedAt: '2026-12-23T12:00:00.000Z' };
        state.saves.push({ user, config });
        return { revision, updatedAt: state.row.updatedAt };
      },
    },
  };
}
const put = (body, token) =>
  new Request('https://x.test/functions/v1/operator', {
    method: 'PUT',
    headers: token ? { Authorization: 'Bearer ' + token } : {},
    body: JSON.stringify(body),
  });
const get = (token) =>
  new Request('https://x.test/functions/v1/operator', {
    headers: token ? { Authorization: 'Bearer ' + token } : {},
  });

test('GET without a stored row reports nothing stored and no admin for guests', async () => {
  const { deps } = fakeDeps();
  const body = await (await handleOperator(get(), deps)).json();
  assert.deepEqual(body, {
    config: null,
    revision: 0,
    updatedAt: null,
    missing: null,
    admin: false,
  });
});

test('only an admin account can save, and the stored state is public afterwards', async () => {
  const { deps, state } = fakeDeps();
  const config = structuredClone(readOperatorConfig());
  config.operator.companyName = 'Probe Musik UG (haftungsbeschränkt)';
  assert.equal((await handleOperator(put({ config, revision: 0 }), deps)).status, 401);
  assert.equal((await handleOperator(put({ config, revision: 0 }, 'user'), deps)).status, 403);
  assert.equal(state.saves.length, 0);
  const saved = await handleOperator(put({ config, revision: 0 }, 'admin'), deps);
  assert.equal(saved.status, 200);
  assert.equal((await saved.json()).revision, 1);
  const read = await (await handleOperator(get('admin'), deps)).json();
  assert.equal(read.config.operator.companyName, 'Probe Musik UG (haftungsbeschränkt)');
  assert.equal(read.admin, true);
  assert.ok(read.missing.includes('operator.street'));
  assert.equal((await (await handleOperator(get('user'), deps)).json()).admin, false);
});

test('stale revisions conflict and invalid data is rejected before saving', async () => {
  const { deps, state } = fakeDeps();
  const config = structuredClone(readOperatorConfig());
  await handleOperator(put({ config, revision: 0 }, 'admin'), deps);
  assert.equal((await handleOperator(put({ config, revision: 0 }, 'admin'), deps)).status, 409);
  const bad = structuredClone(config);
  bad.operator.email = 'keine-adresse';
  const response = await handleOperator(put({ config: bad, revision: 1 }, 'admin'), deps);
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /E-Mail/);
  const unknown = structuredClone(config);
  unknown.operator.secret = 'x';
  assert.equal(
    (await handleOperator(put({ config: unknown, revision: 1 }, 'admin'), deps)).status,
    400,
  );
  assert.equal((await handleOperator(put({ config, revision: -1 }, 'admin'), deps)).status, 400);
  assert.equal(state.saves.length, 1);
});

test('pull writes nothing without a stored state and validates fetched data', async () => {
  const empty = await pullOperator({
    url: 'https://abc.supabase.co',
    key: 'sb_publishable_testkey1234567890abcd',
    fetchImpl: async () => Response.json({ config: null, revision: 0 }),
  });
  assert.equal(empty.revision, 0);
  const config = structuredClone(readOperatorConfig());
  config.operator.city = 'Musterstadt';
  const pulled = await pullOperator({
    url: 'https://abc.supabase.co',
    key: 'sb_publishable_testkey1234567890abcd',
    fetchImpl: async (url, init) => {
      assert.equal(url, 'https://abc.supabase.co/functions/v1/operator');
      assert.equal(init.headers.apikey, 'sb_publishable_testkey1234567890abcd');
      return Response.json({ config, revision: 3 });
    },
  });
  assert.equal(pulled.changed, true);
  assert.match(pulled.text, /Musterstadt/);
  await assert.rejects(
    pullOperator({
      url: 'https://abc.supabase.co',
      key: 'sb_publishable_testkey1234567890abcd',
      fetchImpl: async () => Response.json({ config: { version: 2 }, revision: 1 }),
    }),
  );
});
