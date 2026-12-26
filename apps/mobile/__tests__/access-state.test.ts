import { DatabaseSync } from 'node:sqlite';
import { DEFAULT_ACCESS_POLICY, guestAccessStatus } from '@harmonia/content';
import type { AccessGrant, AccessSource } from '@harmonia/content';
import { useAuthState } from '@/auth';
import { useDeviceState } from '@/state/device';
import { createAccessRepository, initializeAccessDatabase } from '@/access/repository';
import { useBilling } from '@/billing/store';
import { authorizeStart, useAccess, refreshAccess } from '@/access/state';
jest.unmock('@/access/state');
jest.mock('@/legal/config', () => ({ legalReady: () => mockLegal }));
let mockRepo: ReturnType<typeof createAccessRepository>,
  mockConfigured = false,
  mockLegal = true,
  db: DatabaseSync;
jest.mock('@/access/storage', () => ({ getAccessRepository: () => Promise.resolve(mockRepo) }));
jest.mock('@/auth/config', () => ({
  configuredAuth: () =>
    mockConfigured ? { url: 'https://example.invalid', key: 'public-fixture' } : null,
}));
const source: AccessSource = { kind: 'practice', set: 'reading', seed: 1, contentVersion: 1 };
const status = () => guestAccessStatus(DEFAULT_ACCESS_POLICY, null, Date.now());
const grant = (id: string): AccessGrant => ({
  id,
  allowed: true,
  reason: 'allowed',
  cost: 9,
  status: status(),
});
const session = (id: string) =>
  ({ user: { id, is_anonymous: false }, access_token: 'fixture-' + id }) as NonNullable<
    ReturnType<typeof useAuthState.getState>['session']
  >;
const response = (data: unknown) =>
  ({ status: 200, json: () => Promise.resolve(data) }) as Response;
let fetchSpy: jest.SpyInstance;
beforeEach(async () => {
  db = new DatabaseSync(':memory:');
  await initializeAccessDatabase({
    execAsync: (sql) => {
      db.exec(sql);
      return Promise.resolve();
    },
    runAsync: (sql, ...params) => Promise.resolve(db.prepare(sql).run(...params)),
    getFirstAsync: <T>(sql: string, ...params: (string | number)[]) =>
      Promise.resolve((db.prepare(sql).get(...params) as T | undefined) ?? null),
  });
  mockRepo = createAccessRepository({
    execAsync: (sql) => {
      db.exec(sql);
      return Promise.resolve();
    },
    runAsync: (sql, ...params) => Promise.resolve(db.prepare(sql).run(...params)),
    getFirstAsync: <T>(sql: string, ...params: (string | number)[]) =>
      Promise.resolve((db.prepare(sql).get(...params) as T | undefined) ?? null),
  });
  mockConfigured = false;
  useAuthState.setState({ session: null, ready: true });
  fetchSpy = jest
    .spyOn(globalThis, 'fetch')
    .mockImplementation(() => Promise.reject(new Error('offline')));
  await refreshAccess();
});
afterEach(async () => {
  mockConfigured = false;
  mockLegal = true;
  useAuthState.setState({ session: null });
  await refreshAccess();
  fetchSpy.mockRestore();
  db.close();
});
it('allows consecutive guest runs offline without charging energy or reusing the wrong source', async () => {
  const first = await authorizeStart('a', source);
  expect(first.status.remaining).toBeNull();
  await authorizeStart('a', source);
  expect((await authorizeStart('b', source)).allowed).toBe(true);
  expect((await mockRepo.guestStatus(DEFAULT_ACCESS_POLICY, Date.now())).remaining).toBeNull();
  await expect(authorizeStart('a', { ...source, seed: 2 })).rejects.toThrow('conflict');
  expect(fetchSpy).not.toHaveBeenCalled();
});
it('uses the public checkout policy to charge guests and retains that limit offline', async () => {
  const policy = { ...DEFAULT_ACCESS_POLICY, checkoutEnabled: true, energyCapacity: 24 };
  mockConfigured = true;
  fetchSpy.mockResolvedValue(response(guestAccessStatus(policy, null, Date.now(), 7)));
  await refreshAccess();
  expect(fetchSpy).toHaveBeenCalledWith(
    'https://example.invalid/functions/v1/access?public=true',
    expect.objectContaining({ method: 'GET', headers: { apikey: 'public-fixture' } }),
  );
  expect(useAccess.getState().status).toMatchObject({ remaining: 24, used: 0, revision: 7 });

  const first = await authorizeStart('first', source);
  expect(first).toMatchObject({ allowed: true, status: { remaining: 24 - first.cost } });
  await authorizeStart('first', source);
  expect(useAccess.getState().status?.remaining).toBe(24 - first.cost);

  fetchSpy.mockRejectedValue(new Error('offline'));
  useAccess.setState({ status: null });
  await refreshAccess();
  expect(useAccess.getState().status).toMatchObject({ remaining: 24 - first.cost, revision: 7 });
  const funded = Math.floor(24 / first.cost);
  for (let run = 1; run < funded; run++)
    await expect(authorizeStart('run-' + String(run), source)).resolves.toMatchObject({
      allowed: true,
    });
  const remaining = 24 % first.cost;
  await expect(authorizeStart('blocked', source)).resolves.toMatchObject({
    allowed: false,
    reason: 'limit',
    status: { remaining },
  });

  fetchSpy.mockResolvedValue(
    response(guestAccessStatus({ ...policy, checkoutEnabled: false }, null, Date.now(), 8)),
  );
  await refreshAccess();
  await expect(authorizeStart('blocked', source)).resolves.toMatchObject({
    allowed: true,
    status: { remaining: null, used: 0 },
  });
});

