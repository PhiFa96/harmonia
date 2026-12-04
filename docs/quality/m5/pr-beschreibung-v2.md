# M5-V2 – Klangbelege und anwendbare Prüfbereiche

Arbeitsbranch `codex/m5-v2-klangbelege` auf `main@b19e161` (M5-V1, #184). Claude übernimmt PR, CI, Review und fachliche Entscheidungen.

## Änderungen

- Schema 2 führt anwendbare Bereiche pro Prüfbogenzeile. Die Bereichsmenge ist an den Prüfwert gebunden und wird aus Beispielen und dem Verhalten der 64 festen Seeds abgeleitet. Technische Fixtures decken alle acht Datensatzarten ab.
- Die Wiedergabe nutzt dieselben Funktionen und Klavierproben wie die App. Die Audio-Attrappe vergleicht Stimmen, Zeiten, Pegel und Stopps vor und nach der Auslagerung. Chromium rendert offline reproduzierbares PCM. Skriptfreie Prüfseiten verlinken Aufnahme und Analyse relativ.
- Katalogversion 33 führt weiterhin 1.171 Entwürfe. Der öffentliche Katalog enthält null Lektionen. Das Protokoll ist leer.

## Messlauf am echten Katalog

| Stufe | WAV-Dateien | Gesamtdauer | Klangpaket inkl. JSON | Laufzeit | ok | befund | nicht prüfbar |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 1.419 | 4.792,128 s | 465.434.317 Byte | 184,1 s | 1279 | 138 | 2 |
| 2 | 1.238 | 4.330,768 s | 420.657.569 Byte | 199,8 s | 994 | 104 | 140 |

Beide Stufen passten unter die Schwelle für WAV. Die 360 Einzelbefunde verteilen sich auf 216 nicht erkannte Einsätze, 60 Nachklangbefunde und 84 Stillebefunde. 13 Nachklangbefunde betreffen die A/B-Trennpause. Eine fehlende Erkennung besagt, dass die Analyse den Einsatz zur Nachprüfung markiert hat. Die vollständige Liste enthält Datensatz, Seed, Art und Messwert je Befund. Die Dateinamen der Analysen beziehen sich auf das Verzeichnis `klang/` der jeweiligen Stufe. [Einzelbefunde](klangbefunde-v2.tsv)

Die Übersichten unter `artifacts/quality/m5-pruefmappe/stufe-1/index.html` und `stufe-2/index.html` verlinken jede auffällige Messung, die vollständigen JSON-Daten und die Hörliste für M6. Klangfarbe, Mehrstimmigkeit und subjektive Hörbarkeit bleiben in der Hörliste. Geräte, Latenz, Lautsprecher, Kopfhörer und Bluetooth sind Gegenstand der späteren M6-Abnahme.

## CI und Bedienung

Die Chromium-Fixture rendert genau eine Einheit zweimal. Aufgrund der lokalen Laufzeit von wenigen Sekunden ist sie im bestehenden Job „Web-Build der App“ nach der Chromium-Installation eingebunden. Größe und Laufzeit der beiden Stufen begrenzen die vollständigen Aufnahmen auf lokale Arbeitsläufe. [Ablauf](../../plan/m5-freigabeverfahren.md) · [ADR 0087](../../decisions/0087-freigabe-nur-mit-gebundenem-pruefnachweis.md)

## Lokale Prüfungen

- `pnpm typecheck`, `pnpm check:content`, `pnpm check:i18n` und `pnpm check:deno` sind bestanden. Die Bundle-Prüfung bestand am frischen Produktions-Export mit 50 JavaScript-Dateien.
- Lint bestand mit `NODE_OPTIONS=--max-old-space-size=4096`, dem Wert aus der Repo-CI. Die Cloud beendete die Läufe mit dem gewünschten 8-GB-Heap am Speicherlimit.
- Die Chromium-Fixture erzeugte bytegleiche WAV-Dateien und Analyse-JSON. Im Lauf mit den CI-Einstellungen brauchte der Fixture-Test 2,9 Sekunden.
- `pnpm test` bestand alle 3.995 Pakettests. Im parallelen App-Lauf bestanden 106 von 108 Suiten. Die Cloud beendete die Worker für `level-two-complete.test.tsx` und `play-example.test.ts` am Speicherlimit. Der isolierte Wiederholungslauf mit `--runInBand` und 6 GB Node-Heap bestand alle 51 Fälle dieser beiden Suiten. Die 831 App-Tests sind damit über beide Läufe abgedeckt.
- `pnpm test:tools` bestand separat alle 402 Werkzeugtests.
