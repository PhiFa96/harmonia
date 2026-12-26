// Zeichnungen der Website aus denselben Bausteinen wie in der App: Notenband (packages/ui/src/ribbon.ts),
// Tonleiter der Einrichtung und Notenköpfe des Lernpfads. Alles ist Schmuck und für Screenreader
// ausgeblendet; Farben und Bewegung stehen in website/styles.css.
import { ribbonPoint, staffOffset, staffPath } from '../../packages/ui/src/ribbon.ts';
import { roundedRect } from '../../packages/ui/src/shape.ts';

// Umrisse aus Bravura (© Steinberg Media Technologies GmbH, SIL OFL 1.1), Einheit ist ein Linienabstand.
/** G-Schlüssel (SMuFL U+E050); der Ursprung liegt auf der g¹-Linie. */
const CLEF =
  'M1.504 -1.66C1.496 -1.708 1.504 -1.712 1.528 -1.736C1.96 -2.14 2.288 -2.648 2.288 -3.26C2.288 -3.608 2.192 -3.952 2.028 -4.192C1.968 -4.28 1.864 -4.392 1.82 -4.392C1.764 -4.392 1.64 -4.288 1.56 -4.2C1.264 -3.872 1.168 -3.372 1.168 -2.956C1.168 -2.724 1.196 -2.464 1.224 -2.3C1.232 -2.252 1.236 -2.244 1.188 -2.204C0.612 -1.728 0 -1.156 0 -0.348C0 0.348 0.476 1.008 1.456 1.008C1.548 1.008 1.652 1 1.732 0.984C1.776 0.976 1.784 0.972 1.792 1.02C1.84 1.288 1.9 1.636 1.9 1.824C1.9 2.416 1.5 2.488 1.264 2.488C1.048 2.488 0.944 2.424 0.944 2.372C0.944 2.344 0.98 2.332 1.072 2.304C1.196 2.268 1.34 2.16 1.34 1.928C1.34 1.708 1.2 1.52 0.956 1.52C0.688 1.52 0.528 1.732 0.528 1.98C0.528 2.24 0.684 2.632 1.288 2.632C1.556 2.632 2.076 2.512 2.076 1.832C2.076 1.604 2.004 1.224 1.96 0.976C1.952 0.928 1.956 0.932 2.012 0.908C2.416 0.748 2.684 0.408 2.684 -0.044C2.684 -0.556 2.308 -1.008 1.72 -1.008C1.616 -1.008 1.616 -1.008 1.604 -1.08ZM1.88 -3.772C2.012 -3.772 2.12 -3.664 2.12 -3.444C2.12 -3 1.74 -2.64 1.424 -2.364C1.396 -2.34 1.38 -2.344 1.372 -2.396C1.356 -2.5 1.348 -2.636 1.348 -2.764C1.348 -3.388 1.636 -3.772 1.88 -3.772ZM1.444 -1.048C1.456 -0.972 1.456 -0.976 1.384 -0.952C1.032 -0.832 0.804 -0.516 0.804 -0.176C0.804 0.184 0.992 0.44 1.264 0.532C1.296 0.544 1.344 0.556 1.372 0.556C1.404 0.556 1.42 0.536 1.42 0.512C1.42 0.484 1.388 0.472 1.36 0.46C1.192 0.388 1.072 0.216 1.072 0.032C1.072 -0.196 1.228 -0.368 1.472 -0.436C1.536 -0.452 1.544 -0.448 1.552 -0.404L1.752 0.788C1.76 0.832 1.756 0.832 1.696 0.844C1.632 0.856 1.552 0.864 1.472 0.864C0.772 0.864 0.32 0.476 0.32 -0.08C0.32 -0.316 0.36 -0.632 0.692 -1.008C0.932 -1.276 1.116 -1.424 1.304 -1.576C1.344 -1.608 1.352 -1.604 1.36 -1.56ZM1.72 -0.412C1.712 -0.46 1.716 -0.472 1.764 -0.468C2.088 -0.44 2.356 -0.168 2.356 0.184C2.356 0.436 2.204 0.64 1.98 0.752C1.932 0.776 1.924 0.776 1.916 0.728Z';
/** Ganze Note (SMuFL U+E0A2); der Ursprung liegt links auf halber Höhe, die Breite ist 1,688. */
const WHOLE_NOTE =
  'M0.864 -0.5C0.332 -0.5 0 -0.28 0 -0.008C0 0.26 0.228 0.5 0.824 0.5C1.48 0.5 1.688 0.272 1.688 -0.008C1.688 -0.292 1.236 -0.5 0.864 -0.5ZM0.444 -0.252C0.488 -0.392 0.636 -0.412 0.76 -0.412C1.036 -0.412 1.256 -0.116 1.256 0.124C1.256 0.248 1.204 0.36 1.072 0.392C1.032 0.404 0.988 0.408 0.948 0.408C0.804 0.408 0.656 0.312 0.572 0.2C0.492 0.108 0.432 -0.028 0.432 -0.156C0.432 -0.188 0.436 -0.22 0.444 -0.252Z';
