# M5 Stufe 1 – Erstdurchgang: Bereich Rhythmus

- **Bereich:** rhythmus
- **Einheiten:** `rhythm.l1.pulse`, `rhythm.l1.values`, `rhythm.l1.simple-meter` (60 Datensätze aus `rows-rhythmus.json`)
- **Datum:** 2026-12-04, Durchgang „erst“
- **Prüfbereiche:** fachlich, sprache-de, sprache-en-us, sprache-en-gb (Notenbild und Klang ausgenommen; Score-Quellen als Daten mitgerechnet)
- **Ergebnis:** 50 bestanden, 10 nachbessern

## Mittel und Quellen

1. **Eigene Rechnung (Mittel 1):**
   - Alle Dauern und Zeiten der Karten- und Artikelbeispiele mit 60/BPM nachgerechnet: 60 → 1000 ms, 72 → 833, 84 → 714, 90 → 667, 96 → 625, 108 → 556, 120 → 500. Ein Takt 4/4 bei 90 BPM dauert 2,667 s.
   - Generatorprüfung: `generateExercise`/`expectedAnswer` aus `packages/exercises` erzeugten 8400 Aufgaben, also alle 21 Rhythmus-Spezifikationen mit je den Seeds 0–399. Ein unabhängiges Python-Skript (Brüche, halb-aufwärts gerundete ms) prüfte:
     - Taktsummen, Notenanfänge in ms, nur Viertel in Pulsaufgaben, keine Schlagüberschreitung;
     - Taktart- und Auftaktantworten (Ja/Nein aus der Dauer vor dem ersten Taktstrich bei vollem zweitem Takt);
     - Eindeutigkeit der Taktlücken, ORDER-Sortierung, MATCH-Zuordnung;
     - keine Punktierung, keine doppelten Optionen, Lösung stets unter den Optionen.

     Ergebnis: 0 Verstöße.
   - Stichproben in der Prüfmappe: Seeds 0–8 je Spezifikation mit Hinweisen, Erklärung und Fehlerwiederholung in DE/US/GB.
2. **Literatur (Mittel 2):**
   - L1 MT21C 4.1 Time Signature – oben „wie viele“, unten „wovon“: https://musictheory.pugetsound.edu/mt21c/TimeSignature.html
   - L2 MT21C 4.2 Durational Symbols – Ganze bis Sechzehntel als Halbierungen, Pausensymbole: https://musictheory.pugetsound.edu/mt21c/DurationalSymbols.html
   - L3 MT21C 4.3 Dots and Ties – Punkt verlängert um die Hälfte: https://musictheory.pugetsound.edu/mt21c/DotsAndTies.html
   - L4 MT21C 4.4 Meter – Puls = Beat; Tempo in bpm, 60 bpm = ein Schlag pro Sekunde; zwei/drei/vier Schläge pro Takt; einfach = Zweiteilung: https://musictheory.pugetsound.edu/mt21c/meter.html
   - L5 MT21C 4.6 Common Rhythmic Notation Errors – Schläge im Satzbild sichtbar halten: https://musictheory.pugetsound.edu/mt21c/CommonRhythmicNotationErrors.html
   - O1 Open Music Theory `meter.md` – Gruppierung 2/3/4; in einfachen Takten bezeichnet die untere Zahl den Schlagwert. Commit a907aa0: https://raw.githubusercontent.com/openmusictheory/openmusictheory.github.io/a907aa015f7ec54b925ddb070d2d36aecd0dc705/meter.md
   - O2 OMT `rhythmicValues.md` – jedes Fähnchen halbiert; zu jedem Wert gibt es eine Pause; Punkt plus Hälfte (gleicher Commit)
   - O3 OMT `protonotation.md` – Taktanfang stark, in Vierertakten Zählzeit 3 mittelstark; lange Linien werden zu Taktstrichen (gleicher Commit)
   - E1 Elson's Music Dictionary (1905, gemeinfrei), archive.org `cu31924021631340`, Volltext:
     - „Auftakt“ = arsis, up-beat;
     - „Bar“: Teilungslinie, im europäischen Gebrauch auch der Takt selbst;
     - „Bar, double“: trennt Teile oder zeigt das Stückende;
     - „Dot“: plus Hälfte.
   - de./en.wikipedia war während der Prüfung nicht erreichbar (HTTP 429), deshalb gibt es keinen Wikipedia-Beleg.
