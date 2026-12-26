// Den Fokus vom Programm setzen (nur Web), ohne zu scrollen. Einen Rahmen bekommt er nur, wenn zuletzt die
// Tastatur benutzt wurde. Ohne diese Angabe entscheidet das jeder Browser selbst: Safari gibt angeklickten
// Tasten keinen Fokus und zeichnet den Rahmen deshalb auch nach einem Mausklick.

import type { ViewInstance } from 'react-native';
import { Platform } from 'react-native';

let keyboard = false;

const MODIFIERS = ['Alt', 'Control', 'Meta', 'Shift'];

/** Merkt sich, ob zuletzt eine Taste oder ein Zeiger benutzt wurde; einmal im Wurzel-Layout. */
export function watchInput(): (() => void) | undefined {
  if (Platform.OS !== 'web') return undefined;
  const key = (event: KeyboardEvent) => {
    if (!MODIFIERS.includes(event.key)) keyboard = true;
  };
  const pointer = () => {
    keyboard = false;
  };
  // Vor den Bausteinen, die den Fokus noch im selben Ereignis setzen
  document.addEventListener('keydown', key, true);
  document.addEventListener('pointerdown', pointer, true);
  return () => {
    document.removeEventListener('keydown', key, true);
    document.removeEventListener('pointerdown', pointer, true);
  };
}

export function focusOn(target: ViewInstance | HTMLElement | null | undefined): void {
  if (Platform.OS !== 'web') return;
  (target as HTMLElement | null | undefined)?.focus({
    preventScroll: true,
    focusVisible: keyboard,
  });
}
