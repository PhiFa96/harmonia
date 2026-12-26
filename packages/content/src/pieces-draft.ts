// Musikstücke für Entwicklung und Vorschau (ADR 0097): die freigegebenen und dazu neue Entwürfe.
// Metro sperrt diese Datei in Produktions-Builds; zur Freigabe zieht ein Stück nach pieces-published.ts.

import type { Piece } from './pieces.ts';
import { pieces as published } from './pieces-published.ts';

export const pieces: readonly Piece[] = [...published];