3. **Code und Daten:**
   - `packages/i18n/src/authored-content.json` (pulseStart, valuesStart, simpleMeterStart)
   - `packages/i18n/src/glossary.ts`: staff → en-GB „stave“ in Z. 256–261; `_cap`-Varianten in Z. 845–847
   - `packages/i18n/src/messages/de.ts:1770` und `en-us.ts:1735` (Mittipp-Hinweis ohne Pluralformen)
   - Prüfmappen-HTML unter `artifacts/quality/m5-pruefmappe/stufe-1/`
   - frühere Prüfungen: `docs/quality/fachpruefung-stufe-1/rhythm.md`, `graph-stufe-1.md`, `docs/plan/fachpruefung-stufe-1.md`

## Ergebnis je Datensatz

| kind | id | v | Ergebnis | Kurzbefund |
|---|---|---|---|---|
| skills | `rhythm.barlines` | 3 | bestanden | Titel „Taktstriche und Schlussstrich lesen“ deckt Inhalt (2 Begriffe). Register: Wiederholungszeichen-Lücke und G3 kein Fehler (Titel bereits gekürzt, Struktur dokumentiert). |
| skills | `rhythm.beat-group` | 2 | bestanden | Titel korrekt. Zweites Mittel erbracht: OMT (Gruppierung 2/3/4, betonter Taktanfang) plus Generatorprüfung. Gewichtung von Zählzeit 3 wird nicht behauptet. |
| skills | `rhythm.count-in` | 3 | bestanden | Titel DE/US/GB korrekt: US „pickup“, GB „upbeat“ (Glossar). Inhalt: voller Einzähltakt und Auftaktbestimmung. |
| units | `rhythm.l1.pulse` | 2 | bestanden | Einheitentitel DE/US/GB korrekt. |
| knowledgeArticles | `rhythm.l1.pulse.article` | 6 | **nachbessern** | Fachlich korrekt (60/BPM: 1 s, 2/3 s, 0,5 s). EN-Titel und zwei Abschnitte beginnen klein (US und GB). |
| knowledgeCards | `rhythm.l1.pulse.card-bpm` | 6 | bestanden | Aussagen und Zeiten nachgerechnet (60/BPM; Klickabstände 1000/833/714/667/625/556/500 ms) und mit MT21C 4.4 abgeglichen; DE/US/GB stimmen überein. |
| knowledgeCards | `rhythm.l1.pulse.card-compare` | 6 | bestanden | Aussagen und Zeiten nachgerechnet (60/BPM; Klickabstände 1000/833/714/667/625/556/500 ms) und mit MT21C 4.4 abgeglichen; DE/US/GB stimmen überein. |
| knowledgeCards | `rhythm.l1.pulse.card-count-in` | 6 | bestanden | Aussagen und Zeiten nachgerechnet (60/BPM; Klickabstände 1000/833/714/667/625/556/500 ms) und mit MT21C 4.4 abgeglichen; DE/US/GB stimmen überein. |
| knowledgeCards | `rhythm.l1.pulse.card-groups` | 6 | bestanden | Aussagen und Zeiten nachgerechnet (60/BPM; Klickabstände 1000/833/714/667/625/556/500 ms) und mit MT21C 4.4 abgeglichen; DE/US/GB stimmen überein. |
| knowledgeCards | `rhythm.l1.pulse.card-pulse` | 6 | bestanden | Aussagen und Zeiten nachgerechnet (60/BPM; Klickabstände 1000/833/714/667/625/556/500 ms) und mit MT21C 4.4 abgeglichen; DE/US/GB stimmen überein. |
| knowledgeCards | `rhythm.l1.pulse.card-rhythm` | 6 | **nachbessern** | Fachlich korrekt. EN-Text beginnt klein („rhythm is …“). |
| knowledgeCards | `rhythm.l1.pulse.card-strategy` | 6 | bestanden | Fachlich korrekt. Stilhinweis: EN „record again without a score“ mehrdeutig (Notenbild vs. Bewertung). |
| knowledgeCards | `rhythm.l1.pulse.card-tempo` | 6 | **nachbessern** | Fachlich korrekt (60 BPM = 1 s, 120 BPM = 0,5 s). EN-Text beginnt klein („tempo tells you …“). |
| lessons | `rhythm.l1.pulse.groups` | 6 | bestanden | Lektionstitel korrekt. |
| exerciseSets | `rhythm.l1.pulse.groups.exercises` | 6 | bestanden | Begriffsfragen und Tippaufgaben (72/96/108 BPM) korrekt; Fehlerwiederholung ändert Gruppengröße. Stil: Optionen uneinheitlich groß, „beat group of four beats“ redundant. |
| lessons | `rhythm.l1.pulse.steady` | 6 | bestanden | Lektionstitel korrekt. |
| exerciseSets | `rhythm.l1.pulse.steady.exercises` | 6 | bestanden | Puls-Begriffsfragen korrekt; Tippaufgaben 3/4, 4/4 bei 72 BPM: Zielzeiten 0/833/1667/2500 ms nachgerechnet. Hinweise verraten nichts. |
| lessons | `rhythm.l1.pulse.tempo` | 6 | bestanden | Lektionstitel korrekt. |
| exerciseSets | `rhythm.l1.pulse.tempo.exercises` | 6 | bestanden | Tempo-Begriffe und Tippaufgaben bei 60/90/120 BPM korrekt. Stil: „Lower tempo“ vs. „tempo“, doppelter Doppelpunkt im DE-Hinweis 3. |
| units | `rhythm.l1.simple-meter` | 2 | bestanden | Einheitentitel korrekt (GB „metres“). |
| knowledgeArticles | `rhythm.l1.simple-meter.article` | 8 | bestanden | Wiederholt Kartentexte; alle Dauern nachgerechnet (z. B. Auftakt 3/4: 4 Viertel = 2,667 s bei 90 BPM). Z2–Z4 kein Fehler, Stilhinweise siehe Karten. |
| knowledgeCards | `rhythm.l1.simple-meter.card-complete` | 8 | bestanden | 3 Viertel vor dem ersten Taktstrich = voller 3/4-Takt, kein Auftakt: korrekt. Stil US „is no pickup“ → „is not a pickup“. |
| knowledgeCards | `rhythm.l1.simple-meter.card-count` | 8 | bestanden | Einzähltakt 2/3/4 Schläge korrekt; Zeiten 2,000 s (3/4) und 1,333 s (2/4) bei 90 BPM nachgerechnet. |
| knowledgeCards | `rhythm.l1.simple-meter.card-eighth` | 8 | bestanden | Zwei Achtel = ein Viertelschlag (MT21C 4.2, OMT rhythmicValues); Notenanfänge 1/„und“/2 im Beispiel korrekt. |
| knowledgeCards | `rhythm.l1.simple-meter.card-four` | 8 | bestanden | Untere 4 = Viertel als Einheit, nicht Tempo: korrekt (OMT meter, einfache Takte). |
| knowledgeCards | `rhythm.l1.simple-meter.card-pickup` | 8 | bestanden | Auftakt 1 Viertel (3/4) bzw. 2 Achtel (4/4) vor dem ersten Taktstrich korrekt; US pickup, GB upbeat. Z3 kein Fehler. |
| knowledgeCards | `rhythm.l1.simple-meter.card-read` | 8 | bestanden | Beispiele nachgerechnet (8+8+4r+4+4 = 4/4; 4r+8+8+4 = 3/4); Zählpositionen stimmen. Z4 kein Fehler (Stil). |
| knowledgeCards | `rhythm.l1.simple-meter.card-rests` | 8 | bestanden | Viertelpause = 1 Schlag, Achtelpause = halber Schlag; 3/4: Tippen auf 1 und 3 korrekt. DE-Unterschrift „Erste Achtelhälfte still“ missverständlich (Hinweis). |
| knowledgeCards | `rhythm.l1.simple-meter.card-three` | 8 | bestanden | 3/4 = drei Viertelwerte korrekt. Z2 kein Fehler: Text betrifft geschriebene Akzente; metrische Schwere der 1 könnte ergänzt werden. |
| knowledgeCards | `rhythm.l1.simple-meter.card-two` | 8 | bestanden | Oberer Wert = Zahl, unterer = Einheit (MT21C 4.1); G8 G8 G4 = 2/4 nachgerechnet. Z4-Stil („auf 1 und,“). |
| lessons | `rhythm.l1.simple-meter.count-in` | 8 | bestanden | Lektionstitel korrekt (US pickup, GB upbeat). |
| exerciseSets | `rhythm.l1.simple-meter.count-in.exercises` | 8 | **nachbessern** | Auftaktfragen korrekt (Hinweis 2 verrät nichts). Taktartfragen: Hinweis 2 „1 + 1 + 1“ verrät die Schlagzahl und damit die Lösung. |
| lessons | `rhythm.l1.simple-meter.meter` | 8 | bestanden | Lektionstitel korrekt. Z1 kein Fehler (fachlich richtiger Vorgriff auf 6/8 in Hinweis 1). |
| exerciseSets | `rhythm.l1.simple-meter.meter.exercises` | 8 | **nachbessern** | Engine-Lösungen, Optionen, Erklärung und Fehlerwiederholung korrekt; Hinweis 2 „Gruppiere … 1 + 1 + 1“ verrät die Lösung (Optionen unterscheiden sich nur in der Schlagzahl). |
| lessons | `rhythm.l1.simple-meter.read` | 8 | bestanden | Lektionstitel korrekt. |
| exerciseSets | `rhythm.l1.simple-meter.read.exercises` | 8 | **nachbessern** | Notenanfänge und Pausen in 400 Seeds korrekt. Hinweis „Dieser Takt enthält 1 Notenanfänge“ / „has 1 note onsets“ ohne Singular (15 % der Seeds). |
| units | `rhythm.l1.values` | 2 | bestanden | Einheitentitel korrekt. |
| knowledgeArticles | `rhythm.l1.values.article` | 7 | **nachbessern** | Fachlich korrekt (Dauern, Pausenlage, Schlussstrich). Übernimmt Kartenfehler: US „A eighth note“, GB „On the staff“, kleine EN-Unterschrift. Z6 kein Fehler. |
| knowledgeCards | `rhythm.l1.values.card-barlines` | 7 | bestanden | Taktstrich ohne Dauer, Schlussstrich dünn+dick; 2 Takte 4/4 = 5,333 s bei 90 BPM. Z6 kein Fehler; „oder Satzes“ wäre präziser als „Abschnitts“. |
| knowledgeCards | `rhythm.l1.values.card-capacity` | 7 | bestanden | 2 + 1 + 1 = 4 Viertelwerte in 4/4 nachgerechnet; DE/US/GB übereinstimmend. |
| knowledgeCards | `rhythm.l1.values.card-complete` | 7 | bestanden | Fehlender Wert aus Summen nachgerechnet (3½ bzw. 3¾ Viertel → ½ bzw. ¼). |
| knowledgeCards | `rhythm.l1.values.card-long` | 7 | bestanden | Ganze = 4, Halbe = 2, Viertel = 1 Schlag; Halbierung (MT21C 4.2, OMT rhythmicValues). Zeiten 2,667 s nachgerechnet. |
| knowledgeCards | `rhythm.l1.values.card-long-rests` | 7 | **nachbessern** | Lage der Pausen korrekt (ganze hängt an 4. Linie, halbe sitzt auf 3.). GB-Text verwendet „staff“ statt „stave“. |
| knowledgeCards | `rhythm.l1.values.card-shapes` | 7 | **nachbessern** | Kopf/Hals/Fähnchen korrekt (OMT rhythmicValues). US: zweimal „a eighth note“ statt „an eighth note“. |
| knowledgeCards | `rhythm.l1.values.card-short` | 7 | bestanden | 8 Achtel = 16 Sechzehntel = 1 Ganze nachgerechnet. Stil Z7: „eine Viertel-Viertel“. |
| knowledgeCards | `rhythm.l1.values.card-short-rests` | 7 | **nachbessern** | Werte korrekt (Summe 1). EN-Unterschrift beginnt klein (US/GB). Stil Z7 „Pausen werden nicht durch Balken verbunden“. |
| knowledgeCards | `rhythm.l1.values.card-silence` | 7 | bestanden | G r G r und G/2 r/2 = je ein 4/4-Takt nachgerechnet; Pausen tragen Dauer (OMT rhythmicValues). |
| lessons | `rhythm.l1.values.fill` | 7 | bestanden | Lektionstitel korrekt. |
| exerciseSets | `rhythm.l1.values.fill.exercises` | 7 | bestanden | Taktlücken: 800 Seeds, Summe + Antwort = 1, Antwort eindeutig. Taktstrichfragen korrekt, aber nur 2 Optionen (Hinweis 2 wirkungslos). Z5 als Hinweis bestätigt. |
| lessons | `rhythm.l1.values.notes` | 7 | bestanden | Lektionstitel korrekt. Z1 kein Fehler (Punktierung im Hinweis fachlich richtig, Vorgriff). |
| exerciseSets | `rhythm.l1.values.notes.exercises` | 7 | bestanden | Symbolfragen, Wissensfragen und ORDER (4 Werte, beide Richtungen) in 400 Seeds korrekt, ohne Punktierung. Stil: ORDER-Prompt nennt Punktierung (Z1). |
| lessons | `rhythm.l1.values.rests` | 7 | bestanden | Lektionstitel korrekt. Z1 kein Fehler (wie notes). |
| exerciseSets | `rhythm.l1.values.rests.exercises` | 7 | bestanden | Pausensymbole und MATCH (3 Paare) korrekt. Stil: „1/1 × ganze Note“ holprig, Großschreibung nach Gedankenstrich in MATCH-Hinweis 2. |
| skills | `rhythm.measure-fill` | 2 | bestanden | Titel korrekt. G3/G6 kein Fehler: gleiche Lektionsmenge und redundante Kante sind strukturell und dokumentiert. |
| skills | `rhythm.meter-simple` | 3 | bestanden | Titel „2/4, 3/4 und 4/4 mit Zählzeiten verbinden“ korrekt (MT21C 4.4; OMT meter: einfache Takte, unterer Wert = Grundschlag). |
| skills | `rhythm.note-values` | 3 | bestanden | Titel nennt nun Ganze bis Sechzehntel (frühere Graphbefund behoben). G6 kein Fehler. |
| skills | `rhythm.pulse` | 2 | bestanden | Titel korrekt. Zweites Mittel erbracht: MT21C 4.4 (Puls = Beat) plus Generatorprüfung (nur Viertel, 3/4 und 4/4, 72 BPM). |
| skills | `rhythm.read-basic` | 2 | bestanden | Titel korrekt. Zweites Mittel erbracht: Generatorprüfung (Viertel/Achtel/Pausen, keine Punktierung, Notenanfänge korrekt) und OMT rhythmicValues (Pausen). |
| skills | `rhythm.rests` | 3 | bestanden | Titel „Ganze bis Sechzehntelpausen den Notenwerten zuordnen“ deckt die Aufgaben (Sechzehntelpause enthalten). |
| skills | `rhythm.tempo` | 2 | bestanden | Titel korrekt. Zweites Mittel erbracht (MT21C: Tempo = Geschwindigkeit des Beats, bpm). Fehlender Nachfolger kein Fehler. |

