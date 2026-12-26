import { create } from 'zustand';
import { catalogue } from '@harmonia/content/catalogue';
import {
  DEFAULT_ACCESS_POLICY,
  accessGrantSchema,
  accessStatusSchema,
  accessSourceDetails,
  guestAccessStatus,
} from '@harmonia/content';
import type { AccessSource, AccessStatus, AccessGrant } from '@harmonia/content';
import { useAuthState } from '@/auth';
import { useDeviceState } from '@/state/device';
import { configuredAuth } from '@/auth/config';
import { premiumCheckoutAvailable, useBilling } from '@/billing/store';
import { legalReady } from '@/legal/config';
import { getAccessRepository } from './storage.ts';
export const useAccess = create<{
  owner: string;
  status: AccessStatus | null;
  /** Letzter gespeicherter Stand. Er wird nur angezeigt, bis die Prüfung fertig ist, und entscheidet nichts. */
  last: AccessStatus | null;
  loading: boolean;
  error: boolean;
}>(() => ({ owner: 'guest', status: null, last: null, loading: true, error: false }));
export const accessOwner = () => {
  const user = useAuthState.getState().session?.user;
  return user && !user.is_anonymous ? user.id : 'guest';
};
let generation = 0,
  previous: string | undefined;
function configuredCheckout(owner: string) {
  return (
    owner !== 'guest' && legalReady() && premiumCheckoutAvailable(useBilling.getState(), owner)
  );
}

async function request(path: string, body?: unknown) {
  const config = configuredAuth(),
    owner = accessOwner(),
    session = useAuthState.getState().session;
  if (!config || (owner !== 'guest' && !session)) throw new Error('Access configuration');
  const response = await fetch(config.url + '/functions/v1/access' + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      apikey: config.key,
      ...(owner !== 'guest' && session ? { Authorization: 'Bearer ' + session.access_token } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(15000),
  });
  const data: unknown = await response.json();
  if (response.status !== 200 && response.status !== 403) throw new Error('Access unavailable');
  if (owner !== accessOwner()) throw new Error('Access identity');
  return data;
}
type AccessRepository = Awaited<ReturnType<typeof getAccessRepository>>;
/** Zuletzt gespeicherter Stand. Bei Gästen lädt die Energie hier weiter auf, bei Konten rechnet der Server. */
async function savedStatus(repo: AccessRepository, owner: string) {
  try {
    const saved = await repo.status(owner);
    return saved && owner === 'guest'
      ? await repo.guestStatus(saved.policy, Date.now(), saved.revision)
      : saved;
  } catch {
    // Ein unlesbarer alter Stand darf die Prüfung nicht aufhalten, sie ersetzt ihn gleich.
    return null;
  }
}
export async function refreshAccess() {
  const owner = accessOwner(),
    token = ++generation;
  useAccess.setState({ owner, loading: true, error: false });
  try {
    const repo = await getAccessRepository();
    if (!useAccess.getState().status) {
      const last = await savedStatus(repo, owner);
      if (token === generation && owner === accessOwner()) useAccess.setState({ last });
    }
    let status: AccessStatus;
    if (owner === 'guest') {
      let policy = DEFAULT_ACCESS_POLICY,
        revision = 1;
      try {
        if (configuredAuth()) {
          const remote = accessStatusSchema.parse(await request('?public=true'));
          policy = remote.policy;
          revision = remote.revision;
        }
      } catch {
        const cached = await repo.status(owner);
        if (cached) {
          policy = cached.policy;
          revision = cached.revision;
        }
      }
      // Wie bei Konten: Ohne freigegebene Rechtstexte ist kein Kauf möglich, also keine Grenze.
      policy = { ...policy, checkoutEnabled: policy.checkoutEnabled && legalReady() };
      status = await repo.guestStatus(policy, Date.now(), revision);
    } else {
      status = accessStatusSchema.parse(await request(''));
      if (!configuredCheckout(owner)) status = { ...status, used: 0, remaining: null };
    }
    await repo.saveStatus(owner, status);
    if (token === generation && owner === accessOwner())
      useAccess.setState({ status, loading: false, error: false });
  } catch {
    if (token === generation && owner === accessOwner())
      useAccess.setState({ status: null, loading: false, error: true });
  }
}
export function initializeAccess() {
  const device = useDeviceState.getState();
  if (device.phase !== 'ready') return;
  const owner = accessOwner(),
    key = owner + '|' + (device.storage === 'memory' ? 'memory' : 'sqlite');
  if (previous !== key) {
    previous = key;
    generation++;
    useAccess.setState({ owner, status: null, last: null, loading: true, error: false });
    void refreshAccess();
  }
}
useAuthState.subscribe(initializeAccess);
/** Core practice stays available offline. Higher levels retain the server's entitlement decision. */
export async function authorizeStart(id: string, source: AccessSource): Promise<AccessGrant> {
  const owner = accessOwner(),
    repo = await getAccessRepository(),
    cached = await repo.existing(owner, id, source);
  if (owner !== accessOwner()) throw new Error('Access identity');
  if (cached) return cached;
  let grant: AccessGrant;
  const { cost, level } = accessSourceDetails(catalogue, source);
  const allowWithoutCheckout = () => {
    const current = useAccess.getState();
    const previous = current.owner === owner ? current.status : null;
    const policy = { ...(previous?.policy ?? DEFAULT_ACCESS_POLICY), checkoutEnabled: false };
    if (level > policy.freeMaxLevel) throw new Error('Access unavailable');
    return accessGrantSchema.parse({
      allowed: true,
      reason: 'allowed',
      id,
      cost,
      status: {
        ...guestAccessStatus(policy, null, Date.now(), previous?.revision ?? 1),
        tier: previous?.tier ?? 'free',
      },
    });
  };
  if (owner === 'guest') {
    let current = useAccess.getState();
    if (current.owner !== owner || !current.status) {
      await refreshAccess();
      current = useAccess.getState();
    }
    if (owner !== accessOwner()) throw new Error('Access identity');
    const status =
      current.status ??
      (await repo.status(owner)) ??
      guestAccessStatus(DEFAULT_ACCESS_POLICY, null, Date.now());
    if (owner !== accessOwner()) throw new Error('Access identity');
    grant = await repo.reserveGuest(
      id,
      source,
      cost,
      level,
      status.policy,
      Date.now(),
      status.revision,
    );
  } else if (level <= DEFAULT_ACCESS_POLICY.freeMaxLevel && !configuredCheckout(owner)) {
    grant = allowWithoutCheckout();
  } else {
    try {
      grant = accessGrantSchema.parse(await request('', { id, source }));
      if (grant.reason === 'limit' && !configuredCheckout(owner)) grant = allowWithoutCheckout();
    } catch (error) {
      if (level > DEFAULT_ACCESS_POLICY.freeMaxLevel || owner !== accessOwner()) throw error;
      grant = allowWithoutCheckout();
    }
  }
  if (owner !== accessOwner()) throw new Error('Access identity');
  await repo.save(owner, source, grant);
  await repo.saveStatus(owner, grant.status);
  if (owner !== accessOwner()) throw new Error('Access identity');
  generation++;
  useAccess.setState({ owner, status: grant.status, loading: false, error: false });
  return grant;
}
