# M5 Erstdurchgang Stufe 4 – Prüfpaket Notation, Rhythmus und Intervalle

- Durchgang `erst`, Prüfdatum 2026-12-18, Prüfkennung `claude-code`.
- **Selbstprüfung:** Claude hat diese Einheiten in der Nacharbeit N3/N4 selbst überarbeitet: N-S, N-D mit den Quellen `simultaneous-note` und `clef-reading` sowie N-B4 mit Akkolade, Synkope und Hemiole. Dieser Durchgang prüft also eigene Arbeit. Den unabhängigen Nachweis erbringt erst der Zweitdurchgang durch eine Person (ADR 0087).
- Grundlage `main@233eb65`, Katalog und Fähigkeitsplan 48. Prüfmappe und Klang mit 64 Seeds aus der Vorprüfung ([vorbereitung.md](../vorbereitung.md)).

Das Paket hat 32 Zeilen ohne Eintrag. **Eingetragen werden alle 32**, aus `notation.l4.multivoice` und `rhythm.l4.complex`, dazu `notation.level-4` und `rhythm.level-4`.

| Art | Zeilen | bestanden | nachbessern |
| --- | ---: | ---: | ---: |
| Bereichsstufen | 2 | 2 | 0 |
| Einheiten | 2 | 2 | 0 |
| Fähigkeiten | 6 | 6 | 0 |
| Lektionen | 6 | 1 | 5 |
| Übungssätze | 6 | 1 | 5 |
| Karten | 8 | 8 | 0 |
| Artikel | 2 | 2 | 0 |
| **Summe** | **32** | **22** | **10** |

## 1. Methode

- Alle Katalogtexte habe ich in DE, en-US und en-GB gelesen.
- Von den Aufgabentexten habe ich jede Vorlage aus den 64 Seeds gelesen.
- Nachgerechnet hat das V3-Orakel, ohne Abweichung:
  - `simultaneous-note` (128 Aufgaben): gleichzeitiger Einsatz aus den Dauern beider Stimmen; die Lösungen streuen über sieben Tonhöhen und die Zählzeiten 2, 3 und 4.
  - `clef-reading` (256 Aufgaben): Tonhöhe aus der gezeichneten Notenkopfposition im Alt- bzw. Tenorschlüssel.
  - `RHYTHM_TAP` (6 Spezifikationen) und `dotted-duration` (128 Aufgaben) über das Stufe-2-Orakel.
- Notenbeispiele: Alle 8 Quellen habe ich gegen ihre Beschriftung gelesen. Die Synkopenkarte bindet E über Zählzeit 3 und G über den Taktstrich; die Hemiolenkarte ergibt drei Halbe in zwei 3/4-Takten; das Triolenbeispiel füllt den Takt mit Triole und punktierter Halber.
- Literatur: N-L hat für B08 vermerkt, dass „Akkolade“ im Deutschen teils die Klammer, teils die geklammerte Systemgruppe meint, und dafür kein deutsches Lexikon gelesen. Die Karte nennt beides. Den Abgleich mit einem gedruckten Lehrwerk habe ich nicht nachgeholt; er bleibt für den Zweitdurchgang offen.
- Klang: Die Vorprüfung meldet 194 Befunde. Ich habe sie nachgemessen:
  - 102 × `einsatz-zusaetzlich` in `simultaneous-note`: Nach dem Zusammenklang auf Zählzeit 1 meldet der Detektor alle 30–40 ms einen Einsatz. Der Pegel über 2 kHz fällt dort gleichmäßig (Seed 28: 16,6 → 10,9 dB); die Schwankungen sind Schwebungen des Zweiklangs, keine neuen Anschläge.
  - 9 × `einsatz-fehlt` in `simultaneous-note`: An allen 9 Stellen steigt der Pegel über 2 kHz um mindestens 9,3 dB (Median 10,1 dB).
  - 4 × `einsatz-fehlt` in Kartenbeispielen: Der Grundton der erwarteten Note steigt um 4,5 dB (F4 im Triolenbeispiel) bzw. 8 dB (G4 im Synkopenbeispiel).
  - 4 × `einsatz-fehlt` beim Tippen in L1: Es fehlt jeweils ein Metronomklick (G5), der eine Sechzehntel nach einem Notenton G4 kommt. Der Klick ist zu hören: Bei 784 Hz bleibt der Pegel stehen (+1,7 dB), während die übrigen Teiltöne des ausklingenden G4 um 8–15 dB fallen. 784 Hz ist zugleich der zweite Teilton von G4; das verdeckt den Klick für den Detektor.
  - 75 × `nachklang` beim Tippen in L1: höchstens 3 ms über der Grenze, nicht hörbar.