## Befunde im Detail

### B1 – Kleiner Satzanfang im Englischen

- **Fehler, sprache-en-us/en-gb.** Betroffen: `pulse.card-rhythm`, `pulse.card-tempo`, `pulse.article`, `values.card-short-rests` und `values.article`.
- **Ursache:** Die EN-Texte setzen am Satzanfang den Glossarverweis ohne `_cap` ein. Beispiele: `pulseStart.rhythmBody` = „$t(glossary:rhythm_one) is …“; der Artikeltitel lautet „$t(glossary:pulse), $t(glossary:tempo) and …“.
- **Ergebnis:** „rhythm is the sequence …“, „tempo tells you …“, Titel „pulse, tempo and beat groups“, „pulse and rhythm have different roles …“, „tempo is the speed …“ sowie die Bildunterschrift „quarter rest, eighth rest and sixteenth rest, alternating with sounds“ (GB „crotchet rest …“).
- **Beleg:** Prüftexte pulse T12, T48, T150, T152, T153 und values T81. Alle übrigen Satzanfänge und Unterschriften der drei Einheiten beginnen groß; das belegt die Inkonsistenz.
- **Korrektur:** `_cap`-Schlüssel verwenden (vorhanden, glossary.ts 845–847).

### B2 – „A eighth note“ (US)

