# M5 Erstdurchgang Stufe 4 – Prüfpaket Formen, Analyse und Satz

- Durchgang `erst`, Prüfdatum 2026-12-18, Prüfkennung `claude-code`.
- **Selbstprüfung:** Claude hat diese Einheiten in der Nacharbeit N3/N4 selbst überarbeitet: N-S (eine Fähigkeit je Lektion, neue Begriffe Seitensatz und Sequenz), N-D4 (`sonata-key-plan`, `sonata-section`, `common-tone`, `motif-relation`, `period-ending`), N-B4 (Beispiele zu Generalbass, Reprise, Sequenz und Stimmabstand) und N-L (Stimmumfänge, A13). Dieser Durchgang prüft also eigene Arbeit. Den unabhängigen Nachweis erbringt erst der Zweitdurchgang durch eine Person (ADR 0087).
- Grundlage `main@233eb65`, Katalog und Fähigkeitsplan 48. Prüfmappe und Klang mit 64 Seeds aus der Vorprüfung ([vorbereitung.md](../vorbereitung.md)).

Das Paket hat 87 Zeilen. Sieben davon gehören zur Stufe 3 (`area.forms` und sechs Fähigkeiten aus `forms.l3.designs` und `forms.l3.phrases`). Sie stehen im [Paket Formen der Stufe 3](stufe-3-formen.md). **Eingetragen werden die übrigen 80** aus `forms.l4.sonata`, `analysis.l4.score`, `satz.l4.figured-bass`, `satz.l4.voice-leading` und `satz.l4.writing`, dazu drei Bereichsstufen und `area.analysis`, `area.satz`.

| Art | Zeilen | bestanden | nachbessern |
| --- | ---: | ---: | ---: |
| Bereiche | 2 | 2 | 0 |
| Bereichsstufen | 3 | 3 | 0 |
| Einheiten | 5 | 5 | 0 |
| Fähigkeiten | 15 | 15 | 0 |
| Lektionen | 15 | 10 | 5 |
| Übungssätze | 15 | 10 | 5 |
| Karten | 21 | 20 | 1 |
| Artikel | 4 | 3 | 1 |
| **Summe** | **80** | **68** | **12** |

## 1. Methode

- Alle Katalogtexte, Begriffsdefinitionen und Satz-Rückmeldungen (`part-writing-exercise.json`) habe ich in DE, en-US und en-GB gelesen, von den Aufgabentexten jede Vorlage aus den 64 Seeds.
- Das V3-Orakel hat ohne Abweichung nachgerechnet: `sonata-key-plan`, `sonata-section`, `motif-relation`, `period-ending`, `CADENCE_IDENTIFY`, `figured-bass` (Intervalle über dem notierten Bass), `common-tone` und `parallel-fifths`.
- Satzaufgaben: 9 Spezifikationen × 128 = **1.152 Engine-Aussetzungen** gegen eigene Regeln geprüft (Akkordtöne, Grundton im Bass, Parallelen, Kreuzung, Abstand, Umfang, Leittonauflösung), ohne Befund. Eine Aussetzung habe ich zusätzlich von Hand nachgerechnet: C-Dur T–S–D–T mit Leitton H3→C4 aufwärts, keine Parallelen.
- Begriffs- und Zuordnungsfragen rechnet das Orakel nicht nach; ich habe Definitionen, Optionen und Hinweise gelesen.
- Notenbeispiele: Alle 21 Kartenquellen habe ich gegen Beschriftung und Text gelesen, unter anderem:
  - Reprise: D5–H4–A4–Fis4 | G4 in G-Dur kehrt als G4–E4–D4–H3 | C4 in C-Dur wieder, genau eine Quinte tiefer.
  - Sequenz: C–D–E, D–E–F, E–F–G hat die Schrittfolgen G–G, G–H, H–G, also eine tonale Sequenz.
  - Motivische Arbeit: G–F–E kehrt die Richtung von C–D–E um, C–D (Halbe) und E (Ganze) verdoppeln die Werte.
  - Aussetzung: über C die rechte Hand E–G–C, über E⁶ C–G–C; G und C liegen, E→C gegen den Bass C→E.
  - Stimmabstand: im Gegenbeispiel liegen Alt C5 und Tenor E3 mehr als eine Oktave auseinander.
