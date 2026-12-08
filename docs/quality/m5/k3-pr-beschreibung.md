# M5 K3 – A–C4 einschließlich Wiederholungszeichen

## Umfang und Integration

Aufbauend auf `codex/m5-k3-stufe-1-nacharbeit` ergänzt `codex/m5-k3-wiederholungszeichen` den einfachen Wiederholungsabschnitt in Kurzschrift, Layout, Zeitleiste, Wissen, App und Prüfmappen. Diese Beschreibung umfasst beide Branches.

Basis ist `main@4eff36d`. Katalog und Fähigkeitsplan wechseln von 35 auf 36. Alle 195 Lektionen, ihre Längen und ihre Fähigkeitszuordnungen bleiben erhalten. Claude Code übernimmt PR, CI, Review, Erstdurchgänge und Merge. Der Zweitdurchgang folgt nach dem neuen Erstdurchgang der geänderten Zeilen.

74 bestehende Prüfwerte geändert, 1 neu. Alle Datensatz-IDs, SHA-256-Werte, Änderungsgründe und 66 geänderten Planschlüssel stehen im [Prüfwertdiff](k3-pruefwertdiff.md).

## Zuordnung der Regressionen

Die Tests in `tools/content-review/k3.test.mjs` verwenden den validierten Katalog und die aufgelösten Sprachfassungen DE, en-US und en-GB. Die englischen K1-Artikel für die Singfrage werden aus allen gültigen Kombinationen von Qualität und Intervallnummer bis 16 geprüft.

| Punkt | Datensatz oder Quelle | Geprüfte Eigenschaft |
| --- | --- | --- |
| A1 | `rhythm.l1.simple-meter.card-rests` | Position der Achtelpause und britischer Notenwert |
| A2 | `intervals.l1.first-qualities.card-major` | gleicher Notenabstand, Unterscheidung durch Halbtonabstand |
| A3 | `intervals.l1.size.card-down` | Vertauschen der beiden Töne |
| A4 | `intervals.l1.size.card-step` | F4–G4 in den zwei englischen Fassungen |
| A5 | `history.l1.sources.card-notation-source` | Notentext als Niederschrift |
| A6 | `history.l1.sources.card-recorded-source` | „meist“ im Titel, Kartenkörper nennt Schnitt und Bearbeitung |
| A7 | `history.l1.overview.card-forces` | Doppelbedeutung Streichquartett |
| A8 | `history.l1.sources.card-place` | Ort als Ereignisangabe. In `history.l1.sources.context.exercises` pro Form 128 Erst- und Wiederholungsaufgaben, je eine Lösung für Auswahl bzw. Zuordnung |
| A9 | `history.l1.sources.card-medium` | Sampler sowie `card-purpose`, `card-sequence` und Großschreibung in Erklärung und Hinweis 3. Einzelschlüssel unten |
| A10 | `rhythm.l1.pulse.card-strategy` | Wertung auf der Strategiekarte. Außerdem `rhythm.l1.simple-meter.card-complete`, `rhythm.l1.values.card-short`, `aural.l1.pulse-rhythm.card-steady`, `aural.l1.pulse-rhythm.card-values`, `aural.l1.pitch-intervals.card-lower` und `aural.l1.pulse-rhythm.card-pulse-rhythm`. Lerntexte und mitverwendende Artikel siehe Prüfwertdiff |
| A11 | `aural.l1.pitch-intervals.intervals.exercises` | Singfrage mit „eine“, „a“ oder „an“ aus dem K1-Artikelmechanismus |
| B | `exerciseHints` | 64 Seeds je unterschiedlicher Spezifikation aller fünf Stufen, Erstfrage und Fehlerwiederholung in drei Sprachen. Optionsnamen, Halbtonzahlen, Eingrenzung und Lösung geprüft |
| C1 | `notation.l1.staff.positions.exercises` | 6 Namens- und 4 Positionsfragen. 128 Layouts gegen Notenkopf-y, benachbarte Linien und Zwischenräume, alle 9 Zielpositionen. Am oberen und unteren Rand gibt es je einen zulässigen Nachbarn. Zwei weitere unterschiedliche Positionen ergänzen dort die Auswahl |
| C2 | `notation.l1.keyboard.steps.exercises` | 4 Wissens- und 6 Schrittfragen. 128 MIDI-Differenzen im Fenster 60–72 mit E→F und E→Fis; Ganztöne auf dem benachbarten Stammton. `staff-keyboard.tonal.test.ts` prüft mit 400 Seeds gegen `tonal`, dass Ganztöne große Sekunden sind und E–F, H–C, C–H, F–Es, C–B, E–Fis vorkommen |
| C3 | `notation.l1.keyboard.accidentals.exercises` | Je 2 bisherige Namens- und Auflösungsfragen. 128 Layouts mit ♮ am zweiten Ton, U+E261, korrekte MIDI-Lösung, beide Vorzeichen und alterierter Distraktor. Zusätzliche Gegenrechnung in `staff-keyboard.tonal.test.ts` |
| C4 | `rhythm.l1.values.fill.exercises` | 4 Symbolfragen und 8 Taktlücken ergeben 12 neue Aufgaben. Der bestehende Mischplan ergänzt 3 Wiederholungsfragen. Vier Taktstriche, abweichende Wiederholung und eigenes Ratingprofil in `packages/content/src/repeat.test.ts`. Die neue Karte und der Artikel verwenden dasselbe klingende Beispiel. |