- **Fehler, sprache-en-us.** Betroffen: `values.card-shapes` und `values.article`.
- `valuesStart.shapesBody` en-US enthält „A $t(glossary:notes.eighth_one) has one flag“ und „… a $t(glossary:notes.eighth_one) and two …“. Das ergibt „A eighth note“ und „a eighth note“.
- GB ist korrekt, weil dort „A quaver“ entsteht.
- Fachlich ist der Text richtig: ganze Note ohne Hals und ungefüllt, Halbe ungefüllt mit Hals, Viertel gefüllt ohne Fähnchen, Achtel mit einem, Sechzehntel mit zwei Fähnchen; ein Balken ersetzt ein Fähnchen (O2, L2).

### B3 – „On the staff“ im en-GB-Text

- **Fehler, sprache-en-gb.** Betroffen: `values.card-long-rests` und `values.article`.
- In `valuesStart.longRestsBody` ist „On the staff“ fest eingetragen. Das Glossar verlangt für en-GB „stave“, und CLAUDE.md nennt staff/stave als US/UK-Paar. Korrektur: Glossarverweis verwenden.
- Fachlich stimmt die Karte: Die ganze Pause hängt an der 4. Linie von unten, die halbe sitzt auf der 3. Die ganze Pause kann auch einen vollen stillen Takt jeder Taktart bezeichnen. Beleg: L2 (Pausensymbole) und eigene Lagezählung; die Sonderfunktion wird nur genannt.

