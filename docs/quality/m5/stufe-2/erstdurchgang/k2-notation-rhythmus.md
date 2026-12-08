# M5 Stufe 2: Erstdurchgang nach K2 (Notation und Rhythmus)

- **Durchgang:** `erst`
- **Prüfkennung:** `claude-code`
- **Datum:** 08.12.2026
- **Grundlage:** `main@2c5b5c8`, Katalog 35. Die Korrekturen N1–N7 und R1–R9 kamen mit #199 nach `main`, die technische Vorbereitung mit #203 ([Übergabe](../k2-vorbereitung.md), [Klassen der Zeilen](../k2-nachpruefung.md)).
- **Umfang:** die 40 Zeilen der Klassen A und B aus dem K2-Teilbogen. Die Prüfwerte sind gegen den frisch erzeugten Stufe-2-Bogen abgeglichen; alle 40 stimmen überein.

| Ergebnis | Zeilen |
| --- | ---: |
| bestanden | 40 |
| nachbessern | 0 |

Alle 40 Zeilen werden `in_pruefung`, nicht `freigegeben`. Für eine Freigabe fehlt nach ADR 0087 der Zweitdurchgang mit einer anderen Kennung als `claude-code`.

| Paket | Klasse A | Klasse B | Zusammen |
| --- | ---: | ---: | ---: |
| Notation | 15 | 2 (`clefs-registers.bass`, `spelling.practice`) | 17 |
| Rhythmus | 22 | 1 (`subdivision.apply`) | 23 |

Klasse A sind die Zeilen, deren letzter Erstdurchgang `nachbessern` war. Klasse B sind die drei Lektionen, die bestanden hatten und deren Prüfwert sich nur über die korrigierten Einführungskarten geändert hat (N1/N4, N3, R1). Die sieben C-Zeilen aus `aural.l2.rhythm-detail` gehören zum offenen Prüfpaket Gehörbildung und sind hier nicht eingetragen.

## 1. Methode

- Texte in DE, en-US und en-GB in der Vergleichsmappe und im Katalog gelesen. Jeder Befund aus den Berichten [Notation](notation.md) und [Rhythmus](rhythmus.md) wurde an der genannten Stelle nachgesehen. Zusätzlich wurde mit einem Skript geprüft, dass die beanstandeten Wortlaute in der jeweiligen Sprachfassung nicht mehr vorkommen.
- Aufgaben aus den 64 Seeds der Prüfmappe unabhängig von der App-Bewertung nachgerechnet, jeweils Erst- und Wiederholungsaufgabe. Grundlage sind die Quellen der Aufgaben (Notenbild beziehungsweise Aufgabentext), nicht die gespeicherten Antwortfelder.
- Taktmitte im 4/4-Takt mit eigener Regel geprüft (Abschnitt 3) und das Codex-Werkzeug `k2-audit.mjs` mit korrigierter Regel erneut ausgeführt.
- Klangmessungen aus der K2-Vorbereitung ausgewertet (3.430 Aufnahmen, `klangbefunde-k2.tsv`). Neue Markierungen gegenüber dem ersten Durchgang wurden einzeln nachgesehen.

## 2. Ergebnis der Nachrechnung

| Prüfung | Umfang | Abweichungen |
| --- | ---: | ---: |
| Rhythmus: Dauer-, Synkopen- und Bindungsfragen (eigenes Orakel aus der Notenquelle) | 640 | 0 |
| Rhythmus: Mittippen (Einsätze aus dem Notenbild) | 256 | 0 |
| Rhythmus: Taktart (Zahl und Wert der Grundschläge) | 128 | 0 |
| Notation `grand`: Taste aus der einzigen Note im großen System, Bereich und Tastenausschnitt | 256 | 0 |
| Notation `spelling.apply`: Zieltonhöhe aus dem deutschen Aufgabentext (eigene Helmholtz-Umkehrung), leeres Notenbild | 128 | 0 |
| Notation `names` (N6): Schlüssel des Lösungsbildes, unter C4 Bass-, sonst Violinschlüssel | 256 | 0 |
| Taktmitte im 4/4 nach belegter Regel: Aufgabenbilder Rhythmus | 1.024 | 0 |
| Taktmitte im 4/4 nach belegter Regel: Kartenpartituren Rhythmus | 18 | 0 |
| `k2-audit.mjs` mit korrigierter Regel (1.536 Aufgaben, 34 Kartenpartituren, Sprachprüfung) | – | 0 |

