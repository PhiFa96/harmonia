# M5-K9 – Größerer Aufgabenvorrat für elf Lektionen

## Arbeitsschritt

Kein Issue. Phillip meldete am 23.12.2026, dass nach dem Lernen oft die gleichen Aufgaben kommen. PR #238 hat die Ziehung verbessert. Elf Lektionen hatten danach immer noch zu wenige verschiedene Aufgaben; Phillip hat entschieden, sie zu erweitern. Grundlage ist `main@4852fbf`, Katalog und Fähigkeitsplan gehen von 51 auf 52.

## Was ändert sich?

- Epochen: je Epoche drei Werkjahre und drei Merkmale statt einer Vorlage.
- Hören: mehr Rhythmen, Notengerüste, Tonlagen und Längen.
- Großes System: Tonraum E3–A4 im zweiten Teil.
- Notenlesen: Fragen nach Linie oder Zwischenraum; neue Fragen nach dem Ton unter einer Vorzeichnung.
- Zählgruppen: Begriffe zu Puls und Tempo kommen dazu, vier statt acht Tippaufgaben.
- Neun Karten und fünf Artikel sind passend ergänzt, in DE, en-US und en-GB.

Aufgabenzahl und Lernziele der Lektionen bleiben gleich. Aufgaben, die im selben Durchgang schon vorkamen: 9,7 % → 3,6 % (86 Lektionen, je 60 Durchgänge). Einzelheiten in [ADR 0092](../../decisions/0092-groesserer-aufgabenvorrat.md).

**Freigabe:** 36 Prüfwerte sind geändert ([Prüfwertdiff](k9-pruefwertdiff.md)). Bis zu Phillips erneuter vorläufiger Freigabe (ADR 0090) sind 70 statt 86 Lektionen öffentlich. Vor dem Zusammenführen einholen. Bis dahin ist `pnpm check:knowledge` (Job „Deno-Kompatibilität“) absichtlich rot: Es verlangt, dass alle Artikel der Stufen 1–2 öffentlich sind, und fünf warten auf die Freigabe.

## Fachliche Prüfung

[Erstdurchgang](k9-erstdurchgang.md) als Selbstprüfung, 36/36 bestanden. 1.792 Antworten unabhängig nachgerechnet, 0 Abweichungen. Keine Codex-Gegenprüfung, keine Fachperson.

## Grenzen

- Safari, echte Geräte und Screenreader sind nicht geprüft; angesehen wurde der Web-Export in Chromium.
- Aktive Durchgänge der elf Lektionen müssen neu gestartet werden.
