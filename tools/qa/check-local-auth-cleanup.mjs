import { localBackend } from '../../e2e/web/local-backend.mjs';

export default async function checkLocalAuthCleanup() {
  const backend = localBackend();
  try {
    const count = await backend.remainingAccounts();
    console.log(`Remaining local browser fixture accounts: ${count}`);
    if (count !== 0) throw new Error('Local browser fixture accounts remain');
  } finally {
    await backend.close();
  }
}