## Hinweis 2 und alte Seeds

Auf der Basis ergab die K1-Eingrenzung in Stufe 1 insgesamt 4.992 Hinweise. Davon nannten 768 Hörintervallhinweise und 384 visuelle Terzhinweise beide verfügbaren Antworten. Jetzt erhalten alle 1.152 einen Strategiehinweis, **0** nennen beide Optionen. Zu den Taktstrichen gab es zusätzlich 384 Zweierauswahlen aus einer eigenen Wissensvorlage. Die vier C4-Begriffe erlauben wieder eine Eingrenzung.

Für bestehende Aufgaben mit mindestens drei Optionen gilt die K1-Eingrenzung dort, wo sie auf der Basis verwendet wurde. Bereits vorhandene Strategien etwa zum Notenlesen oder zur Taktlücke bleiben erhalten. Bei den bezeichneten Eingrenzungen stehen immer zwei Kandidaten zur Wahl, darunter die Lösung.

In Stufe 2–5 enthielt kein Satz die K1-Zweiervorauswahl bei zwei Optionen. `aural.l2.triads.foundation.exercises` erhält trotzdem eine angepasste binäre Hörstrategie, weil die alte Vorlage die Terzqualität bereits nannte. Weitere stufenübergreifende Auswirkungen stammen aus A9. Sie betreffen `history.l2.period-contexts.foundation.exercises`, `history.l2.period-contexts.practice.exercises`, `history.l2.period-contexts.apply.exercises`, `world.l5.context.lesson2.exercises` und `world.l5.context.lesson3.exercises`. A11 wird im aktuellen Katalog nur in der oben genannten Stufe-1-Lektion verwendet.

Der Vergleich mit der Basis umfasste 242 unterschiedliche alte Spezifikationen × 64 Seeds = 15.488 Paare. Generiertes Erstobjekt, Lösung, nächster Zufallswert, Fehlerwiederholung und deren Lösung ergaben pro Spezifikation denselben SHA-256-Wert.

## A9 – Wortlaut und Glossarbezüge

