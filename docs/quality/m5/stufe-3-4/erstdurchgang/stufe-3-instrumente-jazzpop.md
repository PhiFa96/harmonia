# M5 Erstdurchgang Stufe 3 – Prüfpaket Instrumente, Akustik und Jazz/Pop

- Durchgang `erst`, Prüfdatum 2026-12-18, Prüfkennung `claude-code`.
- **Selbstprüfung:** Claude hat diese Einheiten in der Nacharbeit N3/N4 selbst überarbeitet: N-S, N-D mit den Quellen `lead-sheet-symbol` und der Klarinettenquelle sowie N-B/G mit den neuen Beispielen. Dieser Durchgang prüft also eigene Arbeit. Den unabhängigen Nachweis erbringt erst der Zweitdurchgang durch eine Person (ADR 0087).
- Grundlage `main@233eb65`, Katalog und Fähigkeitsplan 48. Prüfmappe und Klang mit 64 Seeds aus der Vorprüfung ([vorbereitung.md](../vorbereitung.md)).

Das Paket hat 50 Zeilen. Keine davon hat schon einen Eintrag. **Eingetragen werden alle 50**, aus `instruments.l3.families`, `instruments.l3.scores` und `jazzpop.l3.harmony`, dazu `area.instruments`, `area.jazzpop`, `instruments.level-3` und `jazzpop.level-3`.

| Art | Zeilen | bestanden | nachbessern |
| --- | ---: | ---: | ---: |
| Bereiche, Bereichsstufen | 4 | 4 | 0 |
| Einheiten | 3 | 3 | 0 |
| Fähigkeiten | 9 | 9 | 0 |
| Lektionen | 9 | 2 | 7 |
| Übungssätze | 9 | 3 | 6 |
| Karten | 13 | 10 | 3 |
| Artikel | 3 | 2 | 1 |
| **Summe** | **50** | **33** | **17** |

## 1. Methode

Die Methode ist dieselbe wie im [Paket Harmonik](stufe-3-harmonik.md):
- Alle Katalogtexte habe ich in DE, en-US und en-GB gelesen.
- Von den Aufgabentexten habe ich jede Vorlage aus den 64 Seeds gelesen.
- Das V3-Orakel hat 6 Spezifikationen × 128 = **768 Aufgaben** nachgerechnet, ohne Abweichung:
  - Klarinettenquelle (`instruments.l3.scores` L2 und L3): klingender Ton eine große Sekunde unter dem notierten, mit Schreibweise;
  - `lead-sheet-symbol` (Jazz/Pop L1): Symbol aus den gedruckten Tönen;
  - `CHORD_IDENTIFY` (Jazz/Pop L1–L3): Septakkordart und Grundton aus den gedruckten Tönen, nur Grundstellung (G-04).
- Die Begriffstabellen der Begriffs- und Zuordnungsspezifikationen habe ich gegen die Karten gelesen: 4 Familien, 4 Partiturbegriffe und 4 Jazz/Pop-Begriffe, jeweils eindeutig.
- Notenbeispiele: Alle 13 Quellen habe ich gegen ihre Beschriftung gelesen. Tonumfänge passen zu den genannten Instrumenten (Violine G4–C5, Violoncello G2–C3, Fagott E2–C3, Pauke G2 und C3). Die Klarinettenbeispiele zeigen C5 notiert und B♭4 klingend.
- Klang: Die Vorprüfung meldet 10 Befunde. Ich habe sie nachgemessen:
  - 8 × `einsatz-zusaetzlich` (II–V–I-Karte und Artikel bei 1,772 s; Jazz/Pop L1 Kontextquelle bei 2,304 s). An beiden Stellen steigt der Pegel über 2 kHz nicht an, er fällt weiter (II–V–I: von −0,3 auf −0,9 dB, Kontextquelle: −25,6 dB, Abfall seit 0,1 s). Es gibt keinen neuen Anschlag; der Detektor reagiert auf Schwebungen im Ausklang eines Vierklangs.
  - 2 × `nachklang` (Paukenkarte und Artikel): 4 ms über der Grenze, nicht hörbar.

## 2. Befunde (nachbessern)