const G_LINE = 2;

const fixed = (value) => String(Number(value.toFixed(2)));
const place = ({ x, y, angle }, gap) =>
  `translate(${fixed(x)} ${fixed(y)}) rotate(${fixed(angle)}) scale(${gap})`;
const svg = (name, width, height, content, fit = 'xMidYMid meet') =>
  `<svg class="${name}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="${fit}" aria-hidden="true">${content}</svg>`;

/** Viertelnote um ihren Kopf; `position` zählt Schritte über der untersten Linie (e¹ = 0, c¹ = −2). */
function quarterNote(position) {
  const up = position < 4;
  const stem = roundedRect(up ? 0.467 : -0.637, up ? -3.2 : 0, 0.17, 3.2, 0.085);
  const ledger =
    position <= -2 ? `<path class="ledger" d="${roundedRect(-1.08, -0.06, 2.16, 0.12)}"/>` : '';
  return `${ledger}<path d="${stem}"/><ellipse rx="0.67" ry="0.48" transform="rotate(-20)"/>`;
}

/**
 * Notenband mit Violinschlüssel und den ersten Tönen der C-Dur-Tonleiter. Die erste Note leuchtet wie
 * „hier geht es weiter“ in der App; `id` hält den Schein mehrerer Bilder auf einer Seite auseinander.
 */
function scaleRibbon(id, { width, gap, wave, clef, notes }) {
  const heads = notes
    .map((x, index) => {
      const position = index - 2;
      const at = ribbonPoint(wave, x, staffOffset(position, gap));
      const glow = index === 0 ? `<circle class="glow" r="3.6" fill="url(#${id})"/>` : '';
      return `<g transform="${place(at, gap)}">${glow}<g class="note">${quarterNote(position)}</g></g>`;
    })
    .join('');
  return (
    `<defs><radialGradient id="${id}"><stop class="glow-core" offset="0.18"/><stop class="glow-rim" offset="1"/></radialGradient></defs>` +
    `<path class="staff" d="${staffPath(wave, -3 * gap, width + 3 * gap, gap)}"/>` +
    `<path class="clef" transform="${place(ribbonPoint(wave, clef, staffOffset(G_LINE, gap)), gap)}" d="${CLEF}"/>` +
    heads
  );
}

const steps = (first, spacing, count) =>
  Array.from({ length: count }, (_, i) => first + i * spacing);

/** Bühne auf breiten Fenstern: Das Band steigt von links unten hinter dem Handy nach rechts oben. */
export const heroRibbon = () =>
  svg(
    'hero-ribbon wide',
    1240,
    680,
    scaleRibbon('hero-glow', {
      width: 1240,
      gap: 17,
      wave: { axis: 'x', center: 420, amplitude: 165, length: 2500, phase: 1.14 },
      clef: 48,
      notes: steps(150, 86, 8),
    }),
    'xMinYMax slice',
  );

/** Dieselbe Tonleiter für schmale Fenster, als eigene Zeile zwischen Text und Handy */
export const heroRibbonNarrow = () =>
  svg(
    'hero-ribbon narrow',
    375,
    148,
    scaleRibbon('hero-glow-narrow', {
      width: 375,
      gap: 10,
      wave: { axis: 'x', center: 72, amplitude: 14, length: 470, phase: 0.9 },
      clef: 18,
      notes: steps(72, 37, 8),
    }),
  );

/** Leere Notenlinien mit einer einzigen Note: der Schluss der Seite */
export const singleNote = () =>
  svg(
    'single-note',
    1160,
    170,
    scaleRibbon('single-glow', {
      width: 1160,
      gap: 14,
      wave: { axis: 'x', center: 70, amplitude: 14, length: 1500, phase: 0.6 },
      clef: 500,
      notes: [600],
    }),
    'xMidYMid slice',
  );

const LANE = { width: 120, gap: 8, swing: 0.044 };
const NOTE = { height: 60, rx: 25, ry: 17.5, tilt: -20, depth: 4 };
/** Symbole der App: speaker, keyboard, steps, bulb und headphones aus packages/ui/src/native/icons.tsx (24er-Raster) */
const ICONS = {
  notes: '<path d="M4 10h3l5-4v12l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
  keys: '<path d="M4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-11A1.5 1.5 0 0 1 4.5 5zM9 13.5V19M15 13.5V19"/><path class="solid" d="M7.4 5h3.2v8.5H7.4zM13.4 5h3.2v8.5h-3.2z"/>',
  path: '<path d="M3 19.5h4.5V15H12v-4.5h4.5V6H21"/>',
  hint: '<path d="M8.8 16.2c0-1.6-.7-2.4-1.5-3.3a6.3 6.3 0 1 1 9.4 0c-.8.9-1.5 1.7-1.5 3.3zM9.6 20h4.8"/>',
  pieces:
    '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 15h3v6H5.5A1.5 1.5 0 0 1 4 19.5zM20 15h-3v6h1.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
};

