import { glyphMetrics, type ScoreLayout } from './layout.ts';

export const BARLINE_SIGNS = {
  single: 'barlineSingle',
  final: 'barlineFinal',
  repeatStart: 'repeatLeft',
  repeatEnd: 'repeatRight',
} as const;
export type BarlineKind = keyof typeof BARLINE_SIGNS;
export type BarlineGlyph = (typeof BARLINE_SIGNS)[BarlineKind];

export function barlineKind(glyph: BarlineGlyph): BarlineKind {
  for (const kind of Object.keys(BARLINE_SIGNS) as BarlineKind[]) {
    if (BARLINE_SIGNS[kind] === glyph) return kind;
  }
  throw new RangeError('Unbekanntes Taktstrichzeichen');
}

export function barlineSymbolLayout(glyph: BarlineGlyph): ScoreLayout {
  const box = glyphMetrics(glyph);
  return {
    width: box.bBoxNE[0],
    top: 0,
    bottom: 4,
    items: [{ kind: 'glyph', glyph, role: 'barline', x: 0, y: 4 }],
  };
}
