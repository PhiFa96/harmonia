// Zeigt offene Betreiberangaben und, mit --env, die daraus abgeleiteten öffentlichen
// Build-Variablen für EAS bzw. den Web-Build (Rechtstext-URLs).
import { OPERATOR_FIELDS, operatorReleaseMissing } from '../../apps/mobile/src/legal/operator.ts';
import { generatedLegalLinks, LEGAL_DOCUMENTS } from '../legal/render.mjs';
import { readOperatorConfig } from './load.mjs';

const config = readOperatorConfig();
const labels = Object.fromEntries(OPERATOR_FIELDS.map((f) => [`${f.section}.${f.key}`, f.label]));
const missing = operatorReleaseMissing(config);
if (process.argv.includes('--env')) {
  if (!config.web.publicOrigin) {
    console.error('Öffentliche Web-Adresse fehlt in config/betreiber.json.');
    process.exitCode = 1;
  } else {
    const links = generatedLegalLinks(config.web.publicOrigin);
    const keys = {
      EXPO_PUBLIC_LEGAL_IMPRINT: links.imprint,
      EXPO_PUBLIC_LEGAL_PRIVACY_DE: links.privacyDe,
      EXPO_PUBLIC_LEGAL_PRIVACY_EN: links.privacyEn,
      EXPO_PUBLIC_LEGAL_TERMS_DE: links.termsDe,
      EXPO_PUBLIC_LEGAL_TERMS_EN: links.termsEn,
      EXPO_PUBLIC_LEGAL_WITHDRAWAL_DE: links.withdrawalDe,
      EXPO_PUBLIC_LEGAL_WITHDRAWAL_EN: links.withdrawalEn,
      EXPO_PUBLIC_AUTH_WEB_ORIGIN: config.web.publicOrigin,
    };
    for (const [key, value] of Object.entries(keys)) console.log(`${key}=${value}`);
    console.log(
      '# EXPO_PUBLIC_LEGAL_RELEASE_APPROVED erst nach belegter Rechtsprüfung auf true setzen.',
    );
  }
} else {
  console.log(`App-Name: ${config.brand.appName}`);
  console.log(
    missing.length
      ? `Offene Pflichtangaben (${missing.length}):\n` +
          missing.map((key) => `  - ${labels[key] ?? key} (${key})`).join('\n')
      : 'Alle Pflichtangaben sind eingetragen. Rechtliche Prüfung bleibt eine eigene Freigabe.',
  );
  console.log(
    `Rechtstext-Entwürfe: ${LEGAL_DOCUMENTS.length} Fassungen, Vorschau mit pnpm legal:drafts`,
  );
}