### B4 – Hinweis 2 verrät die Taktart-Lösung

- **Fehler, didaktisch.** Betroffen: `simple-meter.meter.exercises` und `simple-meter.count-in.exercises` (dort METER_IDENTIFY, Spezifikation 1).
- **Aufgabe:** METER_IDENTIFY fragt „Wie gliedert sich diese Taktart?“. Die Optionen lauten stets 2, 3 oder 4 „Grundschläge mit dem Wert Viertelnote“ (T29–T31).
- **Problem:**
  - Hinweis 2 sagt: „Gruppiere die Einheiten so: 1 + 1 + 1. Jede Gruppe bildet einen Grundschlag.“ (T33, T36, T39).
  - Damit nennt er die Zahl der Grundschläge, also die einzige Größe, in der sich die Optionen unterscheiden.
  - Hinweise 1–2 sind nach F11 zum Bestehen erlaubt. Die Aufgabe wird daher mit Hinweis 2 trivial.
- **Seeds:** 0–8 durchgesehen; in allen 400 Seeds unterscheiden sich die Optionen nur in der Schlagzahl.
- **Eigentliche Lösung:** Engine-Lösung, Erklärung (Hinweis 3) und Fehlerwiederholung sind fachlich korrekt. Sie wechseln die Taktart, und 2/4, 3/4 und 4/4 stimmen mit L4 und O1 überein.
- **Vorschlag:** Hinweis 2 für einfache Takte auf das Prinzip beschränken, etwa „Jede Viertel-Einheit ist hier ein eigener Grundschlag“. Die Gruppierung 3 + 3 bleibt für zusammengesetzte Takte informativ.

