# M5 Stufe 2: Erstdurchgang der K4-Zeilen

- **Durchgang:** `erst`
- **Prüfkennung:** `claude-code`
- **Datum:** 11.12.2026
- **Grundlage:** `main@1183f8f`, Katalog 38 (Merge von K4, [PR-Beschreibung](../../k4-pr-beschreibung.md), [Prüfwertdiff](../../k4-pruefwertdiff.md)).
- **Umfang:** die 49 Zeilen der Stufe 2, deren Prüfwert K4 geändert hat. K4 hat insgesamt 57 Prüfwerte geändert. Die übrigen 8 sind Zeilen der Stufen 3 und 4 (`history.l3.methods.lesson2/3`, `history.l4.survey.lesson2/3` und ihre Übungssätze). Sie liefen über die gemeinsame Vorlage `source-comparison` mit, liegen außerhalb der Prüfmappen von M5 und hatten nie einen Eintrag. Sie sind hier nicht bewertet.

**Selbstprüfung.** Die Korrekturen aus K4 hat Claude selbst geschrieben, weil Codex keine Kapazität hatte. Dieser Erstdurchgang prüft also eigene Arbeit unter derselben Kennung `claude-code`. Er ersetzt keinen unabhängigen Blick. Der Zweitdurchgang nach ADR 0087 braucht ohnehin eine andere Kennung.

| Art | Zeilen | bestanden | nachbessern |
| --- | ---: | ---: | ---: |
| Wissensartikel | 8 | 8 | 0 |
| Einführungskarten | 11 | 11 | 0 |
| Übungssätze | 12 | 8 | 4 |
| Lektionen | 18 | 13 | 5 |
| **Zusammen** | **49** | **40** | **9** |

Die 40 bestandenen Zeilen gehen auf `in_pruefung`, nicht auf `freigegeben`. Die 9 Zeilen mit `nachbessern` bleiben `entwurf`.

## 1. Methode

- **Texte.** Alle Textschlüssel der 49 Datensätze habe ich in DE, en-US und en-GB gelesen. Zusätzlich habe ich die verschiedenen Aufgabenmuster der 12 Übungssätze aus 64 Seeds ausgezogen, jeweils Erst- und Wiederholungsaufgabe: Frage, Kontext, Optionen, Lösung, drei Hinweise und Erklärung in drei Sprachen. Für jeden K4-Befund (C-1 bis G-3, H-5, H-8) habe ich geprüft, dass der alte Wortlaut fehlt und der neue an allen Fundstellen steht.
- **Sprachregeln.** Ein Skript hat alle 1.792 Aufgaben und die Datensatztexte mit den exportierten Regeln aus `tools/check-content-language.mjs` gezählt: britische Schreibweisen in en-US, „practise“ als Substantiv und „quaver pitch“ in en-GB, „task“ in DE. Zusätzlich gesucht habe ich „Engine“, „des Akkord“, „des Takt“ und „Die Grundton“. Ergebnis: 0 Treffer.
- **C-1/C-2.** Über alle Seeds hat keine Duraufgabe die Mollklausel. Jede Mollaufgabe hat sie. Aufgaben mit reiner Grundstellung sprechen nicht von Lage oder Umkehrung.
- **Nachrechnung.** Siehe Abschnitt 2.
- **Vergleich mit dem Stand vor K4.** Ein Worktree auf `main@91c8115` hat dieselben 1.792 Aufgaben erzeugt. Partitur, Klangzeitleiste, Lösung und Optionen sind bei allen identisch. K4 hat also nur Texte geändert, keine Notation und keinen Klang. Deshalb habe ich die Notenbilder nicht erneut angesehen. Sie sind im Erstdurchgang vom selben Tag geprüft ([Bericht](uebrige-pakete.md)).
- **Klang.** Siehe Abschnitt 5.

## 2. Ergebnis der Nachrechnung

12 Übungssätze, 1.792 Aufgaben (64 Seeds, Erst- und Wiederholungsaufgabe). **Antwortabweichungen: 0.**

Das Orakel ist ein eigenes Skript mit eigenen Tabellen für Tonleitern, Dreiklänge und Quintenzirkel sowie Zuordnungstabellen für die Geschichtsaufgaben. Es liest den Auftrag aus dem en-US-Fragetext und die Tonhöhen aus dem Notenbild, nicht aus den gespeicherten Antwortfeldern.

Zur Kontrolle habe ich 24 falsche Antworten eingeschleust, zwei je Übungssatz. Das Orakel hat alle 24 gemeldet.

