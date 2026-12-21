// Liest die zentralen Betreiberangaben (config/betreiber.json) für alle Node-Werkzeuge.
import { readFileSync } from 'node:fs';
import { validateOperatorConfig, withOperator } from '../../apps/mobile/src/legal/operator.ts';

export const operatorPath = new URL('../../config/betreiber.json', import.meta.url);
export const readOperatorConfig = () =>
  validateOperatorConfig(JSON.parse(readFileSync(operatorPath, 'utf8')));
/** Rechts-Manifest mit Betreiberangaben aus der zentralen Datei. */
export const legalManifest = () =>
  withOperator(
    JSON.parse(
      readFileSync(new URL('../../apps/mobile/legal-readiness.json', import.meta.url), 'utf8'),
    ),
    readOperatorConfig(),
  );
