import { expect, test } from '@playwright/test';

test('SQLite grows a six-slot OPFS pool and keeps eight rollback journals isolated', async ({
  page,
  request,
}) => {
  const index = await request.get('/');
  expect(index.ok()).toBe(true);
  const scripts = [...(await index.text()).matchAll(/<script src="([^"]+\.js)"/g)];
  const workerPaths = await Promise.all(
    scripts.map(async ([, path]) => {
      const response = await request.get(path);
      expect(response.ok()).toBe(true);
      return (await response.text()).match(/[^"'\s]*\/worker-[a-z\d]+\.js/)?.[0];
    }),
  );
  const workerPath = workerPaths.find(Boolean);
  expect(workerPath).toBeTruthy();
  // Use the export's worker on its own origin without booting a second SQLite worker from the app.
  await page.goto('/metadata.json');
  const result = await page.evaluate(async (workerPath) => {
    if (!crossOriginIsolated) throw Error('Cross-origin isolation missing');
    const names = [
      'access',
      'device',
      'learning',
      'lessons',
      'motivation',
      'privacy',
      'reports',
      'settings',
    ];
    function createWorker() {
      const worker = new Worker(workerPath);
      let id = 0;
      const pending = new Map();
      worker.onmessage = ({ data }) => {
        if (data.type === 'workerShutdown') {
          pending.get('shutdown').resolve();
        } else if (pending.has(data.id)) {
          const { resolve, reject } = pending.get(data.id);
          pending.delete(data.id);
          if (data.error) reject(new Error(data.error));
          else resolve(data.result);
        }
      };
      worker.onerror = (error) => {
        for (const { reject } of pending.values()) reject(new Error(error.message));
        pending.clear();
      };
      const rpc = (type, data) =>
        new Promise((resolve, reject) => {
          const key = type === 'shutdown' ? 'shutdown' : id++;
          pending.set(key, { resolve, reject });
          worker.postMessage({ id: key, type, data, isSync: false });
        });
      return {
        open: (id) =>
          rpc('open', {
            nativeDatabaseId: id,
            databasePath: `/harmonia-${names[id - 1]}.db`,
            options: {},
          }),
        close: (id) => rpc('close', { nativeDatabaseId: id }),
        exec: (id, source) => rpc('exec', { nativeDatabaseId: id, source }),
        async read(id, source) {
          const statement = { nativeDatabaseId: id, nativeStatementId: id };
          await rpc('prepare', { ...statement, source });
          const rows = await rpc('getAll', statement);
          await rpc('finalize', statement);
          return rows;
        },
        async stop() {
          await rpc('shutdown');
          worker.terminate();
        },
      };
    }
    const root = await navigator.storage.getDirectory();
    const bootstrap = createWorker();
    await bootstrap.open(1);
    await bootstrap.exec(
      1,
      'CREATE TABLE check_pool (value INTEGER); INSERT INTO check_pool VALUES (101);',
    );
    await bootstrap.close(1);
    await bootstrap.stop();
    const folder = await root.getDirectoryHandle('expo-sqlite');
    const capacity = async () => {
      let count = 0;
      for await (const handle of folder.values()) if (handle.kind === 'file') count++;
      return count;
    };
    const freshCapacity = await capacity();
    for await (const [name, handle] of folder.entries()) {
      if ((await capacity()) <= 6) break;
      // An empty path in the first header byte marks an unused pool slot.
      const header = new Uint8Array(await (await handle.getFile()).slice(0, 1).arrayBuffer());
      if (!header[0]) await folder.removeEntry(name);
    }
    const startCapacity = await capacity();
    const client = createWorker();
    const ids = names.map((_, i) => i + 1);
    await Promise.all(ids.map((id) => client.open(id)));
    const expandedCapacity = await capacity();
    const persisted = await client.read(1, 'SELECT value FROM check_pool;');
    // Keep eight write transactions open at once before rolling any of them back.
    for (const id of ids) {
      await client.exec(
        id,
        `CREATE TABLE IF NOT EXISTS check_pool (value INTEGER);
          PRAGMA journal_mode = DELETE; BEGIN; INSERT INTO check_pool VALUES (${id});`,
      );
    }
    const journalModes = [];
    const beforeRollback = [];
    const afterRollback = [];
    for (const id of ids) {
      journalModes.push((await client.read(id, 'PRAGMA journal_mode;'))[0][0]);
      beforeRollback.push(
        (await client.read(id, 'SELECT value FROM check_pool ORDER BY value;')).map(([v]) => v),
      );
    }
    for (const id of ids) {
      await client.exec(id, 'ROLLBACK;');
      afterRollback.push((await client.read(id, 'SELECT value FROM check_pool;')).map(([v]) => v));
      await client.close(id);
    }
    await client.stop();
    return {
      names,
      freshCapacity,
      startCapacity,
      expandedCapacity,
      persisted,
      journalModes,
      beforeRollback,
      afterRollback,
    };
  }, workerPath);
  expect([result.freshCapacity, result.startCapacity, result.expandedCapacity]).toEqual([
    32, 6, 32,
  ]);
  expect(result.persisted).toEqual([[101]]);
  expect(result.journalModes).toEqual(Array(8).fill('delete'));
  expect(result.beforeRollback).toEqual([[1, 101], [2], [3], [4], [5], [6], [7], [8]]);
  expect(result.afterRollback).toEqual([[101], [], [], [], [], [], [], []]);
});
