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
  const [, , origin, wasmPath] = process.argv;
  const endpoint = new URL(origin);
  if (
    !['http:', 'https:'].includes(endpoint.protocol) ||
    endpoint.username ||
    endpoint.password ||
    (wasmPath !== undefined && (!wasmPath.startsWith('/') || wasmPath.startsWith('//')))
  )
    throw new Error('Origin und lokaler WASM-Pfad erwartet');
  const paths = wasmPath ? [['/', false], [wasmPath, true]] : [['/', false]];
  for (const [path, wasm] of paths) {
    const url = new URL(path, endpoint);
    if (url.origin !== endpoint.origin) throw new Error('WASM-Pfad muss dieselbe Origin haben');
    const res = await fetch(url, {
      method: 'HEAD',
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    });
    const failures = checkWebHeaders(res.headers, wasm);
    if (!res.ok || failures.length)
      throw new Error(path + ' · ' + [res.status, ...failures].join(', '));
    console.log(path + ' · Header vollständig');
  }
}