| Nr. | Bereich | Stelle | Befund | Vorschlag |
| --- | --- | --- | --- | --- |
| H3-1 | fachlich (Barrierefreiheit), Sprache | `jazzPopHarmony.twoFiveOneCaption`, `loopCaption` | Variante des Platzhalters aus [Hören](stufe-3-hoeren.md): „Eigenes Akkordmodell; keine Transkription eines Songs“. Die App zeigt den Text als Überschrift und `aria-label`; er sagt nicht, was zu sehen ist. | Beschreibend, z. B. „Dm7, G7 und Cmaj7 in C-Dur …“ und „Die Akkordfolge C–Am–F–G …“, mit dem Zusatz, dass es keine Songtranskription ist. |
| H3-8 | fachlich | `instruments.l3.families.lesson3` „Familie und Klangerzeugung“ | Die Karte „Wie der Ton entsteht“ führt die Familiengrenzen ein: Querflöte aus Metall und Saxophon zählen zu den Holzbläsern. Der Übungssatz fragt aber nur dieselben vier Familiendefinitionen wie L1–L2 ab. Ziel s3 „Familiengrenzen und Klangquellen erklären“ wird nicht geprüft. | Begriffsfragen mit Grenzfällen, z. B. „Eine Querflöte aus Metall – zu welcher Familie gehört sie?“, Antwort aus der Art der Klangerzeugung. |
| H3-9 | fachlich, Sprache | Begriffsoptionen `instrumentScores` und `jazzHarmony` | Die Begriffsfragen verwenden die Kartentitel als Begriffe. Dadurch heißen zwei Antworten „Transposition bestimmen“ und „Partitur lesen“, also Tätigkeiten. Die Frage „Welcher Begriff passt zu … Der Abstand samt Richtung zwischen dem notierten und dem erzeugten Ton“ hat so die Antwort „Transposition bestimmen“. Ähnlich steht „Lead Sheet und Akkordsymbol“ für eine Definition, die nur das Lead Sheet beschreibt. | Eigene Begriffsbezeichnungen: „Transposition“, „Partitur“ bzw. „Partiturlesen“, „Lead Sheet“. Die Kartentitel können bleiben. |
| H3-10 | fachlich | `jazzpop.l3.harmony.card-leadsheet`, Lektion 1 | Die Karte nennt als Symbol nur G7. Die Aufgaben der Lektion fragen auch nach Cm7, Cmaj7 und Cø7; erklärt wird das erst in Hinweis 2. | Die Karte nennt die vier Endungen 7, maj7, m7 und ø7 mit ihrer Bedeutung. |
| H3-11 | fachlich | `jazzpop.l3.harmony.lesson2` „II–V–I“ | Keine Aufgabe zeigt eine II–V–I-Folge. Der Übungssatz hat zwei Begriffsfragen und Akkordbestimmungen einzelner Septakkorde aus verschiedenen Tonarten (z. B. Gø7, Amaj7, D7). Ziel s2 „II–V–I mit Septakkorden vergleichen“ wird nur über die Definition geprüft. | Eine Kontextquelle mit einer Folge in einer Tonart, z. B. „Welcher Akkord fehlt in Dm7 – ? – Cmaj7?“ oder „Auf welcher Stufe steht G7 in C-Dur?“. |

**Zuordnung zu den Zeilen:**
- H3-1: Karten `jazzpop.l3.harmony.card-twofiveone`, `card-loop`; Artikel `jazzpop.l3.harmony.article`; Lektionen `jazzpop.l3.harmony.lesson2`, `lesson3`.
- H3-8: `instruments.l3.families.lesson3`, `lesson3.exercises`.
- H3-9: `instruments.l3.scores.lesson1–3` und deren Übungssätze; `jazzpop.l3.harmony.lesson2`, `lesson3` und deren Übungssätze.
- H3-10: `jazzpop.l3.harmony.card-leadsheet`, Artikel, Lektion 1. Der Übungssatz L1 selbst ist richtig und bestanden.
- H3-11: `jazzpop.l3.harmony.lesson2`, `lesson2.exercises`.

## 3. Hinweise (ohne Einfluss auf das Ergebnis)

| Nr. | Stelle | Hinweis |
| --- | --- | --- |
| h3-k | Begriff „Schlaginstrumente“ (DE) | „durch Stoß, Schütteln oder Reiben“: Üblich ist „Schlagen“. Das Englische sagt „struck“. |
| h3-l | `instrumentsFamilies.boundariesCaption` | Anders als die anderen Instrumentenbeispiele fehlt „Klavierklang, keine Instrumentenprobe“. Der Text sagt „notiert“, das ist bei der B-Trompete richtig; abgespielt wird das notierte D. |
| h3-m | `jazzpop.l3.harmony.lesson3` „Backbeat und Loop“ | Neben Begriffsfragen und Zuordnungen stehen Akkordbestimmungen, die nichts mit Backbeat oder Loop zu tun haben. Das ist die Entscheidung „gemischt“; eine Aufgabe zum Backbeat am Notenbild wäre näher am Ziel. |
| h3-n | `instruments.l3.families.lesson1`, `instruments.l3.scores.lesson1` | Je acht Begriffsfragen mit zwei Zielen; in N-D3 und N-BG3 als bewusst offen dokumentiert, weil es ohne Instrumentenklang keine Anwendungsform gibt. |
