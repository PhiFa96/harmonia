// Tastaturfokus im Web. Farbe und Breite des Rahmens stehen in tools/brand/page.mjs.

import { Platform } from 'react-native';

/** Rahmen innen: für Zeilen und Flächen, deren Rand die Karte abschneidet oder der Nachbar verdeckt */
export function focusInside() {
  return Platform.OS === 'web' ? { dataSet: { focus: 'inside' } } : {};
}

/** Scrollbarer Bereich als eigener Halt der Tastatur, sonst kommt sie nicht an den verdeckten Teil. */
export function scrollStop(active: boolean) {
  return Platform.OS === 'web' && active ? { tabIndex: 0 as const, ...focusInside() } : {};
}
