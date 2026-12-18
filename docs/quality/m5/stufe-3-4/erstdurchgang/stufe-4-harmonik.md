# M5 Erstdurchgang Stufe 4 – Prüfpaket Tonleitern, Akkorde und Harmonik

- Durchgang `erst`, Prüfdatum 2026-12-18, Prüfkennung `claude-code`.
- **Selbstprüfung:** Claude hat diese Einheiten in der Nacharbeit N3/N4 selbst überarbeitet: N-S, N-D mit den Quellen `chord-extension`, `secondary-dominant` und `common-chord` sowie N-B4 mit V⁷/V und dem Pivot I=V. Dieser Durchgang prüft also eigene Arbeit. Den unabhängigen Nachweis erbringt erst der Zweitdurchgang durch eine Person (ADR 0087).
- Grundlage `main@233eb65`, Katalog und Fähigkeitsplan 48. Prüfmappe und Klang mit 64 Seeds aus der Vorprüfung ([vorbereitung.md](../vorbereitung.md)).

Das Paket hat 45 Zeilen. 13 davon gehören zur Stufe 3 (`area.harmony` und zwölf Fähigkeiten aus `chords.l3.sevenths`, `harmony.l3.functions`, `harmony.l3.cadences` und `harmony.l3.modulation`). Sie stehen im [Paket Harmonik der Stufe 3](stufe-3-harmonik.md). **Eingetragen werden die übrigen 32**, aus `chords.l4.extensions` und `harmony.l4.applied`, dazu `chords.level-4` und `harmony.level-4`.

| Art | Zeilen | bestanden | nachbessern |
| --- | ---: | ---: | ---: |
| Bereichsstufen | 2 | 2 | 0 |
| Einheiten | 2 | 2 | 0 |
| Fähigkeiten | 6 | 6 | 0 |
| Lektionen | 6 | 4 | 2 |
| Übungssätze | 6 | 4 | 2 |
| Karten | 8 | 8 | 0 |
| Artikel | 2 | 2 | 0 |
| **Summe** | **32** | **28** | **4** |

## 1. Methode

- Alle Katalogtexte habe ich in DE, en-US und en-GB gelesen.
- Von den Aufgabentexten habe ich jede Vorlage aus den 64 Seeds gelesen.
- Das V3-Orakel hat 9 Spezifikationen × 128 = **1.152 Aufgaben** nachgerechnet, ohne Abweichung:
  - `chord-extension`: hinzugefügter oder veränderter Ton als Intervall über dem Grundton;
  - `CHORD_BUILD` und `CHORD_IDENTIFY` (Hören) für Septakkorde in Grundstellung und allen drei Umkehrungen;
  - `secondary-dominant`: Zielstufe aus dem Quintfall, gegengeprüft mit `tonal`;
  - `common-chord`: Schnittmenge der leitereigenen Dreiklänge; das Orakel prüft auch, dass genau eine Option in beiden Tonarten liegt;
  - `FUNCTION_ANALYSIS` (Stufen und Funktionen) und `CADENCE_IDENTIFY`.
- Notenbeispiele: Alle 8 Quellen habe ich gegen Beschriftung und Funktionszeichen gelesen. Beispiele: V⁷/V löst mit Fis–G und C–H auf; das Pivotbeispiel trägt „I=V“; das Kadenzbeispiel „V=I“ und „I=IV“ passt zur Erklärung des Gleichheitszeichens.
- Fachlich: Die Bezeichnungen 6/5 (Quintsextakkord), 4/3 (Terzquartakkord) und 4/2 (Sekundakkord) stimmen mit dem Basston der Engine-Lösungen überein. „Weite Lage“ beim Beispiel C–G–E–C: Die drei Oberstimmen umfassen eine Undezime.
- Klang: Die Vorprüfung meldet 57 × `einsatz-zusaetzlich`, alle in Akkordquellen. An keiner Stelle steigt der Gesamtpegel; er bleibt gleich oder fällt im Ausklang des einen Akkords (z. B. L1 bei 0,104 s: −16 dB gleichbleibend, bei 1,244 s: −38 dB). Der Detektor reagiert auf Schwebungen im Vier- und Fünfklang.

## 2. Befunde (nachbessern)

| Nr. | Bereich | Stelle | Befund | Vorschlag |
| --- | --- | --- | --- | --- |
| H4-4 | fachlich | `chords.l4.extensions.lesson3` „Lage und Verdopplung“ | Der Übungssatz hat 6 Hörbestimmungen von Septakkorden mit Umkehrung und 6 Begriffsfragen. Keine Aufgabe fragt nach Lage oder Verdopplung. Ziel s3 „Lagen und Verdopplungen vergleichen“ wird nur über die Definition geprüft. | Eine Kontextquelle mit gedrucktem Akkord, z. B. „Welcher Ton ist verdoppelt?“ oder „Enge oder weite Lage?“, oder das Ziel ehrlich abschwächen. |
| H4-5 | fachlich | `harmony.l4.applied.lesson3` „Neue Tonika bestätigen“ | Funktionsbestimmung und Kadenzhören bleiben jeweils in einer Tonart. Keine Aufgabe zeigt einen Tonartwechsel, der durch eine Kadenz bestätigt oder nicht bestätigt wird. Ziel s3 „Neue Tonika mit Kadenz begründen“ wird nur über die Definition geprüft. | Eine Kontextquelle: Folge mit fremdem Vorzeichen, danach entweder Kadenz in der neuen Tonart oder Rückkehr; Frage „Modulation oder Tonikalisierung?“. |

**Zuordnung zu den Zeilen:** H4-4 betrifft `chords.l4.extensions.lesson3` und den Übungssatz, H4-5 `harmony.l4.applied.lesson3` und den Übungssatz.

## 3. Hinweise (ohne Einfluss auf das Ergebnis)

| Nr. | Stelle | Hinweis |
| --- | --- | --- |
| h4-c | Begriff `appliedHarmony:confirmation` (DE) | „Das Absichern eines zunächst nur angedeuteten Grundtons“: Gemeint ist die Tonika bzw. Tonart, nicht der Grundton eines Akkords. Das Englische sagt „home key“. |
| h4-d | Begriffsoptionen „Neue Tonika bestätigen“, „Kadenz im Kontext“ | Die Bezeichnungen sind Kartentitel. Anders als in Stufe 3 (H3-9) passen sie hier zur Definition, die ebenfalls eine Tätigkeit beschreibt („Das Absichern …“, „Die Deutung …“). |
| h4-e | `CHORD_BUILD`, en | „Write a C minor seventh chord, second inversion in close position above G4“: Ein Komma nach „second inversion“ würde die Angabe lesbarer machen. |