### B5 – „1 Notenanfänge“ / „1 note onsets“

- **Fehler, sprache-de/en-us/en-gb.** Betroffen: `simple-meter.read.exercises`.
- Der Hinweis „Dieser Takt enthält {{total}} Notenanfänge.“ hat keine Pluralbehandlung (`de.ts:1770`, `en-us.ts:1735`).
- In 61 von 400 Seeds der Mittipp-Spezifikation hat der Takt genau einen Notenanfang. Beispiel T151: „Dieser Takt enthält 1 Notenanfänge.“ / „This measure has 1 note onsets.“
- In `pulse.*` und `count-in` tritt dieser Fall nicht auf; dort gibt es in den Seeds 0–399 jeweils mindestens 2 Anschläge.
- Fachlich ist der Satz korrekt: Notenanfänge, Pausenstille und Zielzeiten wurden in allen 400 Seeds unabhängig nachgerechnet.

### Fachlich bestätigte Kernaussagen (je zwei Mittel)

- **Puls und Tempo:**
  - Puls = Beat; Tempo = Geschwindigkeit des Beats; bpm zählt Schläge pro Minute; 60 bpm = 1 s (L4).
  - Eigene Rechnung 60/BPM für alle genannten Tempi; die Klickzeiten der Hinweise (z. B. 0/833/1667/2500 ms bei 72 BPM) stimmen.
