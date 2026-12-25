// Web: Startbild aus public/index.html ausblenden und das Browserfenster an das Farbschema der App anpassen.

import type { ColorScheme } from '@harmonia/ui';
import { COLORS, DURATION } from '@harmonia/ui';

/** Zeigt die App; ein späterer Aufruf passt nur noch die Fensterfarben an. */
export function revealApp(scheme: ColorScheme): void {
  const { background, primary } = COLORS[scheme];
  const page = document.documentElement;
  // Bildlaufleisten und Formularfelder des Browsers folgen damit auch der Einstellung im Profil.
  page.style.colorScheme = scheme;
  page.style.setProperty('--focus', primary);
  document.body.style.backgroundColor = background;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background);
  const start = document.getElementById('start');
  if (!start || start.className === 'done') return;
  start.className = 'done';
  setTimeout(() => {
    start.remove();
  }, DURATION.fade);
}