- Klang:
  - 513 × `einsatz-zusaetzlich`: je 165 in den Generalbassaufgaben von L1–L3 und je 9 in der Karte zum Quartsextakkord und im Artikel. Jede Aufgabenaufnahme ist ein einzelner, tiefer Dreiklang; der Pegel fällt stetig mit Schwankungen um rund 1 dB im Abstand von etwa 40 ms. Das sind Schwebungen im Ausklang. Im Kartenbeispiel liegt der zweite Akkord bei 1,388 s; die Meldungen danach gehören zu seinem Ausklang.
  - Alle übrigen Aufnahmen dieses Pakets sind `ok` oder mehrstimmig und damit nicht einzeln prüfbar.

## 2. Befunde (nachbessern)

| Nr. | Bereich | Stelle | Befund | Vorschlag |
| --- | --- | --- | --- | --- |
| H4-8 | fachlich, sprache-de | `voiceLeading.parallelsBody` (DE); Karte `satz.l4.voice-leading.card-parallels`, Artikel, Lektion 2 | „Verdeckte Quint- und Oktavgänge, bei denen beide Stimmen gleichgerichtet in eine Quinte oder Oktave springen“. Verdeckt ist jede gleichgerichtete Bewegung in eine reine Quinte oder Oktave; dass beide Stimmen springen, ist nicht verlangt. Das Englische sagt richtig „move in the same direction“. Die Satzregel `satbRule_hidden-fifth` prüft die Außenstimmen mit springendem Sopran, die Stufe-5-Regel „vollkommene Konsonanz in gleichgerichteter Bewegung erreicht“. | „… bei denen zwei Stimmen gleichgerichtet in eine reine Quinte oder Oktave gehen …“ |
| H4-9 | fachlich | `satz.l4.voice-leading.lesson3` „Stimmumfang kontrollieren“ | Der Übungssatz hat 4 Begriffsfragen und 8 Aufgaben zu Quintparallelen aus L2. Keine Aufgabe fragt nach Stimmumfang, Kreuzung oder Stimmabstand. Ziel s3 „Stimmumfänge kontrollieren“ wird nur über die Definition geprüft und ist in N-D4 nicht abgeschwächt. | Eine Kontextquelle mit vierstimmigem Akkord, z. B. „Welche Stimme liegt außerhalb ihres Umfangs?“ oder „Wo ist der Abstand größer als eine Oktave?“, mit den Grenzen aus `satbOptions`. |
| H4-10 | fachlich | Begriff `voiceLeading:parallels` (`level-four-exercise.json`), Übungssätze von Lektion 2 und 3 | Die Definition lautet „… zweimal hintereinander einen Abstand von sieben oder von zwölf Halbtönen bilden“. Das bestimmt Intervalle nur aus Halbtönen: Sieben Halbtöne sind auch die verminderte Sexte, zwölf auch die übermäßige Septime. Unisono, Duodezime und Doppeloktave fehlen, obwohl die Karte „auch Primen“ nennt. Die Projektregel verlangt Stammton- und Halbtonabstand. | „… nacheinander reine Quinten oder reine Oktaven (auch Einklänge) bilden …“, gleichlautend in en-US und en-GB. |
| H4-11 | fachlich, Sprache | `part-writing-exercise.json`: `type_VOICE_LEADING` („Vierstimmiger Satz · Entwurf“), `satbPass` („Das ist keine fachliche Freigabe.“), `satbExample` und `satbFail` („Entwurfsprofil“); Übungssätze und Lektionen `satz.l4.writing.*` | Diese Texte sehen Lernende als Aufgabentitel und als Rückmeldung. Sie beschreiben den internen Freigabestand. Nach einer Freigabe wären sie falsch, und schon im Entwurf verunsichern sie mehr, als sie erklären. | Neutral formulieren, z. B. „Vierstimmiger Satz“ und „Alle Bedingungen dieser Aufgabe sind erfüllt. Andere Lösungen sind möglich.“ Einen Entwurfshinweis, falls gewünscht, nur in der internen Vorschau anzeigen. |
| H4-12 | sprache-en-gb | `part-writing-exercise.json` en-GB: `satbHint2` („the leading tone’s step“), `satbRule_leading-tone-resolution`, `satbRule_doubled-leading-tone` | Das Glossar und die Einführungskarte sagen im britischen Englisch „leading note“. Hinweis 2 erscheint in jeder Satzaufgabe. | In en-GB „leading note“. Die Sprachprüfung könnte „leading tone“ in en-GB melden, wie bei anderen britischen Formen. |