- **Zählgruppen und Betonung:**
  - Zweier-, Dreier- und Vierergruppen (L4, O1); Taktanfang metrisch stark (O3).
  - Die Inhalte vereinfachen auf „betonte 1, übrige unbetont“. In 4/4 wäre Zählzeit 3 mittelstark (O3). Das widerspricht den Inhalten nicht, weil sie nichts dazu behaupten.
- **Notenwerte und Pausen:**
  - Halbierungskette (L2, O2) und eigene Bruchrechnung: 8 Achtel = 16 Sechzehntel = 1 Ganze.
  - Jede Pause entspricht einem Notenwert (O2).
  - Punkt verlängert um die Hälfte (L3, O2, E1). Das betrifft nur Hinweistexte (Z1).
- **Taktangabe:**
  - Oben steht die Anzahl, unten die Einheit (L1); in einfachen Takten bezeichnet die untere Zahl den Schlagwert (O1).
  - „Die untere 4 ist kein Tempo“ ist korrekt.
- **Auftakt:**
  - Ein unvollständiger erster Takt vor dem ersten Taktstrich (E1: Auftakt = up-beat).
  - In 400 Seeds stimmt Ja/Nein mit der Dauer vor dem Taktstrich bei vollem zweitem Takt überein.
  - Karte: 1 Viertel in 3/4 und 2 Achtel = 1 Viertel in 4/4 sind Auftakte; 3 Viertel in 3/4 sind ein voller Takt.
  - US „pickup“ und GB „upbeat“ entsprechen dem Glossar.
- **Taktstrich und Schlussstrich:**
  - Der Taktstrich hat keine Dauer; der Schlussstrich besteht aus dünner und dicker Linie (E1 „Bar“; Karte).
  - 2 Takte 4/4 bei 90 BPM dauern 5,333 s.
- **Taktlücken:** In 800 Seeds (Noten- und Pausenvariante) ergeben Summe plus Antwort genau einen Takt, und die Antwort ist eindeutig. Die Antwort ist nie „ganze“; das ist korrekt, weil immer mindestens ein sichtbarer Wert vorhanden ist.

### Weitere Hinweise (bestanden mit Bemerkung)

- **Sprache, Pulseinheit:**
  - `pulse.card-strategy` (EN): „record again without a score“ ist mehrdeutig.
  - `pulse.tempo.exercises`:
    - DE-Hinweis 3 enthält zwei Doppelpunkte.
    - Optionen sind uneinheitlich groß geschrieben („Lower tempo“ / „tempo“).
  - `pulse.groups.exercises`:
    - EN-Optionen sind uneinheitlich groß geschrieben.
    - „beat group of four beats“ ist redundant.
- **Sprache, Taktarteinheit:**
  - `simple-meter.card-complete` (EN): „is no pickup“ ist wenig idiomatisch.
  - `simple-meter.card-rests` und der Artikel: DE-Unterschrift „Erste Achtelhälfte still“ ist missverständlich; EN „First half of the beat silent“ ist klar.
- **Aufgabengestaltung:**
  - `values.fill.exercises`: Die Taktstrichfrage hat nur 2 Optionen, Hinweis 2 bleibt wirkungslos.
  - `values.fill.exercises`, Z5 (Satzbild):
    - Halbe auf einer Nicht-Halbe-Position in 112 von 400 Seeds;
    - benachbarte Pausen in 211 von 400;
    - nur Pausen in 25 von 400.

    Das ist arithmetisch korrekt, satztechnisch aber unüblich (L5: Schläge sichtbar machen).
- **Z7 (Wortwahl):** „1/1 × ganze Note“, „Viertel-Viertel“, „Pausen werden nicht durch Balken verbunden“, Großbuchstabe nach Gedankenstrich im MATCH-Hinweis.

## Registerzweifel

