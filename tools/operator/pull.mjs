// Holt die im Admin-Konto gespeicherten Betreiberangaben und schreibt config/betreiber.json (ADR 0093).
// Aufruf vor einem Build: `pnpm betreiber:pull`. Nutzt dieselben öffentlichen Werte wie die App:
// EXPO_PUBLIC_SUPABASE_URL und EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY (oder …_ANON_KEY).
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseAuthConfig } from '../../apps/mobile/src/auth/config.ts';
import {
  operatorReleaseMissing,
  validateOperatorConfig,
} from '../../apps/mobile/src/legal/operator.ts';
import { operatorPath } from './load.mjs';

export async function pullOperator({ url, key, fetchImpl = fetch } = {}) {
  const config = parseAuthConfig(url, key);
  if (!config)
    throw new Error(
      'EXPO_PUBLIC_SUPABASE_URL und EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY fehlen oder sind ungültig',
    );
  const response = await fetchImpl(config.url + '/functions/v1/operator', {
    headers: { apikey: config.key },
    signal: AbortSignal.timeout(15000),
  });
  if (response.status !== 200)
    throw new Error('Betreiberangaben nicht abrufbar: ' + response.status);
  const data = await response.json();
  if (!data.config) return { changed: false, revision: 0, missing: null };
  const next = validateOperatorConfig(data.config);
  const text = JSON.stringify(next, null, 2) + '\n';
  const changed = readFileSync(operatorPath, 'utf8') !== text;
  return { changed, revision: data.revision, missing: operatorReleaseMissing(next), text };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const check = process.argv.includes('--check');
  const result = await pullOperator({
    url: process.env.EXPO_PUBLIC_SUPABASE_URL,
    key:
      process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  });
  if (!result.revision) {
    console.log('Im Admin-Konto sind noch keine Betreiberangaben gespeichert. Datei unverändert.');
  } else if (check) {
    console.log(result.changed ? 'config/betreiber.json weicht vom Admin-Stand ab.' : 'Aktuell.');
    if (result.changed) process.exitCode = 1;
  } else {
    if (result.changed) writeFileSync(operatorPath, result.text);
    console.log(
      `Stand ${result.revision} ${result.changed ? 'übernommen' : 'war schon aktuell'}. ` +
        (result.missing.length
          ? `Noch offen: ${result.missing.join(', ')}`
          : 'Alle Pflichtangaben sind vorhanden.'),
    );
  }
}
