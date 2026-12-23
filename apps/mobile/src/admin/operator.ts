// Firmendaten über ein Admin-Konto lesen und speichern (ADR 0093).
import { create } from 'zustand';
import { configuredAuth } from '@/auth/config';
import { useAuthState } from '@/auth';
import { validateOperatorConfig } from '@/legal/operator';
import type { OperatorConfig } from '@/legal/operator';

export interface OperatorState {
  config: OperatorConfig | null;
  revision: number;
  missing: string[] | null;
  admin: boolean;
}
export type SaveResult =
  | { kind: 'saved'; revision: number; missing: string[] }
  | { kind: 'conflict' }
  | { kind: 'invalid'; message: string }
  | { kind: 'forbidden' };

/** Nur für die Anzeige des Admin-Eintrags im Profil; Rechte prüft allein der Server. */
export const useOperatorAdmin = create<{ owner: string | null; admin: boolean }>()(() => ({
  owner: null,
  admin: false,
}));

function endpoint() {
  const config = configuredAuth();
  if (!config) throw new Error('Operator configuration');
  return { url: config.url + '/functions/v1/operator', key: config.key };
}
function authHeaders(): Record<string, string> {
  const session = useAuthState.getState().session;
  return session ? { Authorization: 'Bearer ' + session.access_token } : {};
}

export async function fetchOperator(): Promise<OperatorState> {
  const { url, key } = endpoint();
  const response = await fetch(url, {
    headers: { apikey: key, ...authHeaders() },
    signal: AbortSignal.timeout(15000),
  });
  if (response.status !== 200) throw new Error('Operator unavailable');
  const data = (await response.json()) as {
    config: unknown;
    revision: number;
    missing: string[] | null;
    admin: boolean;
  };
  return {
    config: data.config ? validateOperatorConfig(data.config) : null,
    revision: data.revision,
    missing: data.missing,
    admin: data.admin,
  };
}

export async function saveOperator(config: OperatorConfig, revision: number): Promise<SaveResult> {
  const { url, key } = endpoint();
  const response = await fetch(url, {
    method: 'PUT',
    headers: { apikey: key, 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ config, revision }),
    signal: AbortSignal.timeout(15000),
  });
  const data = (await response.json().catch(() => ({}))) as {
    revision?: number;
    missing?: string[];
    message?: string;
  };
  if (response.status === 200 && typeof data.revision === 'number')
    return { kind: 'saved', revision: data.revision, missing: data.missing ?? [] };
  if (response.status === 409) return { kind: 'conflict' };
  if (response.status === 400) return { kind: 'invalid', message: data.message ?? '' };
  if (response.status === 401 || response.status === 403) return { kind: 'forbidden' };
  throw new Error('Operator unavailable');
}

/** Prüft still, ob das angemeldete Konto Admin ist; Fehler blenden den Eintrag aus. */
export async function refreshOperatorAdmin() {
  const session = useAuthState.getState().session;
  const owner = session && !session.user.is_anonymous ? session.user.id : null;
  if (!owner || !configuredAuth()) {
    useOperatorAdmin.setState({ owner: null, admin: false });
    return;
  }
  try {
    const { admin } = await fetchOperator();
    if (useAuthState.getState().session?.user.id === owner)
      useOperatorAdmin.setState({ owner, admin });
  } catch {
    useOperatorAdmin.setState({ owner, admin: false });
  }
}
