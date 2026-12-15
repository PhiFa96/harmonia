# M5 Stufen 1–2: Erstdurchgang der K6-Zeilen

- **Durchgang:** `erst`
- **Prüfkennung:** `claude-code`
- **Datum:** 15.12.2026
- **Grundlage:** Katalog 40, Merge von K6 ([PR-Beschreibung](k6-pr-beschreibung.md), [Prüfwertdiff](k6-pruefwertdiff.md)).
- **Umfang:** die 48 Zeilen der Stufen 1 und 2, deren Prüfwert K6 geändert hat. K6 hat insgesamt 56 Prüfwerte geändert. Die übrigen 8 sind Septakkord-Schreibsätze der Stufen 3 und 4 und ihre Lektionen. Sie liegen außerhalb der Prüfmappen von M5, hatten nie einen Eintrag und sind hier nicht bewertet.

**Selbstprüfung.** Die Korrekturen aus K6 hat Claude selbst geschrieben. Dieser Erstdurchgang prüft also eigene Arbeit unter derselben Kennung `claude-code`. Er ersetzt keinen unabhängigen Blick. Der Zweitdurchgang durch eine Person mit anderer Kennung bleibt Pflicht ([Anleitung](zweitdurchgang/README.md)).

| Art | Stufe 1 | Stufe 2 | bestanden | nachbessern |
| --- | ---: | ---: | ---: | ---: |
| Übungssätze | 8 | 7 | 15 | 0 |
| Lektionen | 8 | 7 | 15 | 0 |
| Karten | 1 | 10 | 11 | 0 |
| Wissensartikel | 1 | 6 | 7 | 0 |
| **Zusammen** | **18** | **30** | **48** | **0** |

Alle 48 Zeilen gehen wieder auf `in_pruefung`, nicht auf `freigegeben`. Damit haben alle 598 Zeilen der Kern-Hülle wieder einen gültigen Erstnachweis.

## 1. Methode

- **Texte, Übungssätze.** Für die 17 geänderten Übungssätze, 15 davon in den Stufen 1–2, sind alle Texte aus 64 Seeds erzeugt, jeweils für Erst- und Wiederholungsaufgabe: Frage, Beschreibung, Hinweise 1–3, Rückmeldung, Antwortoptionen und Quellentext, in DE, en-US und en-GB. Erzeugt wurde einmal mit dem Quelltext von `main@8f5f1e7` und einmal mit K6. Ich habe die geänderten Textmuster vollständig gelesen, nicht jede einzelne Aufgabe.
- **Texte, Karten und Artikel.** Die 16 geänderten Inhaltstexte habe ich in allen drei Sprachen im Vergleich alt/neu gelesen. Die Artikel ändern sich nur, weil sie diese Karten enthalten.
- **Lektionen.** Ihre Titel sind unverändert. Jede Lektion ändert sich nur über ihre Quellen. Zwei Lektionen haben neben dem Übungssatz auch geänderte Einführungskarten: `scales.l2.major.foundation` (`card-pattern`) und `scales.l2.keys.practice` (`card-fifths`, `card-backwards`).
- **Aufgaben unverändert.** Für dieselben 4.864 Aufgaben aller 17 Übungssätze sind die vollständigen Aufgabendaten mit Partitur, die erwartete Antwort und deren Wertung byte-gleich zum Stand `main@8f5f1e7`. In den Stufen 1–2 sind das 3.968 Aufgaben. Geändert sind also nur Texte. Die Antworten wurden in den früheren Erstdurchgängen unabhängig nachgerechnet; diese Nachrechnung gilt unverändert weiter.
- **Notenbilder und Klang.** Weil keine Partitur, kein Beispiel und keine Aufgabe geändert ist, habe ich die Notenbilder nicht erneut angesehen und den Klang nicht neu aufgenommen. Im Katalog ändern sich nur Versions- und Statuszeilen.

## 2. Prüfung der K6-Korrekturen

