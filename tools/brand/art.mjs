// Bilder der Marke als SVG: das Zeichen aus docs/plan/bilder/logo-zeichen.svg vor dem Notenband der App.
// Bandkurve und Farben kommen aus @harmonia/ui, damit Symbol und App zusammenpassen.
import { staffPath } from '../../packages/ui/src/ribbon.ts';
import { COLORS } from '../../packages/ui/src/tokens.ts';

const { hero, heroDeep, onHero, accent } = COLORS.light;
/** Flächenfarben für Startbild, Manifest und Android-Symbol */
export const BRAND = { background: hero, page: COLORS.light.background };

/** Zwei Noten mit Balken bilden ein H; `second` beschreibt den Kopf der zweiten, gelben Note. */
export const markShapes = (second = `fill="${accent}"`) => `
    <rect x="31" y="20" width="8" height="54" rx="1.5"/>
    <rect x="65" y="12" width="8" height="54" rx="1.5"/>
    <polygon points="31,47 73,38 73,49 31,58"/>
    <ellipse cx="27" cy="75" rx="12.5" ry="9" transform="rotate(-22 27 75)"/>
    <ellipse cx="61" cy="67" rx="12.5" ry="9" transform="rotate(-22 61 67)" ${second}/>`;

/**
 * Zeichen in einem Feld von 100 × 100. Die Köpfe hängen links unten, deshalb liegt die sichtbare Mitte
 * etwas rechts unterhalb der rechnerischen (44 | 48).
 */
const mark = (scale, second = accent) => `
  <g transform="translate(50 50) scale(${scale}) translate(-46 -49.5)" fill="${onHero}">${markShapes(`fill="${second}"`)}
  </g>`;

// Zehnfach vergrößert gerechnet, damit die Schrittweite der Bandkurve bei 1024 px nicht sichtbar wird.
const WAVE = { axis: 'x', center: 520, amplitude: 120, length: 1240, phase: 2.7 };
const ribbon = (color, opacity) => `
  <path transform="scale(0.1)" d="${staffPath(WAVE, -400, 1400, 108)}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="12"/>`;

/** Violette Fläche; `rx` rundet die Ecken. */
const field = (rx, content = '') => `
  <defs>
    <linearGradient id="field" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${hero}"/><stop offset="1" stop-color="${heroDeep}"/>
    </linearGradient>
    <clipPath id="shape"><rect width="100" height="100" rx="${rx}"/></clipPath>
  </defs>
  <g clip-path="url(#shape)"><rect width="100" height="100" fill="url(#field)"/>${content}
  </g>`;

const svg = (content) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${content}\n</svg>\n`;

const LINES = ribbon(onHero, 0.3);

/** App-Symbol ohne runde Ecken; iOS, Android und macOS schneiden es selbst zu. */
export const appIcon = svg(field(0, LINES) + mark(0.86));
/** iOS legt bei dunklem Homescreen selbst eine dunkle Fläche unter das Zeichen. */
export const appIconDark = svg(ribbon(COLORS.dark.primary, 0.55) + mark(0.86));
/** iOS färbt diese Fassung in der gewählten Farbe ein; nur Helligkeiten zählen. */
export const appIconTinted = svg(ribbon(onHero, 0.3) + mark(0.86, '#C8C8C8'));
/** Android schneidet das Symbol in wechselnde Formen: Das Zeichen bleibt im sicheren Kreis. */
export const maskableIcon = svg(field(0, LINES) + mark(0.68));
export const adaptiveForeground = svg(mark(0.58));
/** Android zeigt nur die mittleren zwei Drittel; die Linien sind entsprechend kleiner. */
export const adaptiveBackground = svg(
  field(0, `<g transform="translate(16.5 16.5) scale(0.67)">${LINES}</g>`),
);
/** Einfarbig für Android-Symbole in der Farbe des Hintergrundbilds und für Benachrichtigungen */
export const adaptiveMonochrome = svg(mark(0.58, onHero));
export const notificationIcon = svg(mark(1.2, onHero));
/** Zeichen allein für den Startbildschirm; die Fläche dahinter ist BRAND.background. */
export const splash = svg(mark(1.2));
/** Eigene runde Ecken für Browser, die das Symbol unverändert zeigen */
export const webIcon = svg(field(22, LINES) + mark(0.86));
/** In der Tab-Leiste zählt nur das Zeichen: größer und ohne Linien. */
export const favicon = svg(field(22) + mark(1));
