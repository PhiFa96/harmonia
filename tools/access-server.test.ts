import assert from 'node:assert/strict';
import { accessStatusSchema, DEFAULT_ACCESS_POLICY } from '../packages/content/src/access.ts';
import { accessServer } from '../supabase/functions/access/handler.ts';

const config: Record<string, string> = {
  SUPABASE_URL: 'https://access-test.example.invalid',
  SUPABASE_SERVICE_ROLE_KEY: 'synthetic-service-role',
};

Deno.test(
  'guest policy exposes the same starting energy and refill policy as a free account',
  async () => {
    const policy = {
      ...DEFAULT_ACCESS_POLICY,
      energyCapacity: 24,
      energyRefillSeconds: 120,
    };
    let checkoutEnabled = false;
    const transport: typeof fetch = (input) => {
      const url = new URL(input instanceof Request ? input.url : input);
      assert.equal(url.origin, config['SUPABASE_URL']);
      if (url.pathname === '/auth/v1/user') {
        return Promise.resolve(
          Response.json({ id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', is_anonymous: false }),
        );
      }
      const currentPolicy = { ...policy, checkoutEnabled };
      if (url.pathname === '/rest/v1/rpc/access_status') {
        return Promise.resolve(
          Response.json({
            revision: 7,
            policy: currentPolicy,
            tier: 'free',
            resetAt: '2026-12-10T12:02:00.000Z',
            fullAt: '2026-12-10T12:00:00.000Z',
            used: 0,
            remaining: checkoutEnabled ? 24 : null,
          }),
        );
      }
      assert.equal(url.pathname, '/rest/v1/access_policy');
      assert.equal(url.searchParams.get('id'), 'eq.true');
      return Promise.resolve(Response.json({ revision: 7, policy: currentPolicy }));
    };
    const handle = accessServer((key) => config[key], transport);
    const request = () => handle(new Request('https://app.example.invalid/access?public=true'));
    for (const enabled of [false, true, false]) {
      checkoutEnabled = enabled;
      const response = await request();
      assert.equal(response.status, 200);
      const status = accessStatusSchema.parse(await response.json());
      assert.equal(status.revision, 7);
      assert.equal(status.tier, 'free');
      assert.deepEqual(status.policy, { ...policy, checkoutEnabled: enabled });
      assert.equal(status.used, 0);
      assert.equal(status.remaining, enabled ? 24 : null);
      assert.equal(Date.parse(status.resetAt) - Date.parse(status.fullAt), 120_000);
      const account = await handle(
        new Request('https://app.example.invalid/access', {
          headers: { Authorization: 'Bearer account-fixture' },
        }),
      );
      assert.equal(account.status, 200);
      const free = accessStatusSchema.parse(await account.json());
      assert.equal(status.remaining, free.remaining);
      assert.deepEqual(status.policy, free.policy);
      assert.equal(status.revision, free.revision);
    }
  },
);

Deno.test('guest requests never mutate an account balance', async () => {
  const transport: typeof fetch = (input) => {
    const url = new URL(input instanceof Request ? input.url : input);
    assert.equal(url.pathname, '/auth/v1/user');
    return Promise.resolve(
      Response.json({
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        is_anonymous: true,
      }),
    );
  };
  const handle = accessServer((key) => config[key], transport);
  const url = 'https://app.example.invalid/access';
  for (const headers of [{}, { Authorization: 'Bearer anonymous-fixture' }]) {
    for (const method of ['GET', 'POST']) {
      const result = await handle(new Request(url, { method, headers }));
      assert.equal(result.status, 401);
    }
  }
});
