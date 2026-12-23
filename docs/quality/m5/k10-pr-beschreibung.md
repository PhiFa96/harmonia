# M5-K10 – Prüfung der K9-Aufgaben und vier Textkorrekturen

## Arbeitsschritt

Kein Issue. Die Prüfung der in PR #239 erweiterten Aufgaben stand aus. Codex war nicht verfügbar, Phillip hat Claude am 23.12.2026 damit beauftragt. Grundlage ist `main@ea6c0ba`, Katalog und Fähigkeitsplan gehen von 52 auf 53.

## Was ändert sich?

Nur Lerntexte, in DE, en-US und en-GB:

- Großes System: Die Karte verspricht keine Reihenfolge der Aufgaben mehr, weil die adaptive Auswahl sie ändern kann.
- Grundschläge: 3/4, 4/4, 9/8 und 12/8 sind ergänzt und erklärt; bisher standen dort nur 2/4 und 6/8.
- Notenlesen: Der Artikel behauptet nicht mehr, dass der Übungssatz nur nach Tonnamen fragt.
- Musik seit 1900: Das Beispiel nennt 1955 statt des entfallenen Werkjahrs 1950.

Aufgaben, Lösungen, Notenbeispiele und Klang sind unverändert. Sieben Prüfwerte sind geändert ([Diff](k10-pruefwertdiff.md)).

## Fachliche Prüfung

Rund 8.600 Aufgaben erzeugt, 5.987 unabhängig nachgerechnet, 0 Abweichungen ([Bericht](k10-erstdurchgang.md)). Geprüft hat Claude in einem anderen Thread als dem der Umsetzung. Keine Codex-Gegenprüfung, keine Fachperson.

## Freigabe

Offen. Die sieben Zeilen und zwölf abhängige Lektionen stehen auf `in_pruefung`, öffentlich sind auf diesem Branch 74 statt 86 Lektionen. Solange das so ist, scheitern vier Tests in `packages/content`: drei setzen die öffentliche Notenlese-Lektion voraus, einer den Status `freigegeben` des Artikels. Vor dem Merge braucht es Phillips Entscheidung über die vorläufige Freigabe.

## Grenzen

Klang nicht angehört; Safari, echte Geräte und Screenreader nicht geprüft. Epochen nur mit Suchzusammenfassungen abgeglichen.
