// E-Mail mit dem Anmeldecode (supabase/templates/email-code.html), die erste Nachricht an neue Kunden:
// weiße Taste mit dem Code auf violetter Bühne. Mailprogramme laden weder unsere Schrift noch Bilder von
// selbst und lesen oft nur Angaben direkt am Element. Deshalb Tabellen, Systemschrift und keine Bilder;
// Notenlinien, Rundungen und die dunkle Fassung sind Zugaben, ohne die nichts fehlt.
import { RESOURCES } from '../../packages/i18n/src/index.ts';
import { COLORS } from '../../packages/ui/src/tokens.ts';
import { readOperatorConfig } from '../operator/load.mjs';

const { light, dark } = COLORS;
const FONT = "Figtree, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const text = (size, line, weight = 400) =>
  `margin: 0; font-family: ${FONT}; font-size: ${size}px; line-height: ${line}px; font-weight: ${weight};`;

/** Fünf Notenlinien hinter der Taste als Hintergrund; ohne Unterstützung bleibt die Fläche violett. */
const LINES = [0, 1, 2, 3, 4].map((line) => 128 + 14 * line);
const staff = [
  `background-image: ${LINES.map(() => 'linear-gradient(rgba(255, 255, 255, 0.28), rgba(255, 255, 255, 0.28))').join(', ')}`,
  `background-position: ${LINES.map((y) => `0 ${y}px`).join(', ')}`,
  'background-size: 100% 1px',
  'background-repeat: no-repeat',
].join('; ');

/** Vorlage für Supabase Auth, durchgehend deutsch und englisch; `{{ .Token }}` ersetzt der Server. */
export const emailPage = (name = readOperatorConfig().brand.appName) => {
  const locales = ['de', 'en'].map((lang) => ({
    lang,
    t: RESOURCES[lang === 'de' ? 'de' : 'en-US'].translation.emailCode,
  }));
  const table = 'role="presentation" cellpadding="0" cellspacing="0" border="0"';
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light dark" />
<meta name="supported-color-schemes" content="light dark" />
<title>${name}</title>
<!-- Erzeugt mit pnpm brand:build aus tools/brand/email.mjs, nicht von Hand ändern. -->
<style>
@media (prefers-color-scheme: dark) {
  .page { background-color: ${dark.background} !important; }
  .card { background-color: ${dark.surface} !important; }
  .text { color: ${dark.text} !important; }
  .muted { color: ${dark.textMuted} !important; }
  .rule { border-color: ${dark.border} !important; }
}
</style>
</head>
<body class="page" style="margin: 0; padding: 0; background-color: ${light.background};">
<table ${table} width="100%" class="page" style="background-color: ${light.background};">
<tr>
<td align="center" style="padding: 32px 16px;">
<table ${table} width="480" class="card" style="width: 100%; max-width: 480px; background-color: ${light.surface}; border-radius: 24px; border-collapse: separate; overflow: hidden;">
<tr>
<td align="center" bgcolor="${light.hero}" style="padding: 28px 24px 32px; background-color: ${light.hero}; border-radius: 24px 24px 0 0; ${staff};">
<h1 style="${text(22, 28, 800)} color: ${light.onHero};"><span aria-hidden="true" style="color: ${light.accent};">&#9835;</span> ${name}</h1>
${locales.map(({ lang, t }) => `<p lang="${lang}" style="${text(15, 22)} color: ${light.onHeroMuted};">${t.intro}</p>`).join('\n')}
<table ${table} style="margin-top: 24px; border-collapse: separate;">
<tr>
<td align="center" bgcolor="${light.onHero}" style="padding: 14px 20px 12px 30px; background-color: ${light.onHero}; border-radius: 16px; border-bottom: 6px solid ${light.onHeroMuted};">
<h2 style="${text(38, 46, 800)} letter-spacing: 10px; color: ${light.heroDeep};">{{ .Token }}</h2>
</td>
</tr>
</table>
</td>
</tr>
${locales
  .map(
    ({ lang, t }, index) => `<tr>
<td lang="${lang}" class="rule" style="padding: 24px 32px; border-top: ${index ? `1px solid ${light.border}` : '0'};">
<p class="text" style="${text(16, 24)} color: ${light.text};">${t.enter.replace('{{app}}', name)}</p>
<p class="muted" style="${text(14, 20)} padding-top: 8px; color: ${light.textMuted};">${t.ignore}</p>
</td>
</tr>`,
  )
  .join('\n')}
</table>
</td>
</tr>
</table>
</body>
</html>
`;
};