- **H1.** en-US: „Each score shows one complete four-four measure; its events must add up to the measure length.“ en-GB entsprechend mit „bar“. Der Satz sagt jetzt richtig, dass jede Partitur einen eigenen vollständigen Takt zeigt.
- **H3.** In `rhythm.l1.values.fill.exercises` stehen „start repeat sign“ und „end repeat sign“ klein, als Option, in Hinweis 2 („Narrow your choice to these two answers: bar line / end repeat sign.“) und am Anfang der Erklärung. Das entspricht „bar line“ und „final bar line“. Der kleingeschriebene Begriff am Anfang der Erklärung („end repeat sign: Play the section once more …“) ist das bestehende Format aller Wissensbegriffe.
- **N-1d.** Unabhängig vom Feld `pitch` habe ich für 1.664 Hinweisfälle aus dem Notenbild bestimmt, ob die gezeigte Note ein Vorzeichen trägt. Bei Schreibaufgaben habe ich das aus dem en-US-Fragetext gelesen. 165 Fälle haben ein Vorzeichen, 1.499 keines. Der Hinweis nennt das Versetzungszeichen jetzt in allen 1.664 Fällen genau dann, wenn eines zu sehen ist, in allen drei Sprachen. Am alten Stand stimmte das in 1.499 Fällen nicht. Der neue Wortlaut: „Beginne beim Notenschlüssel. Zähle die Linien und Zwischenräume bis zur Note.“ / „Start with the clef. Count the lines and spaces up to the note.“ Aufgaben mit Auflösungszeichen (`presentation: natural`) haben einen eigenen Hinweis und sind nicht betroffen.
- **H-1.** „In dieser Einheit lernst du einfache Intervalle bis zur Oktave.“ / „This unit covers …“ Das ist fachlich richtig, denn zusammengesetzte Intervalle kommen in einer späteren Einheit der Stufe 2.
- **H-2.** „Die Halbtöne liegen zwischen den Stufen 3–4 und 7–8.“
- **H-3.** en-US schreibt in der Vorzeichnungskarte „B-flat“, „E-flat“, „F-sharp“, „C-sharp“ und „B-natural“. Tonleiternamen wie „A natural minor“ bleiben getrennt. Ein Test prüft das jetzt für alle en-US-Inhaltstexte. Den Nachtrag „B-natural“ habe ich bei der Vorbereitung dieses Durchgangs gefunden; er ist noch in K6 enthalten.
- **H-6.** „Genanntes Merkmal: erweiterte Chromatik.“ / „Stated feature: expanded chromaticism.“
- **H-7.** Englische Schreibaufgaben in `chords.l2.qualities.practice` und `.apply` lauten „Write a C major triad …“, „Write an A minor triad …“. In allen 146 verschiedenen Fragetexten der Stufe 2 stimmt der Artikel mit dem gesprochenen Anfangslaut des Tonnamens überein: „an“ vor A, E und F. Weitere Texte dieser Sätze sind nicht geändert, DE ebenfalls nicht.
- **H-10.** en-US: „Step sizes in half steps: 2–2–1–2–2–2–1“, en-GB: „Step sizes in semitones: …“. Das gilt in Option, Quellentext und Erklärung. In der Karte stehen die Glossarbegriffe: „A major scale follows 2–2–1–2–2–2–1 half steps. Its half steps lie between degrees 3–4 and 7–8.“
- **H-11.** en-US „canceled F“, en-GB „cancelled F“.
- **H-13.** en-US „toward/downward“ in den fünf Karten und im Hinweis zum Quintnachbarn, en-GB „towards/downwards“. Hinweis 2 lautet jetzt „Moving down a fifth goes one step toward flats. This can first remove an existing sharp.“ Fachlich stimmt das: Von D-Dur eine Quinte abwärts nach G-Dur entfällt ein Kreuz.
- **Sprachregeln.** Ich habe alle 6.153 neuen Texte der Übungssätze mit den Regeln aus `tools/check-content-language.mjs` geprüft. Geprüft wurden britische Schreibweisen in en-US, „practise“ als Substantiv und „quaver pitch“ in en-GB sowie „Task“ im Deutschen. Zusätzlich habe ich nach „Engine“, „des Akkord“, „des Takt“, „Die Grundton“, Schreibaufgaben ohne Artikel und „Semitone steps“ gesucht. Ergebnis: 0 Treffer.

## 3. Hinweise ohne Fehlerstatus

Neue Hinweise gibt es nicht. Bewusst offen bleiben H2, H-4 und H-9. Dazu kommen die Zweifel in [offene-zweifel.json](offene-zweifel.json).

## 4. Zuordnung

| Zeilen | Ergebnis | K6 |
| --- | --- | --- |
| `aural.l1.pulse-rhythm.card-values`, Artikel | bestanden | H1 |
| `rhythm.l1.values.fill(.exercises)` | bestanden | H3 |
| `fundament.reading-and-listening.1` und `.exercises`, `notation.l1.staff.anchor/positions/reading`, `notation.l1.keyboard.accidentals`, `notation.l1.register.ledger/octaves`, `notation.l2.clefs-registers.bass`, `notation.l2.spelling.apply` (Lektionen und Übungssätze) | bestanden | N-1d |
| `intervals.l2.qualities-build.card-families`, Artikel | bestanden | H-1 |
| `scales.l2.major.card-pattern`, Artikel, `scales.l2.major.foundation(.exercises)` | bestanden | H-2, H-10 |
| `scales.l2.key-reading.card-flats`, `card-sharps`, Artikel | bestanden | H-3 |
| `history.l2.period-contexts.apply(.exercises)` | bestanden | H-6 |
| `chords.l2.qualities.practice(.exercises)`, `chords.l2.qualities.apply(.exercises)` | bestanden | H-7 |
| `notation.l2.spelling.card-natural`, Artikel | bestanden | H-11 |
| `intervals.l2.inversion.card-invert/descending/down-check`, Artikel; `scales.l2.keys.card-fifths/backwards`, Artikel, `scales.l2.keys.practice(.exercises)` | bestanden | H-13 |

Die Bemerkung je Zeile steht im Prüfbogen und damit in `release-log.json`.

## 5. Grenzen

- Selbstprüfung eigener Korrekturen (siehe oben).
- Textauszüge, Vergleich alt/neu und die Nachrechnung zu N-1d waren einmalige Werkzeuge außerhalb des Repositorys. Wiederholbar sind:
  - die Regressionstests `packages/content/src/m5-k6.test.ts` und `packages/i18n/src/m5-k6-texts.test.ts`;
  - die Prüfwertdiff;
  - dieser Bericht.
- Notenbilder und Klang habe ich nicht erneut geprüft, weil keine Partitur geändert ist (Abschnitt 1).
- Die 8 mitgeänderten Zeilen der Stufen 3 und 4 sind nicht bewertet.

## 6. Nächster Schritt

Zweitdurchgang aller 598 Zeilen durch eine Person, mit dem neu erzeugten Bogen. Vorher sollten keine weiteren Änderungen an den gemeinsamen Vorlagen erfolgen, sonst ändern sich die Prüfwerte erneut.
