// Bereitet Streicher und Metronomklang für die App auf.
//
// Quelle: VSCO 2 Community Edition (Cello Section, Violin Section) und VCSL (Woodblock), Versilian
// Studios, CC0 1.0. Gebündelt in den npm-Paketen @minicut/music-samples-1 und -2 (1.0.0) samt LICENSE.
//
// Aufruf (danach formatieren und prüfen):
//   node tools/prepare-instruments.mjs <Ordner mit music-samples-1> <Ordner mit music-samples-2>
//   pnpm format && node tools/check-samples.mjs
//
// Streicher schwingen langsam ein. Damit der Ton auf dem Schlag da ist, beginnt jede Probe dort, wo die
// Aufnahme ein Viertel ihrer gehaltenen Lautstärke erreicht; der Sampler blendet kurz ein.
// Voraussetzung: ffmpeg mit libmp3lame.

import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { decode, equalTempered, yin } from './lib/pitch.mjs';

const root = new URL('..', import.meta.url).pathname;
const SOUNDS = join(root, 'apps/mobile/assets/sounds');
const [first, second] = process.argv.slice(2);
if (!first || !second) {
  console.error('Zwei Quellordner nötig (siehe Kommentar oben).');
  process.exit(1);
}

const RATE = 44100;
const LENGTH = 5;
const FADE = 0.8;
const QUALITY = 5;
const PEAK = 10 ** (-3 / 20);
const STEPS = {
  C: 0,
  'C#': 1,
  D: 2,
  'D#': 3,
  E: 4,
  F: 5,
  'F#': 6,
  G: 7,
  'G#': 8,
  A: 9,
  'A#': 10,
  B: 11,
};
const NAMES = ['C', 'Cs', 'D', 'Ds', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'As', 'B'];

function ffmpeg(...args) {
  const result = spawnSync('ffmpeg', ['-v', 'error', '-nostdin', '-y', ...args], {
    encoding: 'utf8',
  });
  if (result.status !== 0) throw new Error(`ffmpeg fehlgeschlagen: ${result.stderr}`);
}

const rms = (data, from, seconds) => {
  const start = Math.round(from * RATE);
  const end = Math.min(data.length, start + Math.round(seconds * RATE));
  let sum = 0;
  for (let i = start; i < end; i++) sum += data[i] ** 2;
  return Math.sqrt(sum / Math.max(1, end - start));
};

/** Mittlere Stimmung über mehrere Vibratoschwingungen (Median von 25 Fenstern). */
function vibratoCents(data, midi) {
  const expected = equalTempered(midi);
  const values = [];
  for (let at = 0.3; at < 2.8; at += 0.1) {
    const start = Math.round(at * RATE);
    const hz = yin(data.subarray(start, start + RATE / 4), RATE, expected / 1.5, expected * 1.5);
    values.push(1200 * Math.log2(hz / expected));
  }
  return values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
}

/** Die Bibliothek zählt Oktaven eine tiefer als die wissenschaftliche Schreibweise (C1 = C2). */
function sources(folder, pattern, from, to) {
  return readdirSync(folder)
    .flatMap((file) => {
      const match = pattern.exec(file);
      if (!match) return [];
      const midi = (Number(match[2]) + 2) * 12 + STEPS[match[1]];
      return midi >= from && midi <= to ? [{ midi, file: join(folder, file) }] : [];
    })
    .sort((a, b) => a.midi - b.midi);
}