In `spelling.apply` haben 3 von 64 Wiederholungsaufgaben dieselbe Zieltonhöhe wie die Erstaufgabe (Seeds 8, 19, 60). Sie stehen aber im anderen Schlüssel (Violin → Bass) und verlangen damit eine andere Position im System. Die Spezifikation ist seit dem ersten Durchgang unverändert. Kein Befund.

## 3. Befunde aus dem ersten Durchgang

| Nr. | Stand | Nachgesehen |
| --- | --- | --- |
| N1 | behoben | „des Bassschlüssels“ |
| N2 | behoben | en-US „practice“, en-GB behält „practise“ |
| N3 | behoben | en-US „color“, en-GB behält „colour“ |
| N4 | behoben | keine Reihenfolgezusage mehr in `middleBody` und `scienceBody` |
| N5 | behoben | en-GB-Fassungen von `question_NOTE_PLACE`, `grandStaffHint1/2` und `grandStaffDescription` mit „stave“ und „whole-bar rest“ |
| N6 | behoben | Lösungsbild C3–B3 im Bassschlüssel, ab C4 im Violinschlüssel (256 Aufgaben) |
| N7 | behoben | `layoutGrandStaff` zeichnet die SMuFL-Glyphe `brace` |
| R1 | behoben | en-GB „dotted minim“, „three quarters of one crotchet value“, „explicitly measure duration“, „three semiquavers to one“, „Crotchet plus quaver“, Taktart über `$t(glossary:meter)`, „Bar lines and syncopation“ |
| R2 | behoben | „A quaver“; die Sprachprüfung erkennt jetzt „an“ vor Konsonant |
| R3 | behoben | Mit `rhythmNotation: visible-beats` (nur in den drei `dotted-tied`-Sätzen) zeigen Pausen die Zählzeit 3; Karte `card-compare` jetzt `G4/4. r/8 A4/4~ A4/8 r/8`. Ältere Spezifikationen ohne den Parameter behalten ihre Quellen. |
| R4 | behoben | Ganze Zahlen ohne „/1“; die Antwort-IDs `quarters:n/d` bleiben gleich |
| R5 | behoben | neun Synkopenquellen (vier ja, fünf nein), Tonhöhe aus dem Pool, Erklärung zur Stelle im Beispiel |
| R7 | behoben | vier Antwortmöglichkeiten, darunter „6 Grundschläge, Achtel“ |
| R9 | behoben | „Versetzungszeichen“ und „accidental“; die Bildunterschrift der Synkopenkarte ohne „Achtelhälfte“ |

R6 und R8 waren Hinweise ohne Fehlerstatus und bleiben es.

## 4. Taktmitte im 4/4: Korrektur der Prüfregel

Die Vorbereitung meldete 130 verdeckte Taktmitten: 128 Triolendaueraufgaben (64 Seeds, Erst- und Wiederholungsaufgabe) und die Karten `card-eighth` (`G4/8. G4/16 G4/2.`) und `card-three` (Triolenachtel, dann `G4/2.`). In allen Fällen beginnt eine ungebundene punktierte Halbe auf Zählzeit 2. Das ist übliche Notation, kein Fehler:

- Jon Newton, Portland State University, „Basic Materials I – Notes, Rests & Beaming in Common Time“: „Half notes are allowed on beats 1, 2, and 3“ und „Dotted half notes are allowed on beats 1 and 2“. https://web.pdx.edu/~jnewton/assignments/bas_mat_assignments/common_time_guidelines.pdf
- Wake Forest University, Kapitel „Notation of Rhythm“ (ohne Autorangabe): Abb. I-17a zieht Viertel plus punktierte Halbe der gebundenen Schreibweise vor, Abb. I-19a akzeptiert Viertel–Halbe–Viertel. Für Pausen gilt dagegen: „Rests should never obscure the strong third beat in quadruple meter.“ https://users.wfu.edu/carter/chapter1.html

Die Regel in `auditBarMiddle` (`tools/content-review/stage-two-oracle.mjs`) lautet jetzt:

- Pausen dürfen Zählzeit 3 nicht überdecken, außer der Ganztaktpause.
- Ungebundene Noten dürfen Zählzeit 3 überdecken, wenn sie auf Zählzeit 1 oder 2 beginnen. Später beginnende Noten müssen die Mitte durch eine Bindung zeigen.

