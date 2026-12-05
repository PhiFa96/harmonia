import type { Score } from '@harmonia/notation';

/**
 * Entscheidet für Einführungskarten und Wissensartikel gleich, ob ein Katalogbeispiel als
 * begrenztes großes Lernbild (`GrandStaffView`, Violin/Bass mit einem Zielton) gezeichnet wird.
 * Mehrstimmige Takte und ausdrücklich getrennte Stimmen (`staffPresentation: 'parts'`, ADR 0074)
 * verwenden stattdessen den allgemeinen Notensatz.
 */
export function usesGrandStaffImage(score: Score, staffPresentation: 'parts' | undefined): boolean {
  if (staffPresentation === 'parts' || score.staves.length !== 2) return false;
  return !score.staves.some((staff) => staff.measures.some((measure) => measure.voices.length > 1));
}
