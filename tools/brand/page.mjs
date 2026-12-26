// HTML-Rahmen der Web-App (apps/mobile/public/index.html): violettes Startbild, bis die App bereit ist,
// Angaben für Safari-Dock und Startbildschirm, Fokusrahmen. Expo ersetzt die %…%-Platzhalter und hängt das
// Programm an; start-screen.web.ts blendet #start aus.
import { RESOURCES } from '../../packages/i18n/src/index.ts';
import { COLORS, DURATION } from '../../packages/ui/src/tokens.ts';
import { markShapes } from './art.mjs';

const { light, dark } = COLORS;
const texts = [
  ['de', RESOURCES.de.translation.startScreen],
  ['en', RESOURCES['en-US'].translation.startScreen],
];
const both = (key) => texts.map(([lang, text]) => `<p lang="${lang}">${text[key]}</p>`).join('');

/** Eine Notenlinie als Welle: vom Berg zum Tal und zurück (0,3642 nähert den Sinus an) */
const HALF = 480;
const wave = `M-240 200c${[0.3642 * HALF, 0, 0.6358 * HALF, -80, HALF, -80].map(Math.round).join(' ')}`;
const line = `${wave}s${Math.round(0.6358 * HALF)} 80 ${HALF} 80 ${Math.round(0.6358 * HALF)}-80 ${HALF}-80 ${Math.round(0.6358 * HALF)} 80 ${HALF} 80`;

export const startPage = () => `<!doctype html>
<html lang="%LANG_ISO_CODE%">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
<title>%WEB_TITLE%</title>
<meta name="theme-color" content="${light.hero}" />
<link rel="manifest" href="/manifest.webmanifest" crossorigin="use-credentials" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<!-- Erzeugt mit pnpm brand:build aus tools/brand/page.mjs, nicht von Hand ändern. -->
<style id="expo-reset">
html, body { height: 100%; }
body { overflow: hidden; }
#root { display: flex; height: 100%; flex: 1; }
</style>
<style>
/* Kein einzelnes Wort in der letzten Zeile, Überschriften gleichmäßig umbrochen */
body { text-wrap-style: pretty; }
h1 { text-wrap-style: balance; }
/* Tastaturfokus: deutlich, in der Farbe der App, auf violetten Bühnen weiß */
:where(:focus-visible) { outline: 3px solid var(--focus, ${light.primary}); outline-offset: 2px; }
:where([data-stage] :focus-visible) { outline-color: ${light.onHero}; }
input:focus-visible, textarea:focus-visible { outline-width: 2px; outline-offset: -2px; }
/* Innen liegt der Rahmen, wo ihn außen eine Kante abschneidet oder der Nachbar verdeckt: bei den Hauptseiten,
   Listenzeilen und scrollbaren Bereichen (focusInside, scrollStop) und auf den Klaviertasten. */
a[role='tab']:focus-visible, [data-focus]:focus-visible { outline-offset: -3px; }
/* Klaviertasten sind weiß, schwarz, violett oder gelb, der doppelte Rahmen ist auf allen zu sehen. */
[data-focus='key']:focus-visible { outline-color: ${light.primary}; box-shadow: inset 0 0 0 5px ${light.surface}; }
[data-focus='piano']:focus-visible::after {
  content: ''; position: absolute; inset: 0; z-index: 3; pointer-events: none;
  border: 3px solid ${light.primary}; box-shadow: inset 0 0 0 2px ${light.surface};
}
/* Überschriften bekommen den Fokus nur vom Programm, damit Vorlesehilfen dort weiterlesen. */
[tabindex='-1']:focus-visible { outline: none; }
/* Fremde Zahlungsformulare sind hell; ohne diese Angabe bekämen sie im Dunkelmodus eine weiße Fläche. */
iframe { color-scheme: light; }
#start {
  position: fixed; inset: 0; display: grid; place-items: center;
  font: 600 15px/1.5 system-ui, sans-serif; text-align: center;
  color: ${light.onHeroMuted}; background: linear-gradient(135deg, ${light.hero}, ${light.heroDeep});
  transition: opacity ${DURATION.fade}ms ease-out;
}
#start.done { opacity: 0; pointer-events: none; }
.start-text { position: absolute; top: calc(50% + 92px); inset-inline: 24px; }
.start-text p { margin: 0 auto 4px; max-width: 30em; }
.start-lines { position: absolute; left: 0; top: calc(50% - 160px); width: 100%; height: 320px; overflow: visible; }
.start-mark { position: relative; width: 120px; height: 120px; overflow: visible; }
.start-slow { visibility: hidden; animation: start-slow 0s 10s forwards; }
@keyframes start-slow { to { visibility: visible; } }
@keyframes start-glow { from { opacity: 0.15; } }
@media (prefers-color-scheme: dark) {
  #start { color: ${dark.onHeroMuted}; background: linear-gradient(135deg, ${dark.hero}, ${dark.heroDeep}); }
}
@media (prefers-reduced-motion: no-preference) {
  .start-glow { animation: start-glow 900ms ease-in-out infinite alternate; }
}
@media (prefers-reduced-motion: reduce) { #start { transition: none; } }
</style>
</head>
<body>
<div id="root"></div>
<div id="start">
<svg class="start-lines" viewBox="0 0 1440 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="${light.onHero}" stroke-opacity="0.35" stroke-width="1.5">
<path id="start-line" d="${line}" />
${[-48, -24, 24, 48].map((y) => `<use href="#start-line" y="${y}" />`).join('\n')}
</svg>
<svg class="start-mark" viewBox="10 8 78 78" aria-hidden="true" fill="${light.onHero}">
<radialGradient id="start-light"><stop stop-color="${light.accent}" stop-opacity="0.75" /><stop offset="1" stop-color="${light.accent}" stop-opacity="0" /></radialGradient>
<circle class="start-glow" cx="61" cy="67" r="26" fill="url(#start-light)" />${markShapes()}
</svg>
<div class="start-text">
<noscript>${both('script')}</noscript>
<div class="start-slow">${both('slow')}</div>
</div>
</div>
</body>
</html>
`;
