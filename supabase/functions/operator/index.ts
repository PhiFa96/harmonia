import { createClient } from 'npm:@supabase/supabase-js@2.117.3';
import { OPERATOR_HEADERS, handleOperator } from '../_shared/operator-settings.ts';

// Betreiberangaben lesen (öffentlich) und als Admin speichern (ADR 0093).
const client = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(10000) }) },
  },
);

Deno.serve(async (request) => {
  try {
    return await handleOperator(request, {
      async user(authorization) {
        if (!authorization?.startsWith('Bearer ')) return null;
        const auth = await client.auth.getUser(authorization.slice(7));
        const user = auth.data.user;
        return !auth.error && user && !user.is_anonymous ? user.id : null;
      },
      async isAdmin(user) {
        const result = await client.rpc('is_operator_admin', { actor: user });
        if (result.error) throw result.error;
        return result.data === true;
      },
      async read() {
        const result = await client
          .from('operator_settings')
          .select('config,revision,updated_at')
          .eq('id', 1)
          .maybeSingle();
        if (result.error) throw result.error;
        if (!result.data) return null;
        const row: { config: unknown; revision: number; updated_at: string } = result.data;
        return {
          config: row.config,
          revision: row.revision,
          updatedAt: new Date(row.updated_at).toISOString(),
        };
      },
      async save(user, config, expected) {
        const result = await client.rpc('save_operator_settings', {
          actor: user,
          next: config,
          expected,
        });
        if (result.error) {
          if (result.error.code === '40001') return 'conflict';
          if (result.error.code === '42501') return 'forbidden';
          throw result.error;
        }
        return result.data as { revision: number; updatedAt: string };
      },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'unavailable' }), {
      status: 503,
      headers: OPERATOR_HEADERS,
    });
  }
});