const strings = join(second, 'VSCO-2-CE/Strings');
const notes = [
  // Celli bis F3, ab G3 Violinen (tiefste leere Saite g)
  ...sources(join(strings, 'Cello Section/susvib'), /_([A-G]#?)(\d)_v1_1\.wav$/u, 36, 53),
  ...sources(join(strings, 'Violin Section/susVib'), /_([A-G]#?)(\d)_v1\.wav$/u, 55, 86),
].map(({ midi, file }) => {
  const data = decode(file, RATE);
  const sustained = rms(data, 0.8, 2);
  let start = 0;
  while (rms(data, start, 0.02) < sustained * 0.25) start += 0.005;
  return { midi, file, start, level: rms(data, start + 0.2, 1.5) };
});

const outDir = join(SOUNDS, 'strings');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
// Gleicher Effektivwert je Ton; danach gemeinsam so laut, dass keine Spitze −3 dBFS übersteigt.
const mean = Math.exp(notes.reduce((sum, n) => sum + Math.log(n.level), 0) / notes.length);
const shaped = notes.map((note) => {
  const gain = mean / note.level;
  const data = decode(note.file, RATE).subarray(
    Math.round(note.start * RATE),
    Math.round((note.start + LENGTH) * RATE),
  );
  const peak = data.reduce((max, x) => Math.max(max, Math.abs(x)), 0) * gain;
  return { ...note, gain, peak, cents: Math.round(vibratoCents(data, note.midi) * 10) / 10 };
});
// Mono-Messung: Einzelkanäle können rund 3 dB darüber liegen.
const common = PEAK / Math.SQRT2 / Math.max(...shaped.map((n) => n.peak));
for (const note of shaped) {
  note.name = `${NAMES[note.midi % 12]}${String(Math.floor(note.midi / 12) - 1)}`;
  ffmpeg(
    '-ss',
    note.start.toFixed(3),
    '-t',
    String(LENGTH),
    '-i',
    note.file,
    '-af',
    `afade=t=out:st=${String(LENGTH - FADE)}:d=${String(FADE)},volume=${(note.gain * common).toFixed(4)}`,
    '-ar',
    String(RATE),
    '-ac',
    '2',
    '-c:a',
    'libmp3lame',
    '-q:a',
    String(QUALITY),
    '-map_metadata',
    '-1',
    join(outDir, `${note.name}.mp3`),
  );
}

const clickDir = join(SOUNDS, 'percussion');
mkdirSync(clickDir, { recursive: true });
ffmpeg(
  '-i',
  join(first, 'VCSL/Idiophones/Struck Idiophones/Woodblock/wood_click_f_rr1.wav'),
  '-af',
  'silenceremove=start_periods=1:start_threshold=-40dB,atrim=0:0.25,afade=t=out:st=0.15:d=0.1,loudnorm=I=-16:TP=-1.5',
  '-ar',
  String(RATE),
  '-ac',
  '1',
  '-c:a',
  'libmp3lame',
  '-q:a',
  '4',
  '-map_metadata',
  '-1',
  join(clickDir, 'woodblock.mp3'),
);

writeFileSync(
  join(root, 'apps/mobile/src/audio/string-samples.ts'),
  `// Generiert von tools/prepare-instruments.mjs – nicht von Hand ändern.
// Streicher: VSCO 2 Community Edition (Cello Section, Violin Section), Versilian Studios, CC0 1.0.
// Bearbeitet: Auswahl, Einschwingen gekürzt, auf ${String(LENGTH)} s gekürzt und ausgeblendet, gleicher Pegel, MP3.

${shaped.map((n) => `import ${n.name} from '../../assets/sounds/strings/${n.name}.mp3';`).join('\n')}

/** MIDI-Nummer, Asset und mittlere Stimmung über das Vibrato in Cent (a¹ = 440 Hz). */
export const STRING_SAMPLES: readonly {
  readonly midi: number;
  readonly asset: number;
  readonly cents: number;
}[] = [
${shaped.map((n) => `  { midi: ${String(n.midi)}, asset: ${n.name}, cents: ${String(n.cents)} },`).join('\n')}
];
`,
);
const size = readdirSync(outDir).reduce((sum, f) => sum + statSync(join(outDir, f)).size, 0);
console.log(`${String(shaped.length)} Streicherproben, ${(size / 1024 / 1024).toFixed(2)} MB`);
for (const n of shaped)
  console.log(
    n.name,
    'Beginn',
    n.start.toFixed(3),
    'Stimmung',
    n.cents,
    'Verstärkung',
    (n.gain * common).toFixed(2),
  );
