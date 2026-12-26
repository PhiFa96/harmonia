// Violettes Startbild: bleibt stehen, bis Schriften und Gerätedaten geladen sind. Bild und Farbe stehen in
// app.config.ts; im Web übernimmt start-screen.web.ts dieselbe Aufgabe.

import type { ColorScheme } from '@harmonia/ui';
import { COLORS, DURATION } from '@harmonia/ui';
import * as SplashScreen from 'expo-splash-screen';
import { setBackgroundColorAsync } from 'expo-system-ui';

SplashScreen.setOptions({ fade: true, duration: DURATION.fade });
void SplashScreen.preventAutoHideAsync();

/** Zeigt die App. Der Fenstergrund folgt dem Farbschema, sonst blitzt er beim Drehen oder mit der Tastatur auf. */
export function revealApp(scheme: ColorScheme): void {
  void setBackgroundColorAsync(COLORS[scheme].background);
  SplashScreen.hide();
}
