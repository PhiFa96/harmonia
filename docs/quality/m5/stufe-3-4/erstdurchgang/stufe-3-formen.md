# M5 Erstdurchgang Stufe 3 – Prüfpaket Formen, Analyse und Satz

- Durchgang `erst`, Prüfdatum 2026-12-18, Prüfkennung `claude-code`.
- **Selbstprüfung:** Claude hat diese Einheiten in der Nacharbeit N3/N4 selbst überarbeitet: N-S, N-D mit den Quellen `motif-relation` und `period-ending` sowie N-B/G. Dieser Durchgang prüft also eigene Arbeit. Den unabhängigen Nachweis erbringt erst der Zweitdurchgang durch eine Person (ADR 0087).
- Grundlage `main@233eb65`, Katalog und Fähigkeitsplan 48. Prüfmappe und Klang mit 64 Seeds aus der Vorprüfung ([vorbereitung.md](../vorbereitung.md)).

Das Paket hat 33 Zeilen. Keine davon hat schon einen Eintrag. **Eingetragen werden alle 33**, aus `forms.l3.phrases` und `forms.l3.designs`, dazu `area.forms` und `forms.level-3`.

| Art | Zeilen | bestanden | nachbessern |
| --- | ---: | ---: | ---: |
| Bereich, Bereichsstufe | 2 | 2 | 0 |
| Einheiten | 2 | 2 | 0 |
| Fähigkeiten | 6 | 6 | 0 |
| Lektionen | 6 | 1 | 5 |
| Übungssätze | 6 | 4 | 2 |
| Karten | 9 | 1 | 8 |
| Artikel | 2 | 0 | 2 |
| **Summe** | **33** | **16** | **17** |

## 1. Methode

Die Methode ist dieselbe wie im [Paket Harmonik](stufe-3-harmonik.md):
- Alle Katalogtexte habe ich in DE, en-US und en-GB gelesen.
- Von den Aufgabentexten habe ich jede Vorlage aus den 64 Seeds gelesen.
- Das V3-Orakel hat 6 Kontextspezifikationen × 128 = **768 Aufgaben** nachgerechnet, ohne Abweichung:
  - `motif-relation`: Stammtonschritte beider Takte;
  - `period-ending`: Schlusston je Takt gegen C;
  - `form-return`: Tonfolge des ersten und dritten Abschnitts.
- Die Begriffstabellen der 8 Begriffs- und Zuordnungsspezifikationen habe ich gegen die Karten gelesen: 4 Phrasenbegriffe und 4 Formbegriffe, jeweils eindeutig.
- Klang: Die Vorprüfung meldet für beide Einheiten keinen Befund. Alle Kartenbeispiele und Aufgabenquellen sind einstimmig und einzeln messbar.

## 2. Befunde (nachbessern)

| Nr. | Bereich | Stelle | Befund | Vorschlag |
| --- | --- | --- | --- | --- |
| H3-1 | fachlich (Barrierefreiheit), Sprache | `formsPhrases.{motive,phrase,antecedent,consequent}Caption`, `formsDesigns.{binary,ternary,variation}Caption` | Platzhalter „Eigenes schematisches Notenbeispiel“ als Überschrift und `aria-label` (siehe [Hören](stufe-3-hoeren.md)). | Beschreibende Beschriftungen wie bei `returnCaption` und `rondoCaption`. |
| H3-5 | sprache-de | `formsDesigns.rondoBody` | „Die Buchstaben stehen für musikalisches Material, nicht automatisch für gleich lange Takte.“ Takte sind bei gleicher Taktart immer gleich lang. Gemeint ist, wie im Englischen („not necessarily equal numbers of measures“), dass die Abschnitte nicht gleich viele Takte haben müssen. | „… nicht automatisch für gleich viele Takte.“ |
| H3-6 | sprache-en-us, sprache-en-gb | `formsDesigns.rondoCaption` | „measure 1, 3 and 5 are identical … while measure 2 (…) and 4 (…) contrast“ (en-GB „bar 1, 3 and 5“): Bei mehreren Takten steht der Singular. | `$t(glossary:measure_other)` mit großem Anfangsbuchstaben: „Measures 1, 3 and 5 are identical …, while measures 2 … and 4 … contrast“. |
| H3-7 | sprache-en-us, sprache-en-gb | Übungssätze `forms.l3.phrases.lesson1/2` | In derselben Aufgabenfolge heißt der Begriff einmal „Motive“, als Option und Titel aus `formsPhrases.motiveTitle`, und einmal „motif“, in der Frage `contextQuestion_motif-relation` mit dem Glossarbegriff `motif`. Dazu sagen `form-return` (Lektionen von `forms.l3.designs`), Einheit, Fähigkeit 1 und Karte „motive“. Beide Formen sind im Englischen üblich. Das Glossar legt aber „motif“ fest, und Lernende sehen hier beide Wörter nebeneinander. | Alle Stellen auf den Glossarbegriff umstellen: `$t(glossary:motif)` in `formsPhrases` und in `contextQuestion/Explain/Option_form-return`. |

**Zuordnung zu den Zeilen:**
- H3-1: Karten `forms.l3.phrases.card-{motive,phrase,antecedent,consequent}`, `forms.l3.designs.card-{binary,ternary,variation}`; beide Artikel; Lektionen `phrases.lesson1–3`, `designs.lesson1`, `designs.lesson3`.
- H3-5, H3-6: `forms.l3.designs.card-rondo`, Artikel `forms.l3.designs.article`, Lektion `designs.lesson3`.
- H3-7: `forms.l3.phrases.lesson1.exercises`, `lesson2.exercises`, Lektionen `phrases.lesson1`, `lesson2`.

## 3. Hinweise (ohne Einfluss auf das Ergebnis)

| Nr. | Stelle | Hinweis |
| --- | --- | --- |
| h3-h | Hinweis 3 der Begriffsfragen, z. B. „Vordersatz: In einer einfachen Periode der erste Teil: Er stellt …“ | Zwei Doppelpunkte in einem Satz. Das ist das Format „Begriff: Definition“, und die Definition enthält selbst einen Doppelpunkt. Lesbar, aber unruhig. |
| h3-i | `period-ending` | Jede „Phrase“ ist ein Takt mit vier Tönen. Für den Begriff ist das sehr kurz. Die Karte nennt das Modell „einfach“, und N-D3 hat das Ziel s2 ausdrücklich abgeschwächt. |
| h3-j | `forms.l3.designs.lesson1` „Zweiteilig oder dreiteilig“ | Die Kontextaufgabe unterscheidet A–B–A und A–B–C, also zwei dreiteilige Verläufe. Zweiteilig kommt nur in den Begriffsfragen vor. Die Abschwächung von s1 ist in N-D3 dokumentiert. |
