import { SchoolError } from './errors.mjs';

export async function asSchoolBackend(pool, work) {
  const client = await pool.connect();
  try {
    await client.query('begin');
    await client.query('set local role harmonia_school_backend');
    const value = await work(client);
    await client.query('commit');
    return value;
  } catch (error) {
    await client.query('rollback').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

/** A fresh authoritative lookup for every request and before each SSE emission. */
export function createIdentitySource(pool) {
  return async ({ subject, sessionId }) => {
    try {
      return await asSchoolBackend(pool, async (client) => {
        const result = await client.query('select * from school_draft.resolve_identity($1,$2)', [
          subject,
          sessionId,
        ]);
        return result.rows[0];
      });
    } catch {
      // Availability failures never fall back to a cached identity or fixture account.
      throw new SchoolError('error', 503);
    }
  };
}