| Schlüssel | Sprache | Vorher | Nachher |
| --- | --- | --- | --- |
| `content.historySourcesStart.card2Body` | DE | eigens erstellte Klavier-Lehrmodelle und keine historischen Darbietungen | eigene Klavier-Lehrmodelle. Du hörst sie mit Klavierproben eines Samplers, nicht als historische Darbietungen |
| `content.historySourcesStart.card2Body` | en-US / en-GB | original piano teaching models rather than historical performances | original piano teaching models played with sampled piano sounds, not historical performances |
| `content.historyOverviewStart.card6Body` | DE | ist deshalb weder | ist weder |
| `content.historyOverviewStart.card6Body` | en-US / en-GB | are therefore neither | are neither |
| `content.historyOverviewStart.card1Body` | en-US / en-GB | The piano model is not a historical style sample and cannot be dated from it. | The piano model was written for this lesson. Its sound cannot date it to a historical period. |
| `exercise.knowledgeHistory_context_author` | en-US / en-GB | `author` | `author_cap` |
| `exercise.knowledgeHistory_context_occasion` | en-US / en-GB | `occasion_one` | `occasion_one_cap` |
| `exercise.knowledgeHistory_context_place` | en-US / en-GB | `place_one` | `place_one_cap` |
| `exercise.knowledgeHistory_context_time` | en-US / en-GB | `time_one` | `time_one_cap` |
| `exercise.knowledgeHistory_evidence_inference` | en-US / en-GB | `inference_one` | `inference_one_cap` |
| `exercise.knowledgeHistory_evidence_metadata` | en-US / en-GB | `sourceInformation_one` | `sourceInformation_one_cap` |
| `exercise.knowledgeHistory_evidence_observation` | en-US / en-GB | `observation_one` | `observation_one_cap` |
| `exercise.knowledgeHistory_evidence_uncertainty` | en-US / en-GB | `uncertainty` | `uncertainty_cap` |
| `exercise.knowledgeHistory_genreContext_forces` | en-US / en-GB | `performingForces_one` | `performingForces_one_cap` |
| `exercise.knowledgeHistory_genreContext_function` | en-US / en-GB | `function_one` | `function_one_cap` |
| `exercise.knowledgeHistory_genreContext_genre` | en-US / en-GB | `genre_one` | `genre_one_cap` |
| `exercise.knowledgeHistory_genreContext_occasion` | en-US / en-GB | `occasion_one` | `occasion_one_cap` |
| `exercise.knowledgeHistory_periods_baroque` | en-US / en-GB | `baroque` | `baroque_cap` |
| `exercise.knowledgeHistory_periods_classical` | en-US / en-GB | `classicalPeriod` | `classicalPeriod_cap` |
| `exercise.knowledgeHistory_periods_medieval` | en-US / en-GB | `medieval` | `medieval_cap` |
| `exercise.knowledgeHistory_periods_renaissance` | en-US / en-GB | `renaissance` | `renaissance_cap` |
| `exercise.knowledgeHistory_periods_romantic` | en-US / en-GB | `romanticPeriod` | `romanticPeriod_cap` |
| `exercise.knowledgeHistory_periods_since1900` | en-US / en-GB | `musicSince1900` | `musicSince1900_cap` |
| `exercise.knowledgeHistory_soundSources_electronic` | en-US / en-GB | `electronicSound` | `electronicSound_cap` |
| `exercise.knowledgeHistory_soundSources_instrument` | en-US / en-GB | `instrument_one` | `instrument_one_cap` |
| `exercise.knowledgeHistory_soundSources_recording` | en-US / en-GB | `recording_one` | `recording_one_cap` |
| `exercise.knowledgeHistory_soundSources_voice` | en-US / en-GB | `voice_one` | `voice_one_cap` |
| `exercise.knowledgeHistory_sourceTypes_programme` | en-US / en-GB | `programmeSource_one` | `programmeSource_one_cap` |
| `exercise.knowledgeHistory_sourceTypes_recording` | en-US / en-GB | `recording_one` | `recording_one_cap` |
| `exercise.knowledgeHistory_sourceTypes_report` | en-US / en-GB | `report_one` | `report_one_cap` |
| `exercise.knowledgeHistory_sourceTypes_score` | en-US / en-GB | `scoreSource_one` | `scoreSource_one_cap` |

## Fachliche Entscheidungen im Review (Claude, 08.12.2026)

- **H–C (C2).** Die Schrittfrage verwendet den festen Ausschnitt C4–C5 (MIDI 60–72) statt C4–H4. Nur so kommen beide Halbtöne zwischen weißen Tasten, E–F und H–C, als Aufgabe vor; die Karte allein reicht dafür nicht. Die Namensfragen (`presentation: name`) behalten C4–H4. Generator, Spezifikation, `keyboardRange` und Tests sind angepasst.
- **Schreibweise der Ganztöne (C2, Befund im Review).** `fromMidi` schrieb das Ziel immer mit Kreuz. Ein Ganzton abwärts von F hieß dadurch Dis, ein Ganzton abwärts von C5 hieß Ais. Beides wären verminderte Terzen, keine großen Sekunden, und so stand es in Erklärung und Lösungsbild. Die Wertung über `key:<MIDI>` war richtig. Ganztöne stehen jetzt auf dem benachbarten Stammton (`keyboardStepTarget`: F → Es, C5 → B4, E → Fis). Halbtöne behalten die Kreuzschreibung. Jede dieser Schreibweisen ist eine kleine Sekunde oder ein chromatischer Halbton.
- **Hinweis 2 ab drei Optionen (B).** Die Auslegung ist übernommen: Gezielte Strategien aus K1 und früher bleiben erhalten. Die Zweiereingrenzung gilt nur dort, wo sie auf der Basis verwendet wurde.
- **„repeat sign“ (en-GB).** Bleibt vorläufig. Geprüft wird es im Erstdurchgang der geänderten Zeilen.
- **Sprachkorrektur.** `content.auralRhythmStart.card8Body` DE: „Jedes Bild zeigt einen vollständigen 4/4-Takt; seine Ereignisse …“ statt „ihre“. Regression in `k3.test.mjs`.

Diese Korrekturen ändern die Prüfwerte von vier Zeilen, die schon im Diff stehen: `notation.l1.keyboard.steps`, `notation.l1.keyboard.steps.exercises`, `aural.l1.pulse-rhythm.card-values` und `aural.l1.pulse-rhythm.article`. Ihr Nachher-Wert ist im [Prüfwertdiff](k3-pruefwertdiff.md) aktualisiert. Nachgerechnet wurde mit `createProtocol(…).subject(…)` gegen einen sauber installierten Checkout von `4eff36d`. Ergebnis: 74 geänderte und 1 neue Zeile, alle aufgeführt, alle Vorher-Werte identisch. Die Planschlüssel ändern sich durch die Korrekturen nicht.

