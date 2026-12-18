# M5 Erstdurchgang Stufe 3 – Prüfpaket Tonleitern, Akkorde und Harmonik

- Durchgang `erst`, Prüfdatum 2026-12-18, Prüfkennung `claude-code`.
- **Selbstprüfung:** Claude hat diese Einheiten in der Nacharbeit N3/N4 (N-S, N-D, N-B/G, N-L) selbst überarbeitet. Dieser Durchgang prüft also eigene Arbeit. Den unabhängigen Nachweis erbringt erst der Zweitdurchgang durch eine Person (ADR 0087).
- Grundlage `main@233eb65`, Katalog und Fähigkeitsplan 48. Prüfmappe und Klang mit 64 Seeds aus der Vorprüfung, siehe [vorbereitung.md](../vorbereitung.md). Die Paketliste steht in [pruefpakete-stufe-3.md](../pruefpakete-stufe-3.md).

Das Paket hat 101 Zeilen. 18 davon sind Voraussetzungen aus Stufe 1–2 mit gültigem Erstdurchgangseintrag und unverändertem Prüfwert, nämlich `area.chords`, `area.scales` und 16 Fähigkeiten. **Eingetragen werden 83 Zeilen** aus fünf Einheiten: `scales.l3.modes`, `chords.l3.sevenths`, `harmony.l3.functions`, `harmony.l3.cadences` und `harmony.l3.modulation`.

| Art | Zeilen | bestanden | nachbessern |
| --- | ---: | ---: | ---: |
| Bereich, Bereichsstufen | 4 | 4 | 0 |
| Einheiten | 5 | 5 | 0 |
| Fähigkeiten | 15 | 13 | 2 |
| Lektionen | 15 | 2 | 13 |
| Übungssätze | 15 | 14 | 1 |
| Karten | 24 | 4 | 20 |
| Artikel | 5 | 0 | 5 |
| **Summe** | **83** | **42** | **41** |

Die 42 bestandenen Zeilen gehen auf `in_pruefung`. Die 41 Zeilen mit `nachbessern` bleiben `entwurf`.

## 1. Methode

**Texte.** Ich habe alle Katalogtexte der fünf Einheiten in DE, en-US und en-GB gelesen, mit aufgelösten Glossarbegriffen: Titel, Karten, Bildunterschriften, Artikel, Fähigkeiten, Lektionen, Einheiten, Bereich und Bereichsstufen. Von den Aufgabentexten (Frage, Optionen, Hinweise 1–3, Lösung, Erklärung) habe ich jede Vorlage gelesen, die in den 64 Seeds vorkommt. Gleiche Sätze habe ich dafür nach dem Ersetzen von Tonnamen und Zahlen zusammengefasst. Geprüft habe ich:
- Fachaussagen;
- deutsche Tonnamen (H/B) und Helmholtz-Lagen;
- Funktions- und Stufenzeichen;
- Glossarbegriffe in en-US und en-GB;
- ob Karte, Lektion und Aufgabe zusammenpassen.

**Nachrechnung.** Das V3-Orakel (`stage-three-four-oracle.mjs`) rechnet Erstaufgabe und Wiederholung je Seed nach, aus eigenen Tabellen und `tonal`:
- 17 Aufgabenspezifikationen × 128 = **2.176 Aufgaben**;
- Septakkorde (Erkennen und Schreiben): Stammton- und Halbtontabellen, gelesen aus der gezeichneten Notenkopfposition;
- Funktion und Stufe: Grundton der Tonart, leitereigene Stufe, Funktionszeichen T/S/D/Tp/Sp;
- Kadenzen: Stufen der beiden letzten Akkorde;
- Modus: Halbtonfolge über dem Grundton;
- gemeinsamer Akkord zweier Tonarten;
- Leittonziel.

Ergebnis: **0 Abweichungen**, auch in Optionen, Wertung und Lösungstexten.

Die 9 Begriffs- und Zuordnungsspezifikationen (KNOWLEDGE_MC, MATCH) hat das Orakel nicht nachgerechnet. Ich habe ihre Begriffstabellen gegen die Karten gelesen: 4 Modi und 4 Modulationsbegriffe. Die Definitionen stimmen mit den Karten überein, und jede Erklärung passt zu genau einem Begriff.

