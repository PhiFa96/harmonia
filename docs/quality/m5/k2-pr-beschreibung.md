# M5-K2 – Inhaltskorrekturen der Stufe 2

Vorbereitung auf `a5d4a0e` (Head von #198). Der Zielbranch `codex/m5-k2-stufe-2-korrekturen` braucht `main` nach dem Merge von #198 als Basis. Katalog und Fähigkeitsplan stehen auf Version 35. Der [Prüfwertdiff](k2-pruefwertdiff.md) nennt alle 52 geänderten Datensätze mit alten und neuen Werten sowie 14 weitere Lektionen mit geändertem festen Mischplan.

| Befund | Datensatz oder Vorlage | Regression |
| --- | --- | --- |
| N1 | `clefs-registers.card-anchor` und Artikel | Aufgelöster deutscher Genitiv |
| N2 | `clefs-registers.card-find` und Artikel | `practice` in US und `practise` in GB |
| N3 | `spelling.card-edges` und Artikel | `color` in US |
| N4 | `clefs-registers.card-middle`, `card-science` und Artikel | Lage und beide Übersetzungsrichtungen in drei Sprachen |
| N5 | `clefs-registers.grand.exercises` und `spelling.apply.exercises` | Britische NOTE_PLACE-Frage, Hinweise, Screenreader-Text |
| N6 | `clefs-registers.names.exercises` | Lösungsschlüssel an der C4-Grenze, Ton, Antwort-ID und Klangquelle |
| N7 | `clefs-registers`-Karten und -Artikel sowie `grand.exercises` | SMuFL-U+E000 im gemeinsamen Layout und SVG-Snapshot |
| R1 | `dotted-tied`, `subdivision` und Lektions-/Satztitel | Alle betroffenen aufgelösten britischen Texte |
| R2 | Synkopen- und Triolenhinweis | Englische Artikel, US-Notenwerte und zulässige Ausnahmen. Die globale Sprachprüfung fand dieselben Schreibfehler in drei Karten der Stufe 2 und einer Karte der Stufe 4 samt zugehörigen Artikeln. |
| R3 | `dotted-tied`-Sätze, Vergleichskarte und Artikel | 64 Seeds je Thema mit exakten Sechzehntelwerten, Vergleichsquelle und Tonlängen |
| R4 | Daueraufgaben einschließlich Triolen | Ganzzahliger Lösungstext, stabiler Antwortschlüssel und Wertung |
| R5 | `dotted-tied.apply.exercises` | Alle neun Muster, sechs Tonhöhen, unabhängige Nachrechnung und örtliche Erklärungen |
| R7 | `subdivision.practice.exercises` | Vier Antworten, zwei Hinweisoptionen, separates Ratingprofil und gleichbleibende fachliche Lösung über 64 Seeds |
| R9 | `dotted-tied.card-crossbar`, `card-syncopation` und Artikel | Versetzungszeichen in drei Sprachen, korrigierte deutsche Bildunterschrift |

## Alte Seeds und Wiederaufnahme

`validateLearningEvent` prüft die Lektionsversion vor der Generierung. Ratings-Rückrechnung verwendet diese Prüfung und behandelt `changed` als nicht mehr verfügbar. FSRS wertet Lektionsnachweise ebenfalls über diesen Nachweispfad aus. Feste Mischpläne führen die Version der Wiederholungsquelle im Schlüssel. Adaptive Pläne lösen versionierte Quellenreferenzen auf. Freies Wiederholen und Schwächenüben prüfen die Katalogversion. Die Einstufung bindet die Bank an einen Schlüssel und der Tutor prüft Lektionsversion, Planschlüssel oder Einstufungsbankschlüssel vor der Aufgabenrekonstruktion.

Die geänderten Stufe-2-Spezifikationen wählen explizit `rhythmNotation: 'visible-beats'`, `beatDistractors: 'simple-compound'` oder `feedbackClef: 'register'`. Ohne diese Parameter gelten die bisherigen Generatorpfade mit ihrer Zufallsfolge. Der Stufe-1-Satz für Taktartfragen bekommt keine neuen Optionen. Das R7-Profil bindet die neue Antwortmenge zusätzlich zur Version des Übungssatzes.

## Erneute Prüfung

Die 37 Zeilen mit Nachbesserung aus den Erstdurchgängen [Notation](stufe-2/erstdurchgang/notation.md) und [Rhythmus](stufe-2/erstdurchgang/rhythmus.md) sowie alle Zeilen mit geändertem Prüfwert brauchen Claudes neuen Erstdurchgang. Drei zuvor geprüfte Lektionen erhalten wegen neuer Einführungskarten und Prüfwerte wieder den Status `entwurf`. Das Freigabeprotokoll ist bytegleich zur Basis.

## Lokal erzeugte Prüfunterlagen

`pnpm content:review-pack --level 2` erzeugte 377 Prüfbogenzeilen. Die vier `content:sound-pack --level 2 --unit …`-Aufrufe erstellten WAV-Aufnahmen aus dem App-Sampler in Chromium.

| Einheit | Aufnahmen | Automatisch ok | Messbefund |
| --- | ---: | ---: | ---: |
| `notation.l2.clefs-registers` | 158 | 130 | 28 |
| `notation.l2.spelling` | 66 | 66 | 0 |
| `rhythm.l2.dotted-tied` | 82 | 75 | 7 |
| `rhythm.l2.subdivision` | 146 | 116 | 30 |

1.792 Seed-Fälle aus 14 Sätzen wurden mit entfernten neuen Generatorparametern bytegenau gegen die Basis verglichen. Darin enthalten sind Erst- und Wiederholungsaufgaben sowie die Rhythmussätze der Stufe 1. Die fachliche Hörprüfung steht aus.

## Lokale Prüfungen

`pnpm lint`, `pnpm typecheck`, `pnpm check:i18n`, `pnpm check:content`, `pnpm check:curriculum`, `pnpm check:deno` und `pnpm test:tools` liefen erfolgreich. Die Werkzeugtests bestanden 380 und 39 Fälle in den beiden Blöcken. Im Paketlauf bestanden unter anderem alle 747 Übungs- und 1.527 Inhaltstests. Der App-Test für die britische Noteneingabe erwartete im Sammellauf noch „empty staff“. Die auf „empty stave“ korrigierte Erwartung bestand im gezielten Wiederholungslauf. Die fünf App-Fälle für Bassschlüssel und Oktavnamen liefen separat erfolgreich.

Im App-Sammellauf waren 73 von 109 Suiten bearbeitet, als die Worker unter hoher Speicherlast längere Zeit keinen weiteren Fortschritt meldeten. Die verbleibenden 36 Suiten bestanden in vier getrennten Gruppen. Der Einführungstest, der im Sammellauf und beim ersten Nachlauf sein Zeitlimit erreicht hatte, bestand anschließend einzeln. Damit sind alle 109 Suiten über den Sammellauf und die gezielten Nachläufe abgedeckt.