it('shows the last saved energy while the check is running', async () => {
  const policy = { ...DEFAULT_ACCESS_POLICY, checkoutEnabled: true };
  const remote = () => response(guestAccessStatus(policy, null, Date.now(), 7));
  mockConfigured = true;
  fetchSpy.mockResolvedValue(remote());
  await refreshAccess();
  const { remaining } = (await authorizeStart('first', source)).status;

  let answer!: (value: Response) => void;
  fetchSpy.mockReturnValue(
    new Promise((resolve) => {
      answer = resolve;
    }),
  );
  useAccess.setState({ status: null });
  const check = refreshAccess();
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
  expect(useAccess.getState()).toMatchObject({ loading: true, status: null, last: { remaining } });
  answer(remote());
  await check;
  expect(useAccess.getState()).toMatchObject({ loading: false, status: { remaining } });
});
it('replaces an unreadable saved status instead of failing', async () => {
  db.prepare("UPDATE access_settings SET value='{}' WHERE id='status:guest'").run();
  useAccess.setState({ status: null });
  await refreshAccess();
  expect(useAccess.getState()).toMatchObject({ error: false, last: null });
  expect(useAccess.getState().status).not.toBeNull();
});
it('never shows the saved status of another account', async () => {
  mockConfigured = true;
  fetchSpy.mockResolvedValue(response({ ...status(), tier: 'premium' }));
  useAuthState.setState({ session: session('account-a') });
  await refreshAccess();
  expect(useAccess.getState().status?.tier).toBe('premium');
  fetchSpy.mockReturnValue(new Promise(() => undefined));
  useAuthState.setState({ session: session('account-b') });
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
  expect(useAccess.getState()).toMatchObject({ owner: 'account-b', status: null, last: null });
});

it('keeps guests unlimited while legal texts block any purchase', async () => {
  const policy = { ...DEFAULT_ACCESS_POLICY, checkoutEnabled: true };
  mockConfigured = true;
  mockLegal = false;
  fetchSpy.mockResolvedValue(response(guestAccessStatus(policy, null, Date.now(), 7)));
  await refreshAccess();
  expect(useAccess.getState().status).toMatchObject({ remaining: null, used: 0, revision: 7 });
  for (let run = 0; run < 5; run++)
    await expect(authorizeStart('legal-' + String(run), source)).resolves.toMatchObject({
      allowed: true,
      status: { remaining: null, used: 0 },
    });
});