**Notenbilder.** Stichproben in Chromium habe ich angesehen, darunter Septakkord schreiben (Seed 9: A-Dur-Septakkord a¹–cis²–e²–gis² mit Lösungsbild) und Funktion in G-Dur (Seed 3). Die Vorzeichnung steht richtig, das Lösungsbild entspricht der Engine-Lösung.

**Klang.** Die Vorprüfung meldet für diese fünf Einheiten keinen Befund. Akkorde sind für den Detektor aber „nicht prüfbar“. Deshalb habe ich 60 zufällig gewählte Aufnahmen der Einheiten `chords.l3` und `harmony.l3` mit 63 Akkordeinsätzen nachgemessen. In einem Spektrum über 370 ms nach jedem Einsatz liegt jeder erwartete Akkordton mindestens 20-fach über dem Median des Spektrums zwischen 100 Hz und 2 kHz. Keine Aufnahme fehlt ein Akkordton.

## 2. Befunde (nachbessern)

| Nr. | Bereich | Stelle | Befund | Vorschlag |
| --- | --- | --- | --- | --- |
| H3-1 | fachlich (Barrierefreiheit), sprache-de/en-us/en-gb | 19 Bildunterschriften in diesen Einheiten: `scalesModes.{ionian,dorian,mixolydian,aeolian}Caption`, `chordsSevenths.{majorSeventh,dominantSeventh,minorSeventh,halfDiminished}Caption`, `harmonyFunctions.{tonic,subdominant,dominant,degreeContext}Caption`, `harmonyCadences.{authentic,plagal,half,deceptive}Caption`, `harmonyModulation.{tonicization,newTonic,commonTone}Caption` | Wie im [Paket Hören](stufe-3-hoeren.md): Der Text „Eigenes schematisches Notenbeispiel“ ist eine Autorennotiz. Die App zeigt ihn als Überschrift unter dem Beispiel und als `aria-label` des Notenbilds. | Beschriftungen, die sagen, was zu sehen und zu hören ist, z. B. „C-Dur-Septakkord c¹–e¹–g¹–h¹: große Terz, reine Quinte, große Septime“. |
| H3-3 | fachlich (Didaktik) | `chords.l3.sevenths.lesson3` („Vierklänge in der Tonart“) mit Übungssatz, Fähigkeit s3 „Vierklänge im Kontext vergleichen“ | Die Einführungskarte `card-context` erklärt die leitereigenen Vierklänge in C-Dur. Der Übungssatz stellt aber nur Hörerkennung und Schreiben einzelner Septakkorde, ohne Tonart. Keine Aufgabe fragt nach Stufe oder Tonart. Lektionstitel und Fähigkeit werden also nicht geübt. Die Abschwächungen in N-D3 nennen dieses Ziel nicht. | Eine Aufgabe mit Tonart ergänzen, z. B. `FUNCTION_ANALYSIS` mit leitereigenen Septakkorden („Welche Stufe hat dieser Vierklang in F-Dur?“) oder `CHORD_BUILD` mit `diatonic` für Septakkorde. Alternativ Titel und Fähigkeit ehrlich auf „Septakkorde hören und schreiben“ abschwächen. |
| H3-4 | sprache-en-gb | `harmonyCadences.{skill1,skill2,lesson1,lesson2,authenticTitle,authenticBody,halfTitle,halfBody,deceptiveTitle,deceptiveBody,keyContextBody}`; Karten `card-authentic`, `card-half`, `card-deceptive`, `card-keycontext`, Artikel, Lektionen 1–3, Fähigkeiten s1 und s2 | In en-GB heißen die Kadenzen in den Aufgaben (Optionen, Hinweis 2, Erklärung) nach Glossar „perfect cadence“, „imperfect cadence“ und „interrupted cadence“ (`glossary.ts`, `cadenceAuthentic` usw.). Karten, Lektionstitel und Fähigkeiten sagen dagegen „authentic“, „half“ und „deceptive cadence“, weil sie die Begriffe frei schreiben statt aus dem Glossar. Lernende in en-GB lernen auf der Karte „half cadence“ und wählen in der Aufgabe „Imperfect cadence (I–V)“. | `$t(glossary:cadenceAuthentic)` usw. in allen Kadenztexten der Stufe 3; dazu die Begriffe in die Liste der Glossarwörter aufnehmen, die der N-BG3-Test in den Texten der Stufen 3–4 als freie Wörter verbietet. |

