# M5 Erstdurchgang Stufe 3 nach N5

Durchgang `erst`, 2026-12-21, `claude-code`, Katalog 50. **Selbstprüfung** eigener Nacharbeit (N5). Übersicht und Grenzen: [README.md](README.md). Bogen: [stufe-3.json](stufe-3.json).

## Umfang

103 Zeilen: 38 Karten, 10 Artikel, 32 Lektionen, 19 Übungssätze, 3 Fähigkeiten und 1 Einheit. Davon sind 90 Zeilen durch N5 geändert, 13 Lektionen sind inhaltlich unverändert und waren im ersten Durchgang nur wegen ihrer Einführungskarte `nachbessern`; sie stehen ohne inhaltliche Änderung auf Version 50 (siehe [README.md](README.md)).

## Methode

- Mappe, Klang und Vorprüfung neu erzeugt (`content:review-pack --level 3`, `content:sound-pack --level 3 --all-seeds`, `stage-audit.mjs --level 3`).
- **Nachrechnung:** 64 Seeds, 9.344 Aufgaben, 4.736 Antworten aus der Quelle nachgerechnet (davon 2.304 `CONTEXT_CHOICE` einschließlich `diatonic-seventh`, `instrument-family` und `two-five-one`), 0 Abweichungen, 0 technische Befunde.
- **Texte:** Jeder durch N5 geänderte Lerntext ist in DE, en-US und en-GB gegen seinen Vorgänger gelesen (`authored-content.json`, Stufen-JSONs, `de.ts`/`en-us.ts`). Jede neue Bildunterschrift ist gegen die Partitur ihres Beispiels geprüft: Töne, Reihenfolge, Takte, Stufen und Funktionen stimmen in allen 35 Fällen.
- **Klang:** neue Meldungen nachgemessen (Hochfrequenzanstieg über 2 kHz, Grundfrequenz und Pegel um die Sollzeit):
  - `chords.l3.sevenths.lesson3.exercises` 23 × und `jazzpop.l3.harmony.lesson2.exercises` 147 × `einsatz-zusaetzlich`: an keiner Stelle ein Anschlag (Anstieg höchstens 0,8 dB, echte Einsätze mindestens 8,3 dB). Detektorlücke bei Vierklängen.
  - `aural.l3.dictation.lesson2.exercises` 139 × `einsatz-fehlt`: Tonwiederholungen; an jeder Sollzeit steigt der Pegel um mindestens 4 dB und die Grundfrequenz ist vorhanden. Der Ton erklingt.
  - Übrige Meldungen wie im ersten Durchgang.

## Befunde des ersten Durchgangs

| Nr. | Stand |
| --- | --- |
| H3-1 | behoben: 35 Bildunterschriften beschreiben ihr Beispiel; Klang- und Akkordmodelle sagen, was sie nicht sind. |
| H3-2 | behoben: zehn Rhythmen, `distinctTasks`. |
| H3-3 | behoben: `diatonic-seventh` in Lektion 3. |
| H3-4 | behoben: Kadenznamen über das Glossar in Fähigkeiten, Lektionen und Karten. |
| H3-5, H3-6 | behoben: „gleich viele Takte“, en Plural. |
| H3-7 | behoben: „motif“ über das Glossar. |
| H3-8 | behoben: `instrument-family` in Lektion 3. |
| H3-9 | behoben: Begriffsoptionen passen zur Definition. |
| H3-10 | behoben: Karte nennt 7, maj7, m7, ø7. |
| H3-11 | behoben: `two-five-one` in Lektion 2. |

Neu und vor dem Eintrag behoben: E5-2 (en „ii–V–I“, Kartentitel). Siehe [README.md](README.md).

## Ergebnis

103 von 103 bestanden. Bemerkungen je Zeile im Bogen.