Weitere Prüfungen ohne Meldung:
- Die Optionen sind eindeutig.
- Die Wiederholung unterscheidet sich von der Erstaufgabe.
- Bei CONTEXT_CHOICE hat die Wiederholung eine neue Antwort.
- Keine Wiederholung ist unverfügbar.
- Im Quellenvergleich (G-1/G-2) liegt das zweite Jahr 0, 1 oder 2 Jahre nach dem ersten. Gezählt sind 128 Aufgaben über alle drei Relationen. Bei der Relation „gleiches Ereignis“ steht für gleiche Jahre der eigene Satz („Two reports both date the same performance to …“).

## 3. Befunde

Alle drei Befunde stammen nicht aus K4. Der Erstdurchgang am Vormittag hat sie übersehen, obwohl die Muster schon damals vorhanden waren. Das betrifft auch Zeilen, die seitdem auf `in_pruefung` stehen (siehe unten).

| Nr. | Art | Fundstelle | Befund | Betroffen |
| --- | --- | --- | --- | --- |
| E-1 | Sprache DE | `exercise.chordExplanation` mit Akkordname aus der Engine | Bei verminderten und übermäßigen Dreiklängen beginnen Erklärung und Hinweis 3 mit Kleinschreibung: „Richtig! übermäßiger Dreiklang auf Es: …“, „verminderter Dreiklang auf C: …“. Bei Dur und Moll steht der Name groß. | `aural.l2.triads.practice.exercises` 73/128, `chords.l2.inversions.apply.exercises` 14/128 |
| E-2 | fachlich DE | Hinweis 1 in `scales.l2.keys.practice.exercises` | „Eine Quinte aufwärts verschiebt die Vorzeichnung um ein Kreuz in die Kreuzrichtung.“ Von F-, B- oder Es-Dur aus kommt aufwärts kein Kreuz hinzu, sondern ein b fällt weg. Der englische Hinweis ist richtig („shifts the signature one step towards sharps“), ebenso der deutsche Hinweis 2 für die Gegenrichtung. | 29 von 128 Aufgaben (aufwärts von einer b-Tonart) |
| E-3 | didaktisch | `exercise.chordHint2` in Mehrfachauswahl | Hinweis 2 nennt bei CHORD_IDENTIFY mit vier Optionen genau Terz und Quinte („Von dort brauchst du kleine Terz und reine Quinte“) sowie den Basston. Damit verrät er die Akkordart beziehungsweise die Lage. Nach der Regel aus K1/K3 darf Hinweis 2 bei mehr als zwei Optionen nur zwei Optionen einschließlich der Lösung nennen oder eine Strategie geben. | `aural.l2.triads.practice.exercises` 128/128, `aural.l2.triads.apply.exercises` 128/128 |

**Zeilen auf `in_pruefung` mit demselben Fehler.** Diese Zeilen haben ihren Eintrag vom Vormittag. Sie konnten heute keinen zweiten Erstdurchgangseintrag bekommen, denn das Protokoll weist einen gleichen Eintrag für Prüfwert, Kennung und Datum zurück. Ihr Prüfwert ist durch K4 nicht geändert. Ich nenne sie hier ausdrücklich:

- `chords.l2.qualities.apply.exercises`: E-1, 128/128;
- `chords.l2.inversions.practice.exercises`: E-1 73/128, E-3 128/128;
- die Lektion `chords.l2.inversions.practice`, die diesen Übungssatz enthält.

Die Korrektur in K5 ändert die Vorlagen `chordExplanation` und `chordHint2`. Damit ändern sich auch die Prüfwerte dieser Zeilen, sie fallen auf `entwurf` zurück und brauchen einen neuen Erstdurchgang. Bis dahin dürfen sie keinen Zweitdurchgang bekommen. Die Lektion `chords.l2.qualities.apply` steht im Prüfbogen als `nachbessern`, weil sie den Übungssatz mit E-1 enthält.

**Rechenweg der Zählung.** Ein Skript hat alle Übungssätze der Stufe 2 nach den drei Mustern durchsucht. Andere Sätze sind nicht betroffen.

## 4. Hinweise ohne Fehlerstatus