## 2. Befunde (nachbessern)

| Nr. | Bereich | Stelle | Befund | Vorschlag |
| --- | --- | --- | --- | --- |
| H4-1 | fachlich, Sprache | `level-four-exercise.json`, `knowledgeHistory_multivoice_systems` | Die Begriffsoption heißt „Mehrere Systeme“ (en „Multiple systems“). N-B4 hat „System“ allein in Stufe 4 verboten, weil das Glossar die Fünflinie „Notensystem“ nennt; Karte und Glossar sagen „Akkolade“. Der Test `m5-n-b4-texts.test.ts` liest diese Datei nicht. Die Definition beschreibt zudem eine einzelne Gruppe, die Bezeichnung steht im Plural. | „Akkolade“ bzw. `$t(glossary:system)`; den Test auf `level-four-exercise.json` ausdehnen. |
| H4-2 | fachlich | `notation.l4.multivoice.lesson3` „Akkoladen verfolgen“ | Der Übungssatz hat 4 Begriffsfragen und 8 Aufgaben zum Alt- und Tenorschlüssel aus L2. Keine Aufgabe zeigt eine Akkolade. Ziel s3 „Akkoladen im Partiturverlauf verfolgen“ wird nur über die Definition geprüft. | Eine Kontextquelle mit zwei Notensystemen, z. B. „Welcher Ton erklingt im unteren Notensystem gleichzeitig mit …?“, oder das Ziel ehrlich abschwächen. |
| H4-3 | fachlich | `rhythm.l4.complex.lesson2`, `lesson3` | `RHYTHM_TAP` mit `level: triplets` erzeugt nur durchgehende Achteltriolen. L2 („Triolen und Synkopen ausführen“) tippt keine Synkope. L3 („Akzentgruppen vergleichen“) wiederholt dieselben Triolenaufgaben und hat keine Aufgabe zu Akzentgruppen oder Hemiole. | Tippaufgaben mit Haltebögen über Zählzeit 3 und den Taktstrich; für L3 eine Kontextquelle zur Gruppierung (2+2+2 gegen 3+3) oder das Ziel abschwächen. |

**Zuordnung zu den Zeilen:**
- H4-1: alle drei Übungssätze von `notation.l4.multivoice` und deren Lektionen.
- H4-2: `notation.l4.multivoice.lesson3`, `lesson3.exercises`.
- H4-3: `rhythm.l4.complex.lesson2`, `lesson3` und deren Übungssätze.

## 3. Hinweise (ohne Einfluss auf das Ergebnis)

| Nr. | Stelle | Hinweis |
| --- | --- | --- |
| h4-a | `RHYTHM_TAP`, en | „Each beat has the value quarter note“ klingt hölzern. Die Vorlage stammt aus den Stufen 1–2 und ist dort geprüft. |
| h4-b | `simultaneous-note`, Hinweis 1 | „In der Oberstimme zeigen die Notenhälse nach oben“ stimmt für das Notenbild. Bei Noten ohne Hals (ganze Noten) hilft der Hinweis nicht; die Quelle verwendet keine. |