| Zweifel | Datensatz | Urteil | Begründung |
|---|---|---|---|
| Zweites Inhaltsmittel steht aus: Pulsaufgaben und Takte | `rhythm.pulse` | kein Fehler | Generator (400 Seeds: nur Viertel, 3/4 und 4/4, 72 BPM) + L4 (Puls = Beat) als zweites Mittel. |
| Zweites Inhaltsmittel steht aus: Tempi und fehlende Nachfolger | `rhythm.tempo` | kein Fehler | 60/90/120 BPM → 1000/667/500 ms (Rechnung + L4). Die fehlende Nachfolgerkante ist unschädlich (G1). |
| Zweites Inhaltsmittel steht aus: Zählgruppen und Gewichtung von Zählzeit 3 | `rhythm.beat-group` | kein Fehler | Gruppen 2/3/4 (O1, Generator). Zählzeit 3 in 4/4 ist laut O3 mittelstark; die Inhalte sagen dazu nichts Falsches. Für Stufe 2 notieren. |
| Zweites Inhaltsmittel steht aus: Pausen und Voraussetzungen | `rhythm.read-basic` | kein Fehler | Generator (Viertel/Achtel/Pausen, keine Punktierung, Notenanfänge korrekt) + O2 (Pausen). Die Kanten `meter-simple` und `rests` sind plausibel. |
| G6 redundante Kante | `rhythm.note-values` | kein Fehler | Strukturell, unschädlich. |
| G3 gleiche Lektionsmenge, G6 redundante Kante | `rhythm.measure-fill` | kein Fehler | Strukturell, dokumentiert. |
| Aufgabenlücken (Wiederholungszeichen), G3 | `rhythm.barlines` | kein Fehler | Der Titel verspricht seit Katalog 17 keine Wiederholungszeichen mehr; G3 ist strukturell. |
| Z1 Vorgriff Punktierung/zusammengesetzte Takte | `values.notes`, `values.rests`, `simple-meter.meter` | kein Fehler | Die Aussagen sind fachlich richtig (L3, L4, O2); nur didaktischer Vorgriff. |
| Z2 metrische Gewichtung der 1 | `simple-meter.card-three` | kein Fehler | Der Satz betrifft geschriebene Akzente und ist korrekt. Ergänzung „metrischer Schwerpunkt“ empfohlen (O3). |
| Z3 Schlusstakt-Ergänzung, „upbeat“ | `simple-meter.card-pickup` | kein Fehler | Es wird nichts Falsches behauptet. E1 belegt Auftakt = up-beat, GB „upbeat“ ist also korrekt. Die Konvention zum verkürzten Schlusstakt ist mangels erreichbarer Quelle nicht belegt (siehe Offene Punkte). |
| Z4 Zählsilbe ohne Anführungszeichen | `simple-meter.card-read` | kein Fehler | Stilfrage; Anführungszeichen wie in card-rests empfohlen. |
| Z6 Schlussstrich vs. Doppelstrich | `values.card-barlines` (auch Artikel) | kein Fehler | „Ende eines Stücks oder abgeschlossenen Abschnitts“ ist vertretbar. E1 zeigt, dass auch der Doppelstrich historisch das Ende markieren kann; der Doppelstrich wird hier nicht gelehrt. Präzisierung „Stück oder Satz“ empfohlen. |

Bilanz: 12 Registerzweifel beurteilt; 12 sind kein Fehler, keiner wurde bestätigt, keiner bleibt offen. Z5 und Z7 stehen nicht im Register meiner Datensätze; beide sind oben als Hinweis bestätigt.

## Offene Punkte

- Wikipedia (de/en) war nicht erreichbar (HTTP 429). Für die Konvention „verkürzter Schlusstakt nach Auftakt“ (Z3) und die moderne Abgrenzung Doppelstrich/Schlussstrich (Z6) gibt es deshalb keinen zweiten aktuellen Literaturbeleg; E1 ist eine historische Quelle von 1905.
- Mit den erreichbaren Quellen habe ich keine eigene Primärstelle zu „anacrusis“ gefunden: MT21C behandelt den Auftakt nicht, und OMT hat für diesen Commit keine eigene Datei.
- Hörbeispiele, Klickbetonung und Audio-Latenz wurden nicht geprüft (Klang ausgenommen). Toleranzen ±160 ms und ±120 ms wurden nur rechnerisch gegen 40 % des kleinsten Einsatzabstands geprüft, nicht an Geräten.
- Notenbilder wurden nicht gesichtet (Notation ausgenommen). Geprüft wurden die Score-Quellen der Karten sowie die Taktlücken-Ereignisse als Daten.
