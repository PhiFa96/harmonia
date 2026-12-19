# M5 Erstdurchgang Stufe 3 – Prüfpaket Geschichte und Kontext

- Durchgang `erst`, Prüfdatum 2026-12-18, Prüfkennung `claude-code`.
- **Selbstprüfung:** Claude hat diese Einheit in der Nacharbeit N3/N4 selbst überarbeitet: N-S, N-D mit der Quelle `edition-evidence` und N-L. Dieser Durchgang prüft also eigene Arbeit. Den unabhängigen Nachweis erbringt erst der Zweitdurchgang durch eine Person (ADR 0087).
- Grundlage `main@233eb65`, Katalog und Fähigkeitsplan 48. Prüfmappe und Klang mit 64 Seeds aus der Vorprüfung ([vorbereitung.md](../vorbereitung.md)).

Das Paket hat 28 Zeilen. 12 davon sind Voraussetzungen aus den Stufen 1–2 (`area.history` und elf Fähigkeiten wie `history.compare-sources`). Sie haben einen gültigen Eintrag mit unverändertem Prüfwert. **Eingetragen werden die übrigen 16**, aus `history.l3.methods` und dazu `history.level-3`.

| Art | Zeilen | bestanden | nachbessern |
| --- | ---: | ---: | ---: |
| Bereichsstufe | 1 | 1 | 0 |
| Einheit | 1 | 1 | 0 |
| Fähigkeiten | 3 | 3 | 0 |
| Lektionen | 3 | 0 | 3 |
| Übungssätze | 3 | 0 | 3 |
| Karten | 4 | 0 | 4 |
| Artikel | 1 | 0 | 1 |
| **Summe** | **16** | **5** | **11** |

## 1. Methode

- Alle Katalogtexte habe ich in DE, en-US und en-GB gelesen.
- Von den Aufgabentexten habe ich jede Vorlage aus den 64 Seeds gelesen.
- Die beiden Quellen dieser Einheit sind Dokumentaufgaben. Das V3-Orakel rechnet sie nicht nach; sie gehören laut Vorprüfung zum Erstdurchgang. Ich habe jeden Fall gelesen und die Antwort aus dem Text abgeleitet:
  - `edition-evidence` (L1), 4 Fälle: eckige Klammern mit Erklärung im Vorwort → Zusatz des Herausgebers; ohne Klammern, mit Vermerk im kritischen Bericht → Lesart der Handschrift; ohne Klammern, ohne Bericht und ohne Einsicht in die Handschrift → offen; andere Tinte über radierter Stelle → spätere Änderung. Die Engine-Lösung stimmt in allen 4 Fällen.
  - Quellenvergleich (L2, L3), 4 Fälle: Ankündigung und tatsächliche Aufführung; Werkjahr und Aufnahmejahr; zwei abweichende Daten derselben Aufführung; übereinstimmende Daten ohne bekannte Unabhängigkeit. Die Engine-Lösung stimmt in allen 4 Fällen, auch bei den wechselnden Jahreszahlen.
- Die Begriffstabelle (4 Begriffe) habe ich gegen die Karten gelesen; die Zuordnung ist eindeutig.
- Klang: Die Vorprüfung meldet keinen Befund. Die vier Kartenbeispiele sind einstimmig und einzeln messbar.

## 2. Befunde (nachbessern)

| Nr. | Bereich | Stelle | Befund | Vorschlag |
| --- | --- | --- | --- | --- |
| H3-1 | fachlich (Barrierefreiheit), Sprache | `historyMethods.{manuscript,edition,recordingDate,oralHistory}Caption` | Variante des Platzhalters aus [Hören](stufe-3-hoeren.md): Alle vier Beschriftungen lauten „Eigenes Klangmodell; keine historische Quelle oder Aufnahme“. Sie sagen nicht, was zu sehen und zu hören ist. | Wie in Stufe 4 (`historySurvey.recordingCaption`): „Eigenes Klangmodell: vier Viertelnoten C–D–E–F; keine historische Quelle.“ Für die Karte „Edition und Eingriff“ bietet sich ein Beispiel mit einem Vorzeichen in eckigen Klammern an, wie in `historySurvey.editionCaption`. |
| H3-9 | fachlich, Sprache | Begriffsoptionen `historyMethods` | Wie im [Paket Instrumente](stufe-3-instrumente-jazzpop.md): Die Kartentitel dienen als Begriffe. „Aufnahme und Werkdatum“ ist die Antwort auf eine Definition, die nur das Aufnahmedatum beschreibt. „Edition und Eingriff“ nennt zwei Dinge. „Mündliche Erinnerung“ ist die Antwort auf „Ein Gespräch mit Beteiligten …“, also auf ein Interview, nicht auf eine Erinnerung; die Lektion heißt „Mündliche Geschichte“. | Eigene Begriffsbezeichnungen: „Handschrift“, „Edition“, „Aufnahmedatum“, „Oral History“ bzw. „Zeitzeugeninterview“. |

**Zuordnung zu den Zeilen:**
- H3-1: alle vier Karten, der Artikel und die drei Lektionen.
- H3-9: alle drei Übungssätze und damit die drei Lektionen.

## 3. Hinweise (ohne Einfluss auf das Ergebnis)

| Nr. | Stelle | Hinweis |
| --- | --- | --- |
| h3-o | `edition-evidence`, Fall „andere Tinte über radierter Stelle“ | Die Antwort heißt „Spätere Änderung in der Handschrift“. Andere Tinte spricht für eine eigene Schicht, beweist aber nicht, dass sie später ist; es kann auch eine Korrektur beim Schreiben sein. Die Erklärung sagt richtig „eigene Überlieferungsschicht“. Die Option könnte „Eigene Schicht in der Handschrift“ heißen. |
| h3-p | `history.l3.methods.lesson3` „Mündliche Geschichte“ | Die Anwendungsaufgabe ist derselbe Quellenvergleich wie in L2; ein Interview kommt darin nicht vor. Geübt wird aber die Methode der Karte: Quellen vergleichen und Unsicherheit benennen. |
| h3-q | Kartenbeispiele | Die vier Melodien haben mit dem Karteninhalt nichts zu tun. Das ist ehrlich, solange die Beschriftung es sagt (H3-1). |