**Zuordnung zu den Zeilen:**
- H3-1: Karten `scales.l3.modes.card-{ionian,dorian,mixolydian,aeolian}`, `chords.l3.sevenths.card-{majorseventh,dominantseventh,minorseventh,halfdiminished}`, `harmony.l3.functions.card-{tonic,subdominant,dominant,degreecontext}`, `harmony.l3.cadences.card-{authentic,plagal,half,deceptive}`, `harmony.l3.modulation.card-{tonicization,newtonic,commontone}`. Dazu alle fünf Artikel und die Lektionen mit diesen Einführungskarten: modes L1/L2, sevenths L1, functions L1–L3, cadences L1/L2, modulation L1–L3.
- H3-3: `chords.l3.sevenths.lesson3`, `chords.l3.sevenths.lesson3.exercises`.
- H3-4: Karten `harmony.l3.cadences.card-{authentic,half,deceptive,keycontext}`, Artikel, Lektionen 1–3 sowie Fähigkeiten `harmony.l3.cadences.s1` und `s2`.

## 3. Hinweise (ohne Einfluss auf das Ergebnis)

| Nr. | Stelle | Hinweis |
| --- | --- | --- |
| H-5 | `CHORD_IDENTIFY` in `chords.l3.sevenths.lesson1` und `lesson3` | Wie in Stufe 2 fragt die Aufgabe nach „Art und Umkehrung“ und der Hinweis 1 nach dem Basston, obwohl Stufe 3 nach G-04 nur Grundstellung stellt. Die Optionen nennen keine Umkehrung, die Antwort ist also eindeutig. |
| h3-d | Hinweis 2 von `FUNCTION_ANALYSIS` (Funktion) in `harmony.l3.functions.lesson1` | Der Hinweis nennt Subdominantparallele und Tonikaparallele. Diese führt aber erst die Karte von Lektion 2 ein, und Lektion 1 bietet nur T und D an. |
| h3-e | Erklärung `FUNCTION_ANALYSIS` (Stufe) | „Der Akkord gehört in C-Dur zu I.“ Für Stufen wäre „steht in C-Dur auf Stufe I“ genauer. Bei Funktionen passt „gehört zu T“. |
| h3-f | `chordsSevenths.majorSeventhBody` | Im Lerntext steht „C–E–G–H ist ein eigenes Beispiel“ (en „is an original example“). „Eigenes“ beschreibt die Herkunft und ist für Lernende nicht nötig. „Beispiel:“ allein reicht. |
| h3-g | Übungssätze `chords.l3.sevenths.lesson1/2` | 8 beziehungsweise 10 Aufgaben aus 16 Kombinationen (4 Arten × 4 Grundtöne), ohne `distinctTasks`. Gleiche Aufgaben in einem Durchgang sind wahrscheinlich, aber nicht zwingend. In Stufe 2 ist das bei gleich großen Sätzen ebenso. |

## 4. Ergebnis je Zeile

Die Ergebnisse je Zeile stehen mit Bemerkung im Prüfbogen [stufe-3-harmonik.json](stufe-3-harmonik.json). Bestanden sind:
- `area.harmony` sowie `scales.level-3`, `chords.level-3` und `harmony.level-3`;
- alle fünf Einheiten;
- 13 der 15 Fähigkeiten (alle außer `harmony.l3.cadences.s1` und `s2`, H3-4);
- die Karten `scales.l3.modes.card-center`, `chords.l3.sevenths.card-stacking`, `chords.l3.sevenths.card-context` und `harmony.l3.modulation.card-pivot`;
- die Lektionen `scales.l3.modes.lesson3` und `chords.l3.sevenths.lesson2`;
- alle Übungssätze außer `chords.l3.sevenths.lesson3.exercises` (H3-3).
