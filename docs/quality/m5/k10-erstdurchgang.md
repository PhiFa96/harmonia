# M5-K10 – Prüfung der erweiterten Aufgaben aus K9 und Erstdurchgang der Korrekturen

Stand 23.12.2026, geprüft auf `main@ea6c0ba` (Katalog 52). Codex war nicht verfügbar; Phillip hat Claude beauftragt, die Prüfung allein zu übernehmen.

## Wer geprüft hat

Claude (`claude-code`) in einem anderen Thread als dem, der die K9-Aufgaben geschrieben hat, mit eigenen Tabellen und ohne die K9-Prüfskripte. Es ist trotzdem dasselbe Modell. Das ist **keine** Gegenprüfung durch Codex und **keine** Prüfung durch eine Fachperson. Die vier Korrekturen unten hat Claude selbst geschrieben und selbst geprüft.

## Umfang und Ergebnis

Erzeugt wurden alle verschiedenen Aufgaben der elf Übungssätze über die Seeds 1–600, Erstaufgaben und Fehlerwiederholungen, rund 8.600 Aufgaben in DE, en-US und en-GB.

| Prüfung | Umfang | Ergebnis |
| --- | --- | --- |
| Lösung mit eigenen Tabellen nachgerechnet | 5.987 Aufgaben: Epochen 3.177, Rhythmuswahl 1.190, Rhythmusergänzung 1.077, Ton unter Vorzeichnung 249, Pulsgruppen 162, Unterteilung 108, großes System 24 | 0 Abweichungen |
| Genau eine richtige Antwort, keine doppelt beschrifteten Optionen | alle Auswahlaufgaben, drei Sprachen | ohne Befund |
| Platzhalter und nicht aufgelöste Verweise | alle erzeugten Texte | keine |
| Taktlängen und Balken | Unterteilung in 2/4, 3/4, 4/4, 6/8, 9/8 und 12/8 | richtig |
| Fragen, Hinweise und Erklärungen gelesen | Stichproben je Aufgabenart, dazu die Karten und Artikel der Einheiten | vier Befunde (P1–P4) |
| Epochenmerkmale | Websuche, nur Zusammenfassungen gelesen | nichts widersprochen, drei Punkte ohne Beleg |

Nicht unabhängig nachgerechnet sind Tonnamen und Linie/Zwischenraum, Begriffsfragen, Vorzeichnungen und Mitklopfen. Dort wurden nur Eindeutigkeit und Stichproben geprüft.

## Befunde

Keine Lösung war falsch. Vier Kartentexte passten nicht zu den Aufgaben:

- **P1** `clefsStart.findBody` (großes System): Der Text versprach „zuerst … dann“. Die adaptive Reihenfolge kann bei höherem Fähigkeitswert die zweite Gruppe vorziehen. Der Text nennt jetzt nur den Tonraum.
- **P2** `levelTwoRhythmDetail.tempoReferenceBody`: Die Karte nannte 2/4 und 6/8, die Aufgaben zeigen auch 3/4, 4/4, 9/8 und 12/8. 9/8 und 12/8 waren nirgends erklärt. Beides ist ergänzt.
- **P3** `notationStart.namesArticle`: „Dieser Übungssatz fragt nur den Tonnamen“ stimmte nicht mehr, weil auch nach Linie und Zwischenraum gefragt wird. Der Satz ist jetzt auf Tonnamenfragen begrenzt.
- **P4** `levelTwoPeriodContexts.since1900Body`: Das genannte Dossier von 1950 gibt es nicht mehr. Das Beispiel nennt jetzt 1955.

## Belege zu den Epochen

Gelesen wurden Suchzusammenfassungen, nicht die vollständigen Seiten: [Organum und Troubadours](https://courses.lumenlearning.com/suny-musicappreciationtheory/chapter/721/), [zyklische Messe](https://en.wikipedia.org/wiki/Cyclic_mass), [Haydn op. 20](https://en.wikipedia.org/wiki/String_Quartets,_Op._20_(Haydn)), [Abel und öffentliche Konzerte](https://en.wikipedia.org/wiki/Carl_Friedrich_Abel), [Sinfonische Dichtung](https://courses.lumenlearning.com/vccs-tcc-mus121-1/chapter/symphonic-poem/), [Varèse, Déserts 1954](https://brahms.ircam.fr/en/work/deserts), [Rezitativ und Arie bei Cavalli](https://interlude.hk/?p=143489).

Ohne Beleg aus der Suche blieben: Einstimmigkeit der Troubadourlieder, Zwölftontechnik in den 1950er- und 1960er-Jahren, Chromatik der 1840er- und 1850er-Jahre. Sie entsprechen dem Allgemeinwissen, sind aber hier nicht belegt.

## Erstdurchgang der Korrekturen

Sieben Datensätze haben einen neuen Prüfwert ([Diff](k10-pruefwertdiff.md)): drei Karten und vier Artikel. Übungssätze und Lektionen sind unverändert, ebenso alle Beispiele. Die neuen Texte sind in allen drei Sprachen gegen die erzeugten Aufgaben gelesen: Tonraum E3–A4, sechs Taktarten, Fragearten der Notenlesesätze, Werkjahr 1955 mit elektronischer Klangerzeugung. **7/7 bestanden**, als offen gekennzeichnete Selbstprüfung ([Bogen](k10-erstdurchgang.json)).

## Offene Hinweise, nicht geändert

- Bei der Rhythmusergänzung kommen eine Viertel und eine Achtel mit Pause vor, die sich nur in der Tonlänge unterscheiden. Die Karte zu Pausen erklärt das, Hinweis 2 hilft dabei nicht.
- Englische Begriffsfragen mischen Groß- und Kleinschreibung der Antworten.
- Die Notenbeschreibung sagt „1 Stammtonschritte“.

Klang wurde nicht angehört, Safari und echte Geräte sind nicht geprüft.