it('discards a response after identity change before caching or publishing it', async () => {
  mockConfigured = true;
  let resolve!: (value: Response) => void;
  fetchSpy.mockImplementation((_url: unknown, init?: RequestInit) =>
    init?.method === 'POST'
      ? new Promise((value) => {
          resolve = value;
        })
      : Promise.resolve(response(status())),
  );
  useAuthState.setState({ session: session('account-a') });
  useBilling.setState({
    actor: 'account-a',
    phase: 'ready',
    status: { configured: true, simulation: false, entitlements: [] },
    offers: [{ id: 'fixture', tier: 'premium', period: 'monthly', price: 'fixture' }],
  });
  await refreshAccess();
  const pending = authorizeStart('run', source);
  await new Promise<void>((value) => setTimeout(value, 0));
  useAuthState.setState({ session: session('account-b') });
  await refreshAccess();
  resolve(response(grant('run')));
  await expect(pending).rejects.toThrow('identity');
  expect(await mockRepo.existing('account-a', 'run', source)).toBeNull();
  expect(useAccess.getState().owner).toBe('account-b');
});
it('opens new core runs on a signed-in device during an outage and retains prior grants', async () => {
  mockConfigured = true;
  fetchSpy.mockImplementation(() => Promise.resolve(response(status())));
  useAuthState.setState({ session: session('account-a') });
  await refreshAccess();
  await mockRepo.save('account-a', source, grant('saved'));
  fetchSpy.mockRejectedValue(new Error('offline'));
  expect((await authorizeStart('saved', source)).allowed).toBe(true);
  await expect(authorizeStart('new', source)).resolves.toMatchObject({
    allowed: true,
    status: { remaining: null },
  });
  useAuthState.setState({ session: session('account-b') });
  await refreshAccess();
  expect(await mockRepo.existing('account-b', 'saved', source)).toBeNull();
  await expect(authorizeStart('saved', { ...source, seed: 2 })).resolves.toMatchObject({
    allowed: true,
    status: { remaining: null },
  });
});

it('lets the same core run start when a previously available purchase becomes pending', async () => {
  mockConfigured = true;
  const depleted = {
    ...status(),
    policy: { ...DEFAULT_ACCESS_POLICY, checkoutEnabled: true },
    remaining: 0,
  };
  fetchSpy.mockImplementation((_url: unknown, init?: RequestInit) =>
    Promise.resolve(
      response(
        init?.method === 'POST'
          ? { ...grant('pending'), allowed: false, reason: 'limit', status: depleted }
          : depleted,
      ),
    ),
  );
  useAuthState.setState({ session: session('account-a') });
  useBilling.setState({
    actor: 'account-a',
    phase: 'ready',
    busy: false,
    notice: null,
    customer: null,
    status: { configured: true, simulation: false, entitlements: [] },
    offers: [{ id: 'fixture', tier: 'premium', period: 'monthly', price: 'fixture' }],
  });
  await refreshAccess();
  await expect(authorizeStart('pending', source)).resolves.toMatchObject({
    allowed: false,
    reason: 'limit',
  });
  useBilling.setState({ notice: 'storePending' });
  await expect(authorizeStart('pending', source)).resolves.toMatchObject({
    allowed: true,
    status: { remaining: null },
  });
});

it('defers auth-triggered energy initialization until device storage is ready', async () => {
  useDeviceState.setState({ phase: 'loading' });
  mockConfigured = true;
  useAuthState.setState({ session: session('during-boot') });
  await Promise.resolve();
  expect(fetchSpy).not.toHaveBeenCalled();
  useDeviceState.setState({ phase: 'ready' });
});
