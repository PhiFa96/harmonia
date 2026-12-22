# M5: Erstdurchgang der K7-Zeilen

- **Durchgang:** `erst`
- **Prüfkennung:** `claude-code`
- **Datum:** 22.12.2026
- **Grundlage:** Katalog 51 ([PR-Beschreibung](k7-pr-beschreibung.md), [Prüfwertdiff](k7-pruefwertdiff.md))
- **Umfang:** alle 177 Zeilen mit geändertem Prüfwert, 149 der Stufen 1–2 und 28 der Stufen 3–4

**Selbstprüfung.** Die Befunde stammen aus einer Prüfung mit Codex, die Korrekturen hat Claude geschrieben und hier selbst geprüft. Codex prüft die korrigierten Texte anschließend gesondert gegen; das ist nicht Teil dieses Eintrags. Eine Prüfung durch eine Fachperson steht weiter aus.

| Art | Stufe 1 | Stufe 2 | Stufe 3 | Stufe 4 | bestanden |
| --- | ---: | ---: | ---: | ---: | ---: |
| Übungssätze | 24 | 27 | 3 | 11 | 65 |
| Lektionen | 24 | 27 | 3 | 11 | 65 |
| Karten | 14 | 17 | 0 | 0 | 31 |
| Wissensartikel | 7 | 9 | 0 | 0 | 16 |
| **Zusammen** | **69** | **80** | **6** | **22** | **177** |

## Methode und Ergebnis

- **Aufgaben unverändert.** 12.672 Aufgaben der 65 geänderten Übungssätze (64 Seeds, Erst- und Wiederholungsaufgabe) sind mit `main@30fe65f` verglichen. Aufgabendaten, Partitur, Lösung, Wertung aller Optionen und Klangplan sind gleich. Geändert sind nur Texte. Die früheren Nachrechnungen der Lösungen gelten deshalb weiter.
- **Texte der Aufgaben.** Die Unterschiede sind nach Muster gruppiert. Gelesen ist je Muster ein Beispiel in DE, en-US und en-GB, bei den Optionslisten der Akkord- und Taktaufgaben eine Auswahl. Nicht jede einzelne Aufgabe ist gelesen.
- **Nachgerechnet.** Alle 128 Erklärungen zu leitereigenen Dreiklängen stimmen in Tönen und Dreiklangsart mit `tonal` überein, ebenso die Folge der Dreiklangsarten in Hinweis 2. In 128 Aufgaben zur Paralleltonart passt die Richtung in Hinweis 2 zum Tongeschlecht. In allen 768 Akkord-Erkennungsaufgaben nennt die Lösung die Umkehrung oder die Grundstellung, sobald eine Option es tut.
- **Karten und Artikel.** Alle geänderten Texte sind alt gegen neu in drei Sprachen gelesen und mit Beispiel und Übung verglichen.
- **Notenbild und Klang.** Nur `rhythm.l2.subdivision.card-group` hat ein neues Beispiel. Im gezeichneten Bild stehen zwei Balkengruppen zu je drei Achteln, im Zeitverlauf sechs gleich lange Einsätze. Eine neue Klangaufnahme gibt es nicht.

Beim Nachlesen gefunden und vor dem Eintrag behoben:

- „Die Aufgaben fragen nach dem Tonnamen, noch nicht die genaue Oktave“ → „noch nicht nach der genauen Oktave“;
- die englische Erklärung zu Intervallqualitäten nannte „an octave“, obwohl nach der Qualität gefragt ist → „a perfect octave“.

## Grenzen

- Selbstprüfung eigener Korrekturen.
- Vergleich und Nachrechnung waren einmalige Werkzeuge außerhalb des Repositorys. Wiederholbar sind `packages/exercises/src/m5-k7.test.ts` und die Prüfwertdiff.
- Safari, echte Geräte und Screenreader sind nicht geprüft.
