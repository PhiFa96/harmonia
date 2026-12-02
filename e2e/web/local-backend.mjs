import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import pg from 'pg';

function localUrl(value, protocol) {
  const url = new URL(value);
  if (
    url.protocol !== protocol ||
    !['127.0.0.1', 'localhost'].includes(url.hostname) ||
    url.search ||
    url.hash
  )
    throw new Error('Local Supabase only');
  return url;
}

export function localSupabaseStatus() {
  try {
    const status = JSON.parse(
      execFileSync('pnpm', ['exec', 'supabase', 'status', '-o', 'json'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      }),
    );
    const apiUrl = localUrl(status.API_URL, 'http:');
    if (apiUrl.username || apiUrl.password || apiUrl.pathname !== '/') throw new Error();
    localUrl(status.DB_URL, 'postgresql:');
    if (!status.ANON_KEY || !status.SERVICE_ROLE_KEY) throw new Error();
    return {
      apiUrl,
      dbUrl: status.DB_URL,
      anonKey: status.ANON_KEY,
      serviceRoleKey: status.SERVICE_ROLE_KEY,
    };
  } catch {
    throw new Error('Local Supabase status, endpoints or keys unavailable');
  }
}

export function localBackend() {
  const { apiUrl, dbUrl, anonKey, serviceRoleKey } = localSupabaseStatus();
  const database = new pg.Pool({ connectionString: dbUrl, connectionTimeoutMillis: 5000 });
  const emails = [];
  const existingCohorts = new Set();

  async function api(path, { method = 'GET', body, token, admin = false } = {}) {
    const url = new URL(path, apiUrl);
    if (url.origin !== apiUrl.origin) throw new Error('Local Supabase only');
    const key = admin ? serviceRoleKey : anonKey;
    let response;
    try {
      response = await fetch(url, {
        method,
        headers: {
          apikey: key,
          Authorization: 'Bearer ' + (token ?? key),
          'Content-Type': 'application/json',
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        redirect: 'error',
        signal: AbortSignal.timeout(30000),
      });
      if (response.ok) {
        const raw = await response.text();
        return raw ? JSON.parse(raw) : null;
      }
    } catch {
      throw new Error(`Local fixture ${method} ${url.pathname} did not return valid JSON`);
    }
    throw new Error(`Local fixture ${method} ${url.pathname} returned HTTP ${response.status}`);
  }

  return {
    api,
    storageKey: `sb-${apiUrl.hostname.split('.')[0]}-auth-token`,
    async account(kind) {
      if (!emails.length) {
        try {
          const cohorts = await database.query('select id from public.league_cohorts');
          for (const { id } of cohorts.rows) existingCohorts.add(id);
        } catch {
          throw new Error('Local league fixture starting state unavailable');
        }
      }
      const email = `t4b-${kind}-${randomUUID()}@example.invalid`;
      const password = randomUUID() + 'Aa!42';
      // Register before the request so cleanup also covers a lost creation response.
      emails.push(email);
      await api('/auth/v1/admin/users', {
        admin: true,
        method: 'POST',
        body: { email, password, email_confirm: true },
      });
      return api('/auth/v1/token?grant_type=password', {
        method: 'POST',
        body: { email, password },
      });
    },
    async close() {
      try {
        if (!emails.length) return;
        const client = await database.connect();
        try {
          await client.query('begin');
          const cohorts = await client.query(
            `select distinct m.cohort_id from public.league_members m
             join auth.users u on u.id = m.user_id where u.email = any($1)`,
            [emails],
          );
          // GoTrue's audit entries have no user FK and survive account deletion.
          await client.query(
            `delete from auth.audit_log_entries
             where payload->>'actor_username' = any($1)
                or payload#>>'{traits,user_email}' = any($1)`,
            [emails],
          );
          // Auth foreign keys cascade to the fixture's runs, steps and league memberships.
          await client.query('delete from auth.users where email = any($1)', [emails]);
          await client.query(
            `delete from public.league_cohorts c where c.id = any($1)
             and not exists (select 1 from public.league_members m where m.cohort_id = c.id)`,
            [
              cohorts.rows
                .map(({ cohort_id }) => cohort_id)
                .filter((id) => !existingCohorts.has(id)),
            ],
          );
          await client.query('commit');
        } finally {
          // Release the connection even if the transaction failed before commit.
          client.release(true);
        }
      } catch {
        throw new Error('Local browser fixtures could not be removed');
      } finally {
        await database.end();
      }
    },
    async remainingAccounts() {
      try {
        const result = await database.query(
          `select count(*)::int as count from auth.users
           where email ~ '^t4b-(league|rush)-[0-9a-f-]{36}@example[.]invalid$'`,
        );
        return result.rows[0].count;
      } catch {
        throw new Error('Local browser fixture accounts could not be counted');
      }
    },
  };
}