/**
 * Eine Station des Lernpfads: ein halber Schwung des senkrechten Bands, in seinem Scheitel ein
 * Notenkopf. `height` ist die erwartete Höhe der Zeile; der Ausschlag wächst mit ihr, so treffen sich
 * alle Zeilen in derselben Steigung. Die Zeichnung dehnt sich auf die tatsächliche Höhe.
 */
export function pathLane(index, height, icon) {
  const side = index % 2 === 0 ? -1 : 1;
  const wave = {
    axis: 'y',
    center: LANE.width / 2,
    amplitude: side * height * LANE.swing,
    length: 2 * height,
    phase: 0,
  };
  const overlap = 2 * LANE.gap;
  const staff = staffPath(wave, -overlap, height + overlap, LANE.gap);
  const line = (name, content) => svg(name, LANE.width, height, content, 'none');
  const x = fixed(ribbonPoint(wave, height / 2).x);
  const head = (name, y) =>
    `<ellipse class="${name}" cx="${x}" cy="${y}" rx="${NOTE.rx}" ry="${NOTE.ry}" transform="rotate(${NOTE.tilt} ${x} ${y})"/>`;
  const middle = NOTE.height / 2;
  const note = svg(
    'head',
    LANE.width,
    NOTE.height,
    `${head('edge', middle + NOTE.depth)}${head('face', middle)}<g class="icon" transform="translate(${x} ${middle}) scale(0.92) translate(-12 -12)">${ICONS[icon]}</g>`,
  );
  const id = `lane-${index}`;
  return (
    `<div class="lane">` +
    line('ahead', `<path id="${id}" vector-effect="non-scaling-stroke" d="${staff}"/>`) +
    line('passed', `<use href="#${id}"/>`) +
    `${note}</div>`
  );
}

/** Schlussstrich: Der letzte Schwung läuft aus und der Weg endet wie ein Stück. */
export function pathEnd(count) {
  const height = 64;
  // Viertelwelle, die in der Steigung der letzten Station beginnt und senkrecht endet
  const amplitude = (count % 2 === 0 ? -1 : 1) * 2 * height * LANE.swing;
  const wave = { axis: 'y', center: LANE.width / 2, amplitude, length: 4 * height, phase: 0 };
  const left = LANE.width / 2 + amplitude - 2 * LANE.gap - 0.8;
  const width = 4 * LANE.gap + 1.6;
  return svg(
    'path-end',
    LANE.width,
    height,
    `<path class="lines" d="${staffPath(wave, -2 * LANE.gap, height - 1, LANE.gap)}"/><path class="bar" d="${roundedRect(left, height - 12, width, 2)}${roundedRect(left, height - 6, width, 6)}"/>`,
  );
}

const MEASURE = { width: 387, height: 124, gap: 13, bottom: 86 };
/** Töne des C-Dur-Dreiklangs als Lagen über der untersten Linie: c¹, e¹, g¹ */
const TRIAD = [-2, 0, 2];

/** Ein Takt mit einer ganzen Note. Untereinander gestellt beginnt jede Zeile wieder mit dem Schlüssel. */
export function measure(index) {
  const { width, height, gap, bottom } = MEASURE;
  const top = bottom - 4 * gap;
  const lines = [0, 1, 2, 3, 4].map((line) => `M0 ${top + line * gap}H${width}`).join('');
  const y = bottom - (TRIAD[index] * gap) / 2;
  const last = index === TRIAD.length - 1;
  const bars = last
    ? roundedRect(width - 12, top, 1.6, 4 * gap) + roundedRect(width - 6, top, 6, 4 * gap)
    : roundedRect(width - 1.6, top, 1.6, 4 * gap);
  const ledger =
    TRIAD[index] <= -2 ? `<path class="ledger" d="${roundedRect(-0.5, -0.06, 2.69, 0.12)}"/>` : '';
  return svg(
    'measure',
    width,
    height,
    `<path class="staff" d="${lines}"/><path class="bar" d="${bars}"/>` +
      `<path class="clef${index === 0 ? '' : ' repeated'}" transform="translate(16 ${bottom - gap}) scale(${gap})" d="${CLEF}"/>` +
      `<g class="note" transform="translate(196 ${y}) scale(${gap})">${ledger}<path fill-rule="evenodd" d="${WHOLE_NOTE}"/></g>`,
  );
}
