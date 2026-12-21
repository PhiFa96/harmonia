# M5 Erstdurchgang Stufe 4 nach N5

Durchgang `erst`, 2026-12-21, `claude-code`, Katalog 50. **Selbstprüfung** eigener Nacharbeit (N5). Übersicht und Grenzen: [README.md](README.md). Bogen: [stufe-4.json](stufe-4.json).

## Umfang

47 Zeilen: 19 Lektionen, 19 Übungssätze, 3 Artikel, 4 Karten und 2 Fähigkeiten. Die drei Fähigkeiten der Stufe 3, die die Mappe der Stufe 4 als Voraussetzung führt, stehen im Bogen der Stufe 3. `aural.l4.choir` bleibt nach ADR 0089 ohne Durchgang.

## Methode

- Mappe, Klang und Vorprüfung neu erzeugt (`--level 4`, alle 64 Seeds).
- **Nachrechnung:** 12.288 Aufgaben, 6.016 Antworten aus der Quelle nachgerechnet (davon 3.712 `CONTEXT_CHOICE` einschließlich `system-note`, `syncopation-stress`, `hemiola`, `chord-doubling`, `voice-range`, `modulation-confirm`, `guide-tone` und `two-five-one`), 1.152 Satzaufgaben gegen eigene Regeln geprüft, 0 Abweichungen, 0 technische Befunde. Zweite Mittel u. a. `tonal-akkord` 2.816, `septime-zur-terz` 59, `liegender-ton` 69, `leitereigen` 384.
- **Texte:** alle durch N5 geänderten Texte DE/en-US/en-GB gelesen, einschließlich der Erklärungen der neuen Quellen mit eingesetzten Werten.
- **Klang:** neue Meldungen nachgemessen:
  - 491 × `einsatz-zusaetzlich` in `chords.l4.extensions.lesson3`, `harmony.l4.applied.lesson3`, `jazzpop.l4.voicings.lesson1–3`, `notation.l4.multivoice.lesson3` und `satz.l4.voice-leading.lesson3`: 65 sind Doppelauslösungen höchstens 80 ms nach einem gemessenen Einsatz, bei den übrigen 426 steigt die Energie über 2 kHz um höchstens 2,4 dB, also kein Anschlag.
  - 182 × `einsatz-fehlt`: `aural.l4.preparation.lesson2` (139, Tonwiederholungen) und `rhythm.l4.complex.lesson2` (19) mit mindestens 4 dB Pegelanstieg und vorhandener Grundfrequenz; `notation.l4.multivoice.lesson3` (24): Grundfrequenz an der Sollzeit vorhanden und 0,1 s vorher nicht, bei drei Fällen nur 1,4–2,0 dB Pegelanstieg, weil die zweite Stimme weiterklingt. Alle Töne erklingen.

## Befunde des ersten Durchgangs

| Nr. | Stand |
| --- | --- |
| H4-1, H4-2 | behoben: „Akkolade“/„system“ über das Glossar; `system-note` in Lektion 3. |
| H4-3 | behoben: `syncopation-stress` (L2) und `hemiola` (L3); Ziel „Synkopen lesen“ ehrlich abgeschwächt. |
| H4-4 | behoben: `chord-doubling`; Ziel „Verdopplungen im Akkord bestimmen“. |
| H4-5 | behoben: `modulation-confirm`. |
| H4-6 | behoben: Rhythmen der Stufe 3, `distinctTasks`. |
| H4-7 | behoben: „Inneres Hören“. |
| H4-8, H4-10 | behoben: verdeckte Parallelen; Parallelen über Stammtöne. |
| H4-9 | behoben: `voice-range` gegen `satbOptions`. |
| H4-11, H4-12 | behoben: Satzrückmeldungen ohne „Entwurf“, en-GB „leading note“. |
| H4-13 | behoben: `guide-tone`, `chord-extension`, `two-five-one`. |
| H4-14, H4-15 | behoben: Teilton 1, Hinweis 1 gleichstufig. |

Neu und vor dem Eintrag behoben: E5-1 (en „the … triad“) und E5-2 (en „ii and V“). Siehe [README.md](README.md).

## Ergebnis

47 von 47 bestanden. Bemerkungen je Zeile im Bogen.
