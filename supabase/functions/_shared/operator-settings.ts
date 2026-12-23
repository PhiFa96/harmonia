// Betreiberangaben über ein Admin-Konto (ADR 0093). Reine Logik, Abhängigkeiten werden übergeben,
// damit derselbe Code in Deno (Function) und Node (Tests) läuft.
import {
  operatorReleaseMissing,
  validateOperatorConfig,
} from '../../../apps/mobile/src/legal/operator.ts';
import type { OperatorConfig } from '../../../apps/mobile/src/legal/operator.ts';

export interface OperatorRow {
  config: unknown;
  revision: number;
  updatedAt: string;
}
export interface OperatorDeps {
  /** Konto-ID aus einem geprüften JWT oder null ohne gültige Anmeldung. */
  user(authorization: string | null): Promise<string | null>;
  isAdmin(user: string): Promise<boolean>;
  read(): Promise<OperatorRow | null>;
  save(
    user: string,
    config: OperatorConfig,
    expected: number,
  ): Promise<{ revision: number; updatedAt: string } | 'conflict' | 'forbidden'>;
}

export const OPERATOR_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'apikey,content-type,authorization,x-client-info',
  'Access-Control-Allow-Methods': 'GET,PUT,OPTIONS',
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: OPERATOR_HEADERS });
const MAX_BODY = 16384;

async function body(request: Request): Promise<unknown> {
  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_BODY) throw new Error('Body too large');
  return JSON.parse(text);
}

/**
 * GET: öffentlicher Stand (die Angaben erscheinen ohnehin im Impressum) samt Admin-Hinweis
 * für angemeldete Konten. PUT: nur Admins, gegen den erwarteten Stand.
 */
export async function handleOperator(request: Request, deps: OperatorDeps): Promise<Response> {
  if (request.method === 'OPTIONS')
    return new Response(null, { status: 204, headers: OPERATOR_HEADERS });
  const authorization = request.headers.get('Authorization');
  if (request.method === 'GET') {
    const [row, user] = await Promise.all([
      deps.read(),
      authorization ? deps.user(authorization) : Promise.resolve(null),
    ]);
    const admin = user ? await deps.isAdmin(user) : false;
    if (!row)
      return json(200, { config: null, revision: 0, updatedAt: null, missing: null, admin });
    const config = validateOperatorConfig(row.config);
    return json(200, {
      config,
      revision: row.revision,
      updatedAt: row.updatedAt,
      missing: operatorReleaseMissing(config),
      admin,
    });
  }
  if (request.method !== 'PUT') return json(405, { error: 'method' });
  const user = authorization ? await deps.user(authorization) : null;
  if (!user) return json(401, { error: 'auth' });
  if (!(await deps.isAdmin(user))) return json(403, { error: 'admin' });
  let input: unknown;
  try {
    input = await body(request);
  } catch {
    return json(400, { error: 'schema' });
  }
  const { config, revision } = (input ?? {}) as { config?: unknown; revision?: unknown };
  if (typeof revision !== 'number' || !Number.isInteger(revision) || revision < 0)
    return json(400, { error: 'schema' });
  let valid: OperatorConfig;
  try {
    valid = validateOperatorConfig(config);
  } catch (error) {
    return json(400, { error: 'invalid', message: (error as Error).message });
  }
  const result = await deps.save(user, valid, revision);
  if (result === 'conflict') return json(409, { error: 'conflict' });
  if (result === 'forbidden') return json(403, { error: 'admin' });
  return json(200, { ...result, missing: operatorReleaseMissing(valid) });
}
