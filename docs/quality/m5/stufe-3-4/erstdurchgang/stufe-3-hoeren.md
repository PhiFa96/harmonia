# M5 Erstdurchgang Stufe 3 – Prüfpaket Hören

- Durchgang: `erst`, Prüfdatum 2026-12-18, Prüfkennung `claude-code`.
- **Selbstprüfung.** Claude hat die Inhalte dieser Einheit in der Nacharbeit N3/N4 selbst überarbeitet (N-M, N-S, N-B/G). Dieser Durchgang prüft also eigene Arbeit. Den unabhängigen Nachweis erbringt erst der Zweitdurchgang durch eine Person (ADR 0087).
- Grundlage: `main@233eb65` (W3/W4, V3/V4 aus #228). Katalog und Fähigkeitsplan 48.
- Prüfmappe und Klang aus der Vorprüfung: `pnpm content:review-pack --level 3 --all-seeds` und `pnpm content:sound-pack --level 3 --all-seeds`, 64 Seeds. Paketliste: [pruefpakete-stufe-3.md](../pruefpakete-stufe-3.md). Vorprüfung: [vorbereitung.md](../vorbereitung.md).

Das Paket umfasst 27 Zeilen. Elf davon haben aus Stufe 1 oder 2 schon einen Erstdurchgangseintrag mit unverändertem Prüfwert. Das sind `area.aural` und zehn Fähigkeiten der Stufen 1–2 (`aural.melodic-memory`, `pitch-direction`, `pulse`, `rhythm-choice-basic`, `rhythm-choice-dotted`, `rhythm-completion`, `same-different-melody`, `same-different-rhythm`, `simple-intervals`, `third-fourth-fifth`). Sie bekommen keinen neuen Eintrag. **Eingetragen werden 16 Zeilen.**

| Art | Zeilen | bestanden | nachbessern |
| --- | ---: | ---: | ---: |
| Bereichsstufe, Einheit | 2 | 2 | 0 |
| Fähigkeiten | 3 | 3 | 0 |
| Lektionen | 3 | 0 | 3 |
| Übungssätze | 3 | 2 | 1 |
| Karten | 4 | 1 | 3 |
| Artikel | 1 | 0 | 1 |
| **Summe** | **16** | **8** | **8** |

Die 8 bestandenen Zeilen gehen nach dem Import auf `in_pruefung`, nicht auf `freigegeben`. Die 8 Zeilen mit `nachbessern` bleiben `entwurf`.

## 1. Methode

**Texte.** Ich habe alle Katalogtexte der 16 Datensätze in DE, en-US und en-GB gelesen, mit aufgelösten Glossarbegriffen. Dazu gehören Titel, Karten, Bildunterschriften, Artikel, Fähigkeiten, Einheit und Bereichsstufe. Bei den Aufgabentexten (Frage, Hinweise 1–3, Lösung, Erklärung) habe ich alle Vorlagen gelesen, die in den 64 Seeds vorkommen. Dafür habe ich gleiche Sätze nach dem Ersetzen der Tonhöhen und Notenwerte zusammengefasst. Geprüft habe ich:
- ob die Fachaussagen stimmen;
- deutsche Tonnamen und Helmholtz-Lagen;
- die Notenwertnamen in US- und GB-Englisch (quarter/crotchet, measure/bar);
- ob Karte, Beispiel und Aufgabe zusammenpassen.

**Nachrechnung.** Das Orakel aus V3 (`stage-three-four-oracle.mjs`) rechnet alle Diktate aus dem Notenbild nach. Für Melodien liest es die gezeichneten Notenköpfe, für Rhythmen die Notenwerte; dazu prüft es Eingabevorrat und Taktfüllung. Die Positionsfragen rechnet das Stufe-2-Orakel aus beiden Klangquellen nach. Je Seed sind es Erstaufgabe und Wiederholung. Ergebnis: **0 Abweichungen**, siehe Abschnitt 2.

**Notenbilder.** Ich habe in Chromium Stichproben aus allen drei Übungssätzen angesehen, darunter Rhythmusdiktat Seed 7 und Positionsfrage Seed 44 mit Wiederholung, außerdem alle vier Kartenbeispiele. Das Notenbild nach der Wertung entspricht der Partiturquelle. Die beiden Ausschnitte der Positionsfrage zeigen je vier Viertel, und genau eine Position weicht ab.

**Klang.** Ich habe alle 141 Klangmeldungen dieser Einheit aus [klangbefunde-stufe-3.tsv](../klangbefunde-stufe-3.tsv) ausgewertet und die Einsätze an den Aufnahmen nachgemessen (Abschnitt 4).

**Generator.** Ich habe `packages/exercises/src/dictation.ts` und die drei Übungssätze im Katalog gelesen, um die Aufgabenvielfalt je Durchgang zu prüfen.

## 2. Ergebnis der Nachrechnung

| Übungssatz | Aufgaben (64 Seeds × 2) | Inhalt |
| --- | ---: | --- |
| `lesson1.exercises` | 128 | Melodiediktat, c¹ fest, drei weitere Töne aus c¹–g¹ (125 mögliche Folgen) |
| `lesson2.exercises` | 128 | Rhythmusdiktat auf g¹, 6 Muster aus Viertel, Halbe und Achtelpaaren im 4/4 |
| `lesson3.exercises` | 384 | je 128 Melodiediktate, Rhythmusdiktate und Positionsfragen |

0 Abweichungen bei Lösung, Optionen, Wertung und Lösungstexten. Die Lösungstexte nennen DE Helmholtz (c¹ → f¹ …), US/GB wissenschaftlich (C4 → F4 …); bei Notenwerten US „quarter note/half note/eighth note“ und GB „crotchet/minim/quaver“.

## 3. Befunde (nachbessern)

| Nr. | Bereich | Stelle | Befund | Vorschlag |
| --- | --- | --- | --- | --- |
| H3-1 | fachlich (Barrierefreiheit), sprache-de/en-us/en-gb | `auralDictation.contourCaption`, `rhythmCaption`, `errorCheckCaption`. Betroffen: Karten `card-contour`, `card-rhythm`, `card-errorcheck`, der Artikel und die Lektionen 1–3 über ihre Einführungskarten | Die Bildunterschrift lautet „Eigenes schematisches Notenbeispiel“, englisch „Original schematic score example“. Das ist eine Autorennotiz, keine Beschreibung. `lesson-introduction.tsx` zeigt diesen Text als Überschrift unter dem Beispiel (Zeile 91). Außerdem ist er die `aria-label` des Notenbilds (Zeile 121). Screenreader hören also keine Beschreibung der Töne, und Sehende erfahren nicht, was das Beispiel zeigt. Bei `card-errorcheck` ist ohne Beschriftung gar nicht erkennbar, was das Beispiel (c¹ e¹ d¹ g¹) mit „Diktat kontrollieren“ zu tun hat. Dieselbe Platzhalterbeschriftung steht in weiteren 26 Bildunterschriften der Stufe 3 (Kirchentonarten, Septakkorde, Funktionen, Kadenzen, Modulation, Phrasen, Formen). Diese werden in ihren Paketen bewertet. | Beschriftungen nach dem Muster von `pitchCheckCaption`, die sagen, was zu hören und zu sehen ist. Beispiel: „Vier Viertel: c¹ – d¹ – e¹ – d¹, zuerst zwei Schritte aufwärts, dann einer abwärts.“ |
| H3-2 | fachlich (Didaktik) | Übungssatz `lesson2.exercises` und damit Lektion 2 | Der Satz stellt 10 Rhythmusdiktate. Der Generator kennt auf Stufe 2 aber nur 6 Muster, alle auf g¹, und die Lektion setzt kein `distinctTasks`. In jedem Durchgang kommen also mindestens vier Aufgaben doppelt vor, mit gleichem Klang und gleicher Lösung. Bewertet wird der Erstversuch nach der 80-%-Regel, und doppelte Aufgaben belohnen dabei das Erinnern statt des Hörens. Lektion 3 setzt `distinctTasks` und stellt nur 4 Rhythmusdiktate, sie ist nicht betroffen. | Mehr Muster im 4/4 aus denselben Werten (etwa Viertel – zwei Achtel – Halbe, zwei Achtel – zwei Achtel – Halbe, Halbe – Halbe, Viertel – Viertel – zwei Achtel – Viertel), dazu `distinctTasks` für Lektion 2. Alternativ weniger Aufgaben im Satz. |

**Zuordnung zu den Zeilen:**
- H3-1: `aural.l3.dictation.card-contour`, `card-rhythm`, `card-errorcheck`, `aural.l3.dictation.article`, `lesson1`, `lesson2`, `lesson3`.
- H3-2: `aural.l3.dictation.lesson2.exercises`, `aural.l3.dictation.lesson2`.

## 4. Klang

Die Vorprüfung meldet für diese Einheit 141 Befunde. Ich habe alle nachgemessen.

- **`einsatz-fehlt`, 124 Meldungen** (je 62 in `lesson2.exercises` und `lesson3.exercises`). Alle Meldungen betreffen einen g¹ direkt nach einem Achtel auf derselben Tonhöhe: erwartet bei 0,717 s, 1,717 s und 2,05 s in den Mustern „zwei Achtel – Viertel – Halbe“ und „Halbe – zwei Achtel – Viertel“. Ich habe jede der 124 Stellen an ihrer eigenen Aufnahme gemessen. Verglichen wurde die Energie über 2 kHz in einem Fenster von 23 ms vor und nach dem erwarteten Einsatz, gesucht im Bereich ±30 ms. An allen 124 Stellen steigt sie um mindestens 10,5 dB (Median 10,5 dB), es gibt also einen deutlichen Neuanschlag. Der Pegel über alle Frequenzen steigt dagegen nur um etwa 5 dB, weil der vorige Ton noch klingt. Der Detektor erkennt Wiederanschläge derselben Tonhöhe daher nicht. Ergebnis: **Detektorlücke, kein Klangfehler.** Dieselbe Befundklasse ist im Stufe-2-Erstdurchgang belegt.
- **`nachklang`, 17 Meldungen** in `lesson3.exercises`, Positionsfrage. Der Pegel in der A/B-Trennpause liegt höchstens 1,083 ms über der Grenze. Das ist das Ausklingen des letzten Tons von A, nicht hörbar und ohne Einfluss auf die Frage.
- Die vier Kartenbeispiele und alle Melodiediktate sind ohne Meldung.

## 5. Hinweise (ohne Einfluss auf das Ergebnis)

| Nr. | Stelle | Hinweis |
| --- | --- | --- |
| H-4 | `listeningHint2`, Positionsfragen in `lesson3.exercises` | Unverändert offen aus Stufe 2: Der allgemeine Hinweis 2 nennt auch in reinen Hörfragen „historische Aussagen brauchen zusätzliche Quellen“. |
| h3-a | `contourBody` | „Höre zuerst den Bezugston“: Einen eigenen Bezugston gibt es nicht. Der erste Ton ist in der Frage genannt („Der erste Ton ist C“) und ist zugleich der erste gespielte Ton. Genauer wäre „Der erste Ton ist vorgegeben“. |
| h3-b | `errorCheckBody` | „Spiele die Quelle erneut“: „Quelle“ ist Prüfsprache. Für Lernende ist „das Hörbeispiel“ klarer, so wie in `contourBody`. |
| h3-c | Frage `MELODY_DICTATION` (DE) | Die Frage sagt „Der erste Ton ist C“, Lösung und Hinweis 3 sagen „c¹“. Eindeutig ist das trotzdem, weil die Eingabe nur c¹–g¹ anbietet. Einheitlich wäre „c¹“ in DE und „C4“ in EN. |

## 6. Ergebnis je Zeile

| Zeile | Ergebnis |
| --- | --- |
| `aural.level-3` | bestanden |
| `aural.l3.dictation` | bestanden |
| `aural.l3.dictation.s1`, `s2`, `s3` | bestanden |
| `aural.l3.dictation.card-pitchcheck` | bestanden |
| `aural.l3.dictation.lesson1.exercises` | bestanden |
| `aural.l3.dictation.lesson3.exercises` | bestanden |
| `aural.l3.dictation.card-contour`, `card-rhythm`, `card-errorcheck` | nachbessern (H3-1) |
| `aural.l3.dictation.article` | nachbessern (H3-1) |
| `aural.l3.dictation.lesson1`, `lesson3` | nachbessern (H3-1) |
| `aural.l3.dictation.lesson2` | nachbessern (H3-1, H3-2) |
| `aural.l3.dictation.lesson2.exercises` | nachbessern (H3-2) |