**Zuordnung zu den Zeilen:**
- H4-8: `card-parallels`, Artikel `satz.l4.voice-leading.article`, Lektion 2.
- H4-9: Lektion 3 und Übungssatz von `satz.l4.voice-leading`.
- H4-10: Übungssätze und Lektionen 2 und 3 von `satz.l4.voice-leading`. In L1 erscheint die Definition nicht, weil dort nur `common` und `leading` gefragt werden.
- H4-11 und H4-12: die drei Übungssätze und Lektionen von `satz.l4.writing`. Dieselben Texte nutzt die Satzwerkstatt der Stufe 5; sie gehört nicht zu diesem Paket.

## 3. Hinweise (ohne Einfluss auf das Ergebnis)

| Nr. | Stelle | Hinweis |
| --- | --- | --- |
| h4-g | Karten `forms.l4.sonata.card-exposition`, `card-development`, `card-coda`, `card-secondtheme` | Die Beispiele sind kurze Dreiklangsbrechungen und zeigen den Formteil nicht. Die Beschriftungen sagen ehrlich, was zu sehen ist; beim Seitensatz nennen sie wenigstens die Tonart. Ein Formteil lässt sich in vier Tönen kaum zeigen. |
| h4-h | `satz.l4.figured-bass.lesson3` „Eine Aussetzung prüfen“ | Die Anwendungsaufgabe ist dieselbe wie in L1–L2: Bezifferung aus Bass und Oberstimmen bestimmen. Das ist der erste Schritt beim Prüfen einer Aussetzung. Vorzeichen, Auflösung und Stimmführung, die die Karte nennt, prüft keine Aufgabe. |
| h4-i | `satz.l4.voice-leading.lesson2`, Ziel s2 „Leittöne und Parallelen prüfen“ | Parallelen sind geübt, Leittöne nur über die Definition. Die Quelle `leading-tone-target` aus Stufe 3 könnte das ergänzen. |
| h4-j | Begriffe `figuredBass:bass` („Ziffern bei der tiefsten Linie“) und `voiceLeading:range` („ob Linien ihre Reihenfolge tauschen“) | „Linie“ meint hier Stimme. Neben „Notenlinie“ ist das mehrdeutig; „Stimme“ bzw. „Bassstimme“ wäre klarer. |
| h4-k | Begriff `analysis:harmonic`, en | „Harmonic course“ ist ungewöhnlich; üblich ist „harmonic progression“. |
| h4-l | Begriff `voiceLeading:leading` (DE und en) | „einen Halbton unter dem Grundton … aufwärts zum Grundton“: Gemeint ist der Grundton der Tonart, also die Tonika, nicht der Grundton eines Akkords; wie h4-c. |
| h4-m | Begriff `sonata:recapitulation` (DE) | Die Definition sagt „Grundtonart“, Karte und Kontextaufgaben „Haupttonart“. Einheitlich wäre „Haupttonart“. |