Ein Regressionstest in `tools/content-review/pack.test.mjs` prüft beide Seiten: punktierte Halbe nach Viertel oder Triole, Halbe auf Zählzeit 2 und Ganztaktpause sind zulässig; Pausen ab 2 oder 2+ über die Mitte und eine ungebundene Viertel ab 2+ werden gemeldet. Mit der alten Regel scheitert der Test. Mit der neuen meldet `k2-audit.mjs` 0 statt 130 Stellen.

Der R3-Befund bleibt richtig: Er betraf Pausen über der Taktmitte und eine Viertel auf 2+. Beides meldet auch die neue Regel.

## 5. Klang

| Messbefund | Datensätze dieser Zeilen | Beurteilung |
| --- | --- | --- |
| `stille` (230) | `clefs-registers.grand.exercises` | unverändert gegenüber dem ersten Durchgang: natürliches Abklingen der gehaltenen Zieltaste unter der Detektorschwelle |
| `nachklang` (111) | `dotted-tied.foundation` (30), `subdivision.practice` (47), `subdivision.apply` (34) | höchstens 3 ms über der Grenze in notierten Pausen, unhörbar. In `subdivision.practice` sind durch die neuen Antwortmöglichkeiten 4 Markierungen neu, 6 entfallen, 3 verschoben. |
| `einsatz-fehlt` (21 neu) | `dotted-tied.apply.exercises` (Erklärungsklang der Synkopenquellen) | Alle 21 liegen auf getrennt notierten Wiederanschlägen derselben Tonhöhe (F4). Nachgemessen in Seed 14 (Erstaufgabe) sowie Seed 3 und 12 (Wiederholung): Pegelanstieg von +4,6 bis +4,7 dB an den notierten Zeitpunkten, also vorhanden, aber unter der Detektorschwelle. Bei gebundenen Tönen erscheint kein zusätzlicher Einsatz. |
| `einsatz-fehlt` (übrige) | `subdivision.foundation.exercises` (240), Rhythmuskarten und -artikel | unverändert gegenüber dem ersten Durchgang: schnelle Wiederanschläge derselben Taste |

Ob schnelle Wiederanschläge derselben Tonhöhe auf echten Lautsprechern getrennt hörbar sind, bleibt auf der M6-Hörliste. Gehört wurde nichts.

## 6. Hinweise ohne Fehlerstatus

- **Mischpläne:** Die eingestreuten Wiederholungsfragen in den festen Mischplänen von 14 Lektionen stehen nicht im Prüfwert dieser Lektionen. Sie sind nur mittelbar über ihre eigenen Übungssätze gebunden. Das sollte bei der Annahme von ADR 0087 ausdrücklich festgehalten werden.
- **Außerhalb dieses Umfangs:** Die Stufe-1-Karte `rhythm.l1.simple-meter.card-rests` verwendet in DE weiterhin „Erste Achtelhälfte still …“ (`simpleMeterStart.restsEighthCaption`), en-US/en-GB „First half of the beat silent …“. Der Ausdruck ist ungewöhnlich (vgl. R9) und eher ungenau, weil die stille Achtel die erste Hälfte des Schlags ist. Kandidat für die nächste Stufe-1-Nacharbeit, kein Eintrag in diesem Durchgang.
- Durch #199 haben sich außerhalb des Bogens fünf Stufe-4-Datensätze geändert (`rhythm.l4.complex.*`). Sie gehören nicht zu Stufe 2.

## 7. Grenzen

- Kein menschliches Hören, keine Geräte, keine Screenreader. Die Schriftdarstellung ist nur in Chromium geprüft.
- Literatur zur Taktmitte: zwei Online-Lehrtexte (oben). Elaine Gould, *Behind Bars*, wurde nicht im Primärtext eingesehen, deutschsprachige Lehrwerke ebenfalls nicht.
- Die Rhythmusorakel und die Taktmittenregel sind eigene Skripte; sie verwenden für die Stichproben `sampleExercise` und `formatScore` aus dem Repository. Die Notationsprüfungen lesen die Partitur- und Tonhöhendaten der Aufgaben direkt.
- Die Lektionen erben das Ergebnis ihres Übungssatzes und ihrer Einführungskarten; ihre Titel wurden in drei Sprachen gelesen.
- Der Zweitdurchgang braucht eine andere Kennung als `claude-code` und muss auf dem dann aktuellen Prüfwert erfolgen.
