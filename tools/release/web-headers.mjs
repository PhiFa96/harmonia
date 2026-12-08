import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';

export function checkWebHeaders(headers, wasm = false) {
  return [
    ...(headers.get('cross-origin-opener-policy') === 'same-origin' ? [] : ['COOP']),
    ...(headers.get('cross-origin-embedder-policy') === 'require-corp' ? [] : ['COEP']),
    ...(wasm && headers.get('content-type')?.split(';')[0] !== 'application/wasm'
      ? ['WASM MIME']
      : []),
  ];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { positionals, values } = parseArgs({
    options: { 'expected-index': { type: 'string' } },
    allowPositionals: true,
  });
  const [origin, wasmPath] = positionals;
  if (!origin || positionals.length > 2)
    throw Error('Aufruf: web-headers.mjs ORIGIN [/wasm] [--expected-index DATEI]');
  const expectedIndex = values['expected-index'];
  const checksum = (bytes) => createHash('sha256').update(bytes).digest('hex');
  const endpoint = new URL(origin);
  if (
    !['http:', 'https:'].includes(endpoint.protocol) ||
    endpoint.username ||
    endpoint.password ||
    (wasmPath !== undefined && (!wasmPath.startsWith('/') || wasmPath.startsWith('//')))
  )
    throw new Error('Origin und lokaler WASM-Pfad erwartet');
  const paths = wasmPath
    ? [
        ['/', false],
        [wasmPath, true],
      ]
    : [['/', false]];
  for (const [path, wasm] of paths) {
    const url = new URL(path, endpoint);
    if (url.origin !== endpoint.origin) throw new Error('WASM-Pfad muss dieselbe Origin haben');
    const verifyIndex = !wasm && expectedIndex !== undefined;
    const res = await fetch(url, {
      method: verifyIndex ? 'GET' : 'HEAD',
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    });
    const failures = checkWebHeaders(res.headers, wasm);
    if (!res.ok || failures.length)
      throw new Error(path + ' · ' + [res.status, ...failures].join(', '));
    if (verifyIndex) {
      const expected = checksum(await readFile(expectedIndex));
      const served = checksum(Buffer.from(await res.arrayBuffer()));
      if (served !== expected)
        throw Error(path + ' · Web-Export entspricht nicht der erwarteten Revision');
      console.log(path + ' · SHA-256 ' + served);
    }
    console.log(path + ' · Header vollständig');
  }
}