## Wiederholungszeichen

`|:` und `:|` markieren einen Abschnitt. Ein alleinstehendes Endzeichen wiederholt ab Stückanfang. Das Schema begrenzt die Schreibweise auf ein System, eine Stimme und einen einfachen Abschnitt. Die 64 Zeitleistentests prüfen Vorlauf, doppelte Abschnittsdauer, Nachlauf, sämtliche Einsätze und Pausen. Die Glyphen heißen `repeatLeft` (U+E040) und `repeatRight` (U+E041). Der Satz verwendet die Metriken von Bravura 1.392. [SMuFL-Zeichentabelle](https://github.com/w3c/smufl/blob/gh-pages/metadata/glyphnames.json)

Das Kartenbeispiel dauert bei ♩ = 90 musikalisch 8,0 Sekunden. Die gerenderte Monoaufnahme bei 48 kHz dauert einschließlich Vor- und Nachlauf 8,4 Sekunden. Die Messung erfasste sechs Einsätze und zwei notierte Pausen. Die fünf aus den Einsatzabständen gemessenen Tempi liegen zwischen 89,82 und 90,09 BPM.

## Prüfmappen und Klangmessung

Die vollständigen Prüfmappen liegen unter `artifacts/quality/m5-pruefmappe/stufe-1/` und `stufe-2/`. Beide verwenden die acht Standardseeds für Beispiele. Die unabhängigen Regressionen verwenden alle 64 Seeds. Die Prüfbögen enthalten jeweils die aktuellen Datensatzprüfwerte und leere Urteilsfelder. Die Aufnahmen und Analysen sind im jeweiligen `klang/klang-index.json` verzeichnet.

| Stufe | Zeilen | Beispiele | Aufnahmen | Messung ok | Messbefund | Nicht prüfbar |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 259 | 640 | 1.453 | 1.313 | 138 | 2 |
| 2 | 377 | 472 | 1.238 | 993 | 105 | 140 |

Auf geänderte Quellen in Stufe 1 entfallen 376 technisch unauffällige Aufnahmen, 60 mit Messbefund und eine ohne einzeln messbare Tonhöhe. Der Detektor meldet bei 32 gehaltenen Tasteneingaben eine stille Passage. Bei den übrigen 28 Aufnahmen meldet er 25-mal einen fehlenden Einsatz, zweimal Nachklang und einmal beides. Die 16 Aufnahmen geänderter Stufe-2-Quellen liegen innerhalb der Messgrenzen. Die Hörliste und die einzelnen Analyse-JSONs sind Grundlage für die fachliche Sichtung. Menschliches Hören und Gerätetests stehen aus.

Die vollständigen Klangpakete beider Stufen wurden mit `pnpm content:sound-pack` neu gerendert. Auf der Wiederholungskarte und im entsprechenden Artikelabschnitt erkennt der Detektor sechs Einsätze.

## Technische Abnahme

Auf dem kumulativen Stand bestanden 4.067 Pakettests. Davon entfallen 1.529 auf Inhalte, 748 auf Übungen und 257 auf Notation. `pnpm test:tools` bestand separat mit 398 und 39 Fällen in den beiden Blöcken.

Der abschließende Lauf von `NODE_OPTIONS=--max-old-space-size=4096 pnpm test` am Implementierungscommit `d37bb7f` endete mit Exitcode 0. Alle 109 App-Suiten mit 855 Fällen und beide Werkzeugtest-Blöcke bestanden im selben Lauf. Dazu gehören die 43 Stufe-2-Lektionsfälle und die vollständige Taktstrichlektion mit dem gezeichneten Symbol.

Bestanden sind `NODE_OPTIONS=--max-old-space-size=8192 pnpm lint`, `pnpm typecheck`, `pnpm check:i18n`, `pnpm check:content`, `pnpm check:curriculum`, `pnpm check:deno` und der Web-Export mit `pnpm qa:build`. Der Vorschau-Wissensindex umfasst 63 Artikel und 374 Abschnitte je Sprache. Das Freigabeprotokoll hat denselben Git-Blob wie auf der Basis (`cadf3ab56f84f20548c574925a3d97faa7efe5fb`).

`e2e/web/repeat.spec.mjs` öffnete die Einführung in Chromium über den Lektionsspieler. Alle drei Sprachfassungen bestanden die Browserprobe einschließlich axe und Überlaufprüfung bei 390 Pixeln Breite. Anfangs- und Endzeichen waren im horizontal scrollbaren Notenbild erreichbar. Nach dem Start erschien die Stopptaste. Die Screenshots liegen unter `artifacts/quality/k3-browser-final/`.