- **H-12:** Die Erklärung der Hörfragen zu Dreiklängen enthält „Beim Schreiben zählen die vollständigen Töne …“ / „Written answers require …“, obwohl die Aufgabe nichts schreiben lässt. Das betrifft alle drei Sätze `aural.l2.triads.*`. Der Satz ist nicht falsch, aber unpassend.
- **H-13:** en-US verwendet „towards“ und „downwards“ (`scales.l2.keys.article`, `.card-fifths`, Hinweise in `scales.l2.keys.practice`). Im amerikanischen Englisch ist „toward“ üblicher; beide Formen sind korrekt.
- **H-14:** Derselbe verratende Hinweis 2 wie bei E-3 steht in `exercise.chordSeventhHint2` für Septakkorde der Stufen 3 und 4. Das liegt außerhalb dieses Durchgangs. Es sollte bei der K5-Korrektur mit behoben werden.
- Weiterhin offen aus dem Erstdurchgang: H-1, H-2, H-3, H-6, H-7, H-10, H-11. H-2, H-3 und H-10 stehen in Zeilen, die jetzt erneut geprüft sind; sie bleiben Hinweise.

## 5. Klang

Die Klangmappe der Stufe 2 habe ich am Prüfwert von Katalog 38 neu aufgenommen. Die Gesamtzählung ist unverändert: 961 ok, 105 Befund, 140 nicht prüfbar.

Für die K4-Datensätze gibt es 255 Aufnahmen zu 29 Datensätzen, ohne abweichenden Prüfwert. Lektionen haben keine eigenen Aufnahmen. 192 sind ok, 55 nicht prüfbar und 8 mit Meldung:

- 1× Nachklang 4,1 ms über der Grenze in einer notierten Pause. Das ist dieselbe Klasse wie im ersten Durchgang und kein Befund.
- 7 Aufnahmen mit „einsatz-fehlt“, zusammen 8 Einsätze. Alle 8 habe ich mit `pitchy` nachgemessen: genaue MIDI-Höhe, Klarheit 0,998, Pegelanstieg 38 bis 115 %. Das sind Lücken des Detektors, kein Befund.

## 6. Zuordnung

| Befund | Zeilen mit `nachbessern` |
| --- | --- |
| E-1 | `aural.l2.triads.practice.exercises`, `chords.l2.inversions.apply.exercises`; Lektionen `aural.l2.triads.practice`, `chords.l2.inversions.apply`, `chords.l2.qualities.apply` |
| E-2 | `scales.l2.keys.practice.exercises`, Lektion `scales.l2.keys.practice` |
| E-3 | `aural.l2.triads.practice.exercises`, `aural.l2.triads.apply.exercises`, Lektionen `aural.l2.triads.practice`, `aural.l2.triads.apply` |

Bestanden sind alle 8 Artikel und 11 Karten, die Übungssätze `aural.l2.triads.foundation`, `chords.l2.qualities.foundation`, `scales.l2.major.practice`, `scales.l2.minor.foundation/.practice/.apply`, `history.l2.jazz-pop-sources.foundation/.apply` sowie die übrigen 13 Lektionen. Die Bemerkung je Zeile steht im Prüfbogen und damit in `release-log.json`.

## 7. Grenzen

- Selbstprüfung eigener Korrekturen (siehe oben).
- Orakel, Auszüge und Vergleich waren einmalige Werkzeuge außerhalb des Repositorys. Wiederholbar ist der Durchgang über die Prüfmappe (`pnpm content:review-pack --level 2`, `pnpm content:sound-pack --level 2`) und diesen Bericht.
- Notenbilder wurden nicht erneut angesehen, weil sich keine Partitur geändert hat (Abschnitt 1).
- Den Klang habe ich gemessen, nicht gehört.
- Die 8 mitgeänderten Zeilen der Stufen 3 und 4 sind nicht bewertet.

## 8. Nacharbeit

K5 sollte enthalten:
- E-1: Akkordnamen am Satzanfang großschreiben, über eine `_cap`-Form wie bei S-4;
- E-2: deutschen Hinweis 1 nach der englischen Fassung umformulieren;
- E-3: Hinweis 2 für Mehrfachauswahl bei CHORD_IDENTIFY als Strategiehinweis fassen oder auf zwei Optionen begrenzen, dabei H-14 mit beheben;
- nach Möglichkeit H-12.

Danach brauchen die geänderten Zeilen, einschließlich der oben genannten `in_pruefung`-Zeilen, einen neuen Erstdurchgang.

**Umgesetzt in K5 (11.12.2026):** E-1, E-2, E-3, H-12 und H-14 sind behoben; Katalog 39. Geändert sind 38 Prüfwerte, darunter die genannten `in_pruefung`-Zeilen und `aural.l2.triads.foundation(.exercises)`. Diese stehen jetzt auf `entwurf`. Einzelheiten: [PR-Beschreibung](../../k5-pr-beschreibung.md) · [Prüfwertdiff](../../k5-pruefwertdiff.md).
