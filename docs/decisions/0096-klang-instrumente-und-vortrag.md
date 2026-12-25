# ADR 0096: Klang, zweites Instrument und Vortrag

- **Status:** angenommen
- **Datum:** 24.12.2026
- **Ergänzt:** [ADR 0006](0006-audio-grundlage.md)

## Anlass

Phillip möchte, dass die App auch musikalisch überzeugt, und will sie verkaufen. Bisher klang alles auf einem Mono-Klavier ohne Raum. Jede Note war gleich laut, das Metronom spielte hohe Klaviertöne, und Antworten blieben still.

## Entscheidung

1. **Klavier in Stereo.** Dieselbe Aufnahmereihe (Salamander Grand Piano, CC BY 3.0) wird neu aufbereitet: Stereo, 5 statt 4 Sekunden, längeres Ausblenden. Leise Töne klingen über einen Tiefpass etwas dunkler.
2. **Kleiner Raum.** Eine berechnete Raumantwort (0,9 s, Anteil 0,16) liegt um die Töne. Das Metronom bleibt trocken. Fehlt die Faltung auf einem Gerät, bleibt der direkte Klang.
3. **Vortrag in Lerntexten.** `expressiveTimeline` in `@harmonia/notation` leitet die Anschlagstärke aus Taktschwerpunkt, Synkope, Melodieverlauf und Stimmlage ab. Einsatzzeiten und Dauern bleiben exakt.
4. **Aufgaben bleiben neutral.** Höraufgaben und Notenbilder in Aufgaben spielen alle Töne gleich stark. Eine Betonung könnte sonst die Antwort verraten.
5. **Streicher als zweites Instrument** für Hörübungen, wählbar im Profil. Sie laden erst nach der Auswahl. Klaviatur, Lerntexte, Rhythmen auf einem Ton, schnelle Folgen (unter 0,28 s) und Töne außerhalb C2–F6 bleiben beim Klavier. Die Entscheidung gilt immer für ein ganzes Beispiel (`needsKeys`).
6. **Metronom als Holzblock**, die Eins höher und lauter.
7. **Töne bei Antworten und am Ende einer bestandenen Lektion**, vollständig berechnet. Nach Hörfragen bleiben sie aus, damit sie den Höreindruck nicht überdecken. Abschaltbar; auf iOS zunächst aus, weil die App dort trotz Stummschalter klingt (F12).
8. **Kadenzfragen** beginnen jetzt auch in der App mit dem Tonika-Dreiklang. Der Code dafür war vorhanden, wurde aber umgangen.

## Lizenzen

| Klang | Quelle | Lizenz |
| --- | --- | --- |
| Klavier | Salamander Grand Piano V3, Alexander Holm (npm `@audio-samples/piano-mp3-velocity8` 1.0.5) | CC BY 3.0, Nennung im Profil |
| Streicher | VSCO 2 Community Edition, Versilian Studios (npm `@minicut/music-samples-1` und `-2` 1.0.0) | CC0 1.0 |
| Holzblock | VCSL, Versilian Studios (gleiche Pakete) | CC0 1.0 |
| Raum, Antworttöne | selbst berechnet | eigene Arbeit |

Alle Lizenzen erlauben den Verkauf der App. Die Lizenzdateien der Pakete sind gelesen; eine juristische Prüfung ist das nicht.

## Messung

Chromium, `OfflineAudioContext`, 48 kHz, Kammerton 440 Hz:

| Messwert | vorher | jetzt |
| --- | --- | --- |
| Kadenzaufgabe, Lautheit | −23,2 LUFS | −21,7 LUFS (Streicher −21,5) |
| Akkordaufgabe, Lautheit | −27,2 LUFS | −25,6 LUFS (Streicher −26,4) |
| höchste Spitze, acht Töne gleichzeitig | −6,7 dBFS | −5,2 dBFS (Streicher −2,3) |
| Pegel in der Mitte einer Viertelpause | still | rund −70 dBFS (Streicher −65), der Ton davor −22 bzw. −26 |
| Klangdateien in der App | 0,65 MB | 2,86 MB (Grenze 4 MiB) |

Das Klavier belegt entpackt nach Rechnung rund 53 statt 21 MB Arbeitsspeicher.

## Folgen

- Katalog, Prüfwerte und Freigaben bleiben unverändert (`check:content`). Die Klangmappen der Stufen beschreiben den früheren Klang und sind bei Bedarf neu aufzunehmen.
- Neue Einstellungen liegen nur auf dem Gerät und werden nicht mit dem Konto abgeglichen.
- **Offen:** Hörtest durch Phillip, Safari, echte iPhones und Android-Geräte (Klang, Arbeitsspeicher, Ladezeit).

## Verworfen

- Zufällige Schwankungen in Zeit oder Lautstärke: Rhythmus und Vergleichsaufgaben brauchen exakte Wiedergabe.
- Einzelne Töne eines Streicherbeispiels durch Klavier ersetzen: Das Instrument würde mitten im Beispiel wechseln.
