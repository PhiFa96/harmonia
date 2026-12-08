import { aiActReleaseProblems } from './ai-act/model.mjs';
import { readFileSync } from 'node:fs';
import { legalReleaseMissing } from '../apps/mobile/src/legal/readiness.ts';
const input = JSON.parse(
  readFileSync(new URL('../apps/mobile/legal-readiness.json', import.meta.url), 'utf8'),
);
const scope = process.env.RELEASE_SCOPE ?? 'full-v1';
if (!['kern-v1', 'full-v1'].includes(scope)) throw new Error('Unbekannter Release-Umfang');
const tutor = scope !== 'kern-v1';
const missing = [
  ...legalReleaseMissing(input, { tutor }),
  ...aiActReleaseProblems().map((p) => 'aiAct.' + p),
];
if (!tutor) console.log('approvals.anthropicDpa · nicht im Umfang kern-v1');
if (process.argv.includes('--release') && missing.length) {
  console.error('Release blocked; missing legal evidence: ' + missing.join(', '));
  process.exitCode = 1;
} else
  console.log(
    'Legal readiness checked: ' +
      missing.length +
      ' open evidence fields; no legal approval inferred.',
  );
