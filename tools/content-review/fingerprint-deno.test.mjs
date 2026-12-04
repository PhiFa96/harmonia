import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { root } from './repository.mjs';

test('Node und Deno erzeugen byteidentische kanonische Ausgaben und Prüfwerte', () => {
  const probe = 'tools/content-review/fingerprint-probe.ts';
  const node = spawnSync(process.execPath, [probe], { cwd: root });
  const deno = spawnSync('npx', ['-y', 'deno@2.9.6', 'run', '--config', 'tools/deno.json', probe], {
    cwd: root,
  });
  assert.equal(node.status, 0, node.stderr.toString());
  assert.equal(deno.status, 0, deno.stderr.toString());
  assert.ok(node.stdout.length > 200 && deno.stdout.equals(node.stdout));
});
