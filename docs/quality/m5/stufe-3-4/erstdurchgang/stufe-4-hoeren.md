# M5 Erstdurchgang Stufe 4 – Prüfpaket Hören

- Durchgang `erst`, Prüfdatum 2026-12-18, Prüfkennung `claude-code`.
- **Selbstprüfung:** Claude hat diese Einheit in der Nacharbeit N3/N4 selbst überarbeitet (N-M/ADR 0089: Mikrofonaufgaben durch `melodic-memory` ersetzt; N-S: eine Fähigkeit je Lektion). Dieser Durchgang prüft also eigene Arbeit. Den unabhängigen Nachweis erbringt erst der Zweitdurchgang durch eine Person (ADR 0087).
- Grundlage `main@233eb65`, Katalog und Fähigkeitsplan 48. Prüfmappe und Klang mit 64 Seeds aus der Vorprüfung ([vorbereitung.md](../vorbereitung.md)).

Das Paket hat 30 Zeilen. 14 davon (`area.aural` und Fähigkeiten aus den Stufen 1–3) haben bereits einen gültigen Erstnachweis mit unverändertem Prüfwert. **Eingetragen werden die übrigen 16** aus `aural.l4.preparation` und `aural.level-4`. Die Chor-Einheit `aural.l4.choir` bleibt nach ADR 0089 ohne Prüfdurchgang.

| Art | Zeilen | bestanden | nachbessern |
| --- | ---: | ---: | ---: |
| Bereichsstufe | 1 | 1 | 0 |
| Einheit | 1 | 1 | 0 |
| Fähigkeiten | 3 | 3 | 0 |
| Lektionen | 3 | 1 | 2 |
| Übungssätze | 3 | 1 | 2 |
| Karten | 4 | 4 | 0 |
| Artikel | 1 | 1 | 0 |
| **Summe** | **16** | **12** | **4** |

## 1. Methode

- Alle Katalogtexte und Begriffsfragen habe ich in DE, en-US und en-GB gelesen, von den Aufgabentexten jede Vorlage aus den 64 Seeds.
- Das V3-Orakel hat 5 Spezifikationen × 128 = **640 Aufgaben** nachgerechnet, ohne Abweichung: Intervalle (Hören), Septakkorde (Hören), Melodie- und Rhythmusdiktat sowie `melodic-memory`.
- Notenbeispiele: C4–F4 ist eine reine Quarte, G–H–D–F ein Dominantseptakkord auf G. Im Diktatbeispiel stehen auf den Zählzeiten 1 und 3 tatsächlich C, C, A und E. Das Beispiel „Inneres Hören“ zeigt C–E–G–C in Vierteln.
- Klang:
  - 62 × `einsatz-fehlt` in 40 Aufnahmen, alle bei wiederholtem G4 im Rhythmusdiktat. An jeder Stelle steigt die Energie über 2 kHz um mindestens 10,5 dB, also ein neuer Anschlag. Das ist dieselbe Detektorlücke wie in Stufe 2.
  - 6 × `einsatz-zusaetzlich` liegen im Anschlag oder Ausklang eines einzelnen Septakkords.
  - 17 × `nachklang` in `melodic-memory`, höchstens 1,083 ms über der Grenze, nicht hörbar.
- Die 4 Begriffsfragen je Durchgang (128 Aufgaben) rechnet das Orakel nicht nach; ich habe sie gelesen.

## 2. Befunde (nachbessern)

| Nr. | Bereich | Stelle | Befund | Vorschlag |
| --- | --- | --- | --- | --- |
| H4-6 | fachlich | `aural.l4.preparation.lesson2` „Melodie und Rhythmus notieren“ | Der Übungssatz hat 5 Rhythmusdiktate der Stufe 2. Der Generator kennt dafür nur 6 Muster, und die Lektion hat kein `distinctTasks`. Damit wiederholt sich in rund 91 % der Durchgänge mindestens ein Rhythmus (1 − 6·5·4·3·2/6⁵). Gleicher Fall wie H3-2. | `distinctTasks: true` für die Lektion; bei 5 Aufgaben reichen die 6 Muster dann aus. |
| H4-7 | fachlich | `aural.l4.preparation.lesson3` „Melodien innerlich hören“ | Die Begriffsfrage zum Thema `examAural` bietet weiter „Vom Blatt singen“ / „Sight singing“ mit der Definition „Das stimmliche Umsetzen einer zuvor nicht geübten Notenzeile …“ (`level-four-exercise.json`, `knowledgeHistory_examAural_sight`). Seit ADR 0089 lehrt die Karte „Inneres Hören“, und die Einheit enthält kein Singen mehr. Die Frage prüft also einen Begriff, den keine Karte mehr einführt. | Begriff und Definition auf „Inneres Hören“ umstellen, passend zur Karte `sightTitle`/`sightBody`, in DE, en-US und en-GB. |

**Zuordnung zu den Zeilen:** H4-6 betrifft `lesson2` und den Übungssatz, H4-7 `lesson3` und den Übungssatz.

## 3. Hinweise (ohne Einfluss auf das Ergebnis)

| Nr. | Stelle | Hinweis |
| --- | --- | --- |
| h4-f | Karte `card-dictation` | Die Karte spricht von „längeren Diktaten“ mit Gerüst aus Schwerpunkttönen. Die Diktataufgaben der Lektion haben vier Viertel; das Gerüst lässt sich daran kaum üben. Längere Diktate wären eine Erweiterung des Generators, kein Fehler der Karte. |
