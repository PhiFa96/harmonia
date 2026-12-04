# M5-Fachprüfung Stufe 1 – Erstdurchgang, Bereich Gehörbildung

- **Bereich:** gehoer
- **Einheiten:** `aural.l1.pulse-rhythm`, `aural.l1.pitch-intervals` (40 Datensätze)
- **Datum:** 2026-12-04
- **Prüfbereiche:** fachlich, sprache-de, sprache-en-us, sprache-en-gb (Notation und Klang nicht bewertet)
- **Grundlage:** kompakte Prüftexte `m5s1d/aural.l1.*.txt`, Original-HTML der Prüfmappe, Katalog `packages/content/src/catalogue.json`, `packages/exercises/src/listening.ts`, `feedback.ts`, i18n-Nachrichten, Vorprüfung `docs/quality/fachpruefung-stufe-1/aural.md`

## Verwendete Mittel

| Kürzel | Mittel |
|---|---|
| M1 | Eigene Rechnung unabhängig von `listeningAnswer`: Bruchzerlegung der sechs Quellrhythmen aus den Quelltexten (Achtelraster), eigene MIDI-Tabelle (Stammton + Halbton), eigene Intervalltabelle (Stammtonzahl : Halbtonzahl → m3/M3/P4/P5). |
| M2 | Engine: `generateExercise`, `lessonReviewItem` (Fehlerwiederholung), `expectedAnswer`, `exerciseHints`/`hintText`, `scoreTimeline`. Läufe: 64 Seeds je Spezifikation (wie Prüfmappe) für alle Prüfungen der Texte/Hinweise; 2000 Seeds (Erstaufgabe + Wiederholung) für die fünf Hörformen; 300 Seeds für Intervall- und Singaufgaben. |
| M3 | `tonal` (packages/theory/node_modules) als Orakel für Intervallnamen. |
| M4 | Literatur: mt21c (Music Theory for the 21st-Century Classroom), Abschnitt 5.2 „How to Identify Perfect, Major, and Minor Intervals“ (Halbtontabelle m3=3, M3=4, P4=5, P5=7), https://musictheory.pugetsound.edu/mt21c/HowToIdentifyIntervals.html; Abschnitt 4.4 „Meter“ (Beat = Puls, Takt = measure/bar, Metrum = Schläge je Takt), https://musictheory.pugetsound.edu/mt21c/meter.html; Sekundärbeleg en.wikipedia „Rest (music)“ (Pause = definierte Stille). Literatur zur subjektiven Rhythmisierung nur aus der Vorprüfung übernommen, nicht neu gelesen. |
| M5 | Code-Lektüre: `apps/mobile/src/exercises/play-listening.ts`, `packages/content/src/learning-path.ts`, `curriculum.test.ts`. |

Skripte (nur Scratchpad): `gh/run/check.ts`, `gh/run/own.ts`, `gh/run/iv.ts`.

## Ergebnis je Datensatz

38 bestanden, 2 nachbessern.

| kind | id | v | Ergebnis | Kurzbefund |
|---|---|---|---|---|
| knowledgeArticles | `aural.l1.pitch-intervals.article` | 11 | bestanden | Textgleich mit den neun Karten; alle Beispiele geprüft (MIDI eigene Tabelle + tonal). Z5 ist behoben („Both are thirds“). |
| knowledgeCards | `aural.l1.pitch-intervals.card-changed-note` | 11 | bestanden | A F G A G / B F A A G: nur Platz 2 weicht ab. Z3 kein Fehler („in diesen Beispielen“ betrifft die Karte; „jeden Platz der Reihe nach vergleichen“); Zusatz zu variabler Position empfohlen. |
| knowledgeCards | `aural.l1.pitch-intervals.card-fourth-fifth` | 11 | bestanden | E4–A4 = 4 Stammtöne/5 HT = P4; E4–B4 = 5/7 = P5 (eigene Tabelle, tonal, mt21c 5.2). h¹/B4 richtig lokalisiert. |
| knowledgeCards | `aural.l1.pitch-intervals.card-higher` | 11 | bestanden | F4 (65) → A4 (69) höher; Aussagen zu Lautstärke/Dauer/absolutem Gehör korrekt. |
| knowledgeCards | `aural.l1.pitch-intervals.card-interval-choice` | 11 | bestanden | G4–B4 = 3/4 = M3 korrekt; „aufwärts, natürliche Töne, neuer Klang bei Wiederholung“ stimmt (Generator). |
| knowledgeCards | `aural.l1.pitch-intervals.card-lower` | 11 | bestanden | A4 → F4 tiefer korrekt; verborgenes Notenbild vor dem Prüfen stimmt. |
| knowledgeCards | `aural.l1.pitch-intervals.card-memory` | 11 | bestanden | G4 E4 F4 G4 = Anfang g¹, Mitte e¹–f¹, Ende g¹ korrekt. |
| knowledgeCards | `aural.l1.pitch-intervals.card-repeat` | 11 | bestanden | F4/2 F4/2: zwei Einsätze ohne Haltebogen; korrekt. |
| knowledgeCards | `aural.l1.pitch-intervals.card-same` | 11 | bestanden | A = B = F G A G; Definition „gleich“ (Tonhöhen, Reihenfolge, Dauern) entspricht Engine (soundKey mit MIDI). |
| knowledgeCards | `aural.l1.pitch-intervals.card-thirds` | 11 | bestanden | E4–G4 = 3 HT = m3, F4–A4 = 4 HT = M3 (eigene Tabelle, tonal, mt21c 5.2). Z5 behoben: US/GB „Both are thirds“. |
| exerciseSets | `aural.l1.pitch-intervals.direction.exercises` | 11 | bestanden | Richtung = Vorzeichen der MIDI-Differenz: 0 Abweichungen (eigene Rechnung, 4000 Items); kleinster Abstand 1 HT; Wiederholung wechselt Antwort; H1–H2 ohne Lösung. |
| lessons | `aural.l1.pitch-intervals.direction` | 11 | bestanden | Titel/Karten korrekt. Z6 kein Sachfehler (Hörschwierigkeit offen); Z7 kein Fehler, Verbesserung empfohlen. |
| exerciseSets | `aural.l1.pitch-intervals.intervals.exercises` | 14 | nachbessern | Hinweis 2 nennt die Halbtonzahl und macht die Hörfrage mit der Karte ohne Hören lösbar (Z1). EN-Erklärung „The interval is major third.“ ohne Artikel. |
| lessons | `aural.l1.pitch-intervals.intervals` | 14 | bestanden | Titel und Kartenfolge korrekt. Z1 trifft zu, der Fehler sitzt aber im Hinweis 2 des Übungssatzes (dort nachbessern). |
| exerciseSets | `aural.l1.pitch-intervals.melodies.exercises` | 11 | bestanden | Gleich/verschieden nach MIDI-Folge: 0 Abweichungen (eigene Rechnung, 2000 Seeds), stets höchstens eine Änderung; Wiederholung wechselt Antwort; H1–H2 ohne Lösung. |
| lessons | `aural.l1.pitch-intervals.melodies` | 11 | bestanden | Titel/Karten korrekt. Z3 kein Fehler; Z6/Hörbarkeit kleiner Unterschiede kein Sachfehler, offen für Geräte-/Betatest. |
| units | `aural.l1.pitch-intervals` | 2 | bestanden | Titel korrekt; Lektionsfolge direction → melodies → intervals schlüssig. Fehler liegen im Übungssatz intervals und in den Fähigkeitsvoraussetzungen. |
| knowledgeArticles | `aural.l1.pulse-rhythm.article` | 11 | bestanden | Textgleich mit den neun Karten (gleiche Textnummern); Beispiele wie Karten geprüft. Hinweise der Karten card-steady/card-values gelten hier mit. |
| knowledgeCards | `aural.l1.pulse-rhythm.card-changed` | 11 | bestanden | A: Achtel bei 0/½ (Zählzeit 1), B: bei 1/1½ (Zählzeit 2); je 5 Einsätze, 4/4 voll. Glossar US/GB korrekt. |
| knowledgeCards | `aural.l1.pulse-rhythm.card-compare` | 11 | bestanden | A = B = G4/4 G4/8 G4/8 G4/4 G4/4; zweite Zählzeit geteilt, Bildunterschriften stimmen. |
| knowledgeCards | `aural.l1.pulse-rhythm.card-group-start` | 11 | bestanden | Zählregel 1–2–3–4 korrekt. Z2 kein Fehler: Lautstärke/Höhe ausdrücklich auf das Kartenbeispiel („hier“) bezogen; die Aufgabe nennt selbst den höheren Startklang. |
| knowledgeCards | `aural.l1.pulse-rhythm.card-match` | 11 | bestanden | G4/4 G4/4 G4/8 G4/8 G4/4: Achtel bei Zählzeit 3 und 3½; Aussage „genau ein vollständiger Takt, drei verschiedene Rhythmen“ stimmt mit Generator. |
| knowledgeCards | `aural.l1.pulse-rhythm.card-pulse-rhythm` | 11 | bestanden | Vier Viertel bzw. Achtelpaar auf Zählzeit 1 korrekt beschrieben; Puls = Schlag nach mt21c 4.4. |
| knowledgeCards | `aural.l1.pulse-rhythm.card-rest-choice` | 11 | bestanden | G4/4 r/8 G4/8…: Achtelpause nach erster Viertel korrekt; alle sechs Generator-Rhythmen beginnen mit Ton, ohne Punktierung/Vorzeichen. Z4: fachlich kein Fehler, Hörbarkeit offen. |
| knowledgeCards | `aural.l1.pulse-rhythm.card-silence` | 11 | bestanden | Viertelpause von Zählzeit 3 bis 4 (Einsätze 0, ½, 1, 3); Pause = notierte Stille (Wikipedia „Rest (music)“). Korrekt. |
| knowledgeCards | `aural.l1.pulse-rhythm.card-steady` | 11 | bestanden | 2/4- und 3/4-Gruppen korrekt; Puls als regelmäßiger Schlag (mt21c 4.4). Z2 kein Fehler. |
| knowledgeCards | `aural.l1.pulse-rhythm.card-values` | 11 | bestanden | Viertel = ein Pulsschlag, zwei Achtel teilen ihn; Summe 8/8. Glossar US/GB korrekt. |
| exerciseSets | `aural.l1.pulse-rhythm.choice.exercises` | 11 | bestanden | 64 Seeds + Wiederholung: Engine-Lösung = eigene Bruchrechnung der 6 Quellrhythmen (0 Abweichungen, 2000 Seeds); drei Kandidaten stets paarweise verschieden; H1–H2 allgemein, verraten nichts. |
| lessons | `aural.l1.pulse-rhythm.choice` | 11 | bestanden | Titel und Kartenfolge (match, values, rest-choice) schlüssig. Z4 fachlich kein Fehler; Lücken-Hörbarkeit offen (Klang nicht bewertet). |
| exerciseSets | `aural.l1.pulse-rhythm.compare.exercises` | 11 | bestanden | Gleich/verschieden nach Einsatz+Dauer: 0 Abweichungen eigene Rechnung (2000 Seeds); Wiederholung wechselt stets Antwort; Trennpause 0,75 s gehört nicht zum Takt; H1–H2 ohne Lösung. |
| lessons | `aural.l1.pulse-rhythm.compare` | 11 | bestanden | Titel und Karten compare/changed/silence fachlich korrekt und aufeinander aufbauend. |
| exerciseSets | `aural.l1.pulse-rhythm.pulse.exercises` | 11 | bestanden | Gruppengröße = Zahl der Töne bis zum nächsten C6 (MIDI 84), Taktangabe n/4: 0 Abweichungen; Wiederholung wechselt Antwort. H1–H2 verraten nichts. |
| lessons | `aural.l1.pulse-rhythm.pulse` | 11 | bestanden | Titel/Karten passen. Z2 kein Fehler; Z7 kein Fehler (Hinweis 2 sachlich richtig, aber unspezifisch – Verbesserung empfohlen). |
| units | `aural.l1.pulse-rhythm` | 2 | bestanden | Titel DE/US/GB korrekt; drei Lektionen pulse/compare/choice in fachlich schlüssiger Folge. |
| skills | `aural.pitch-direction` | 3 | bestanden | Titel korrekt; Wurzel ohne Voraussetzung sachgerecht. Zweites Mittel nachgeholt (eigene MIDI-Rechnung 4000 Items + Engine). |
| skills | `aural.pulse` | 3 | bestanden | Titel DE/US/GB korrekt; Wurzelfähigkeit ohne Notationsvoraussetzung vertretbar (Gruppen per Tonhöhenakzent). |
| skills | `aural.rhythm-choice-basic` | 3 | bestanden | Titel nennt Viertel/Achtel/Pausen wie die sechs Quellrhythmen; Kanten same-different-rhythm und rhythm.read-basic sachgerecht. US quarter/eighth, GB crotchet/quaver. |
| skills | `aural.same-different-melody` | 2 | bestanden | Titel korrekt, Kante pitch-direction plausibel. Zweites Mittel nachgeholt: höchstens eine Tonänderung in 2000 Fällen (eigene Rechnung). |
| skills | `aural.same-different-rhythm` | 2 | bestanden | Titel korrekt; Kante aural.pulse plausibel. |
| skills | `aural.third-fourth-fifth` | 2 | nachbessern | Titel korrekt, aber Voraussetzungen unvollständig: Inhalte setzen Halbton, Stammtonzählung und Notenlesen voraus; Einheit ist ohne Intervall-/Notationseinheiten offen. |

## Befunde im Detail

### B1 – Hinweis 2 verrät die Hörintervall-Lösung (Fehler, `aural.l1.pitch-intervals.intervals.exercises`)

- Hinweis 2 aller drei `INTERVAL_IDENTIFY_AURAL`-Spezifikationen lautet „Der Klangabstand beträgt *n* Halbtöne“ (US „*n* half steps“, GB „*n* semitones“; Schlüssel `intervalHint2`, für visuelle und Hörintervalle gemeinsam).
- Die Einführungskarten derselben Lektion nennen m3 = 3, M3 = 4, P4 = 5, P5 = 7 Halbtöne. Mit Hinweis 2 ist die Antwort ohne Hören eindeutig (die angebotenen Optionen haben stets verschiedene Halbtonzahlen).
- Beleg M2: In 64 Seeds × 3 Sprachen enthalten 192/192 Hinweis-2-Texte je Spezifikation eine Halbtonzahl; Hinweis 1 und alle `LISTENING_CHOICE`-Hinweise 1–2 enthalten keine (0 Treffer).
- Beleg M1/M4: Halbtonzahlen eigene Tabelle = mt21c 5.2 Tabelle.
- Hinweise 1–2 zählen nach F11 für die 80-%-Erstversuchsregel. Damit ist das Hörziel der Lektion umgehbar → didaktisch wirkungslose Aufgabe im Sinne des Auftrags.
- Vorschlag: Für `INTERVAL_IDENTIFY_AURAL` einen hörbezogenen Hinweis 2 verwenden (z. B. „Singe den ersten Ton innerlich nach und vergleiche den Sprung mit den Kartenbeispielen“); Halbtonzahl erst in Hinweis 3.

### B2 – Fehlender Artikel in der englischen Intervallerklärung (Fehler, en-US/en-GB, gleicher Satz)

- Hinweis 3 und Rückmeldung: „F4 → A4 spans 3 letter names, counting both end notes, and 4 half steps in pitch. The interval is major third.“
- Quelle `en-us.ts` `intervalExplanation`: „… The interval is {{answer}}.“ mit `answer` = „major third“ → richtig „The interval is a major third.“ (bzw. „a perfect fourth“). en-GB übernimmt den Satz.
- Der Satz ist generisch und betrifft vermutlich auch visuelle Intervallaufgaben anderer Bereiche.

### B3 – Unvollständige Voraussetzungen von `aural.third-fourth-fifth` (Fehler)

- Einzige Voraussetzung: `aural.pitch-direction`. `learning-path.ts` schaltet `aural.l1.pitch-intervals` damit ohne Intervall- und Notationseinheiten frei (Einheitenkanten nur über Skill-Voraussetzungen; `curriculum.test.ts` hält „nur aural.*“ fest).
- Inhalte setzen voraus: Halbtonbegriff (card-thirds, card-fourth-fifth, Hinweise 2–3), Stammtonzählung „einschließlich beider Töne“ (Hinweis 3, SING_INTERVAL-Hinweis 1) und Notenlesen im Violinschlüssel (SIGHT_SING „Singe die notierte Tonhöhe“). Keine Karte der Einheit führt diese Begriffe ein.
- Analog hat `aural.rhythm-choice-basic` die Kante zu `rhythm.read-basic`.
- Vorschlag (wie Vorprüfung, Entscheidung Produkt/Autor): Kanten `interval.generic-size` und `interval.semitone-distance` (und für SIGHT_SING eine Notenlese-Fähigkeit) ergänzen und den Test anpassen, oder Halbton/Intervallnamen auf den Karten selbst einführen und SIGHT_SING aus der Lektion nehmen.

### Bestätigte Engine-Lösungen (alle Hörformen ohne Befund)

| Form | Prüfung | Ergebnis |
|---|---|---|
| pulse | Gruppengröße = Töne bis zum nächsten C6 (MIDI 84), sonst G5 (79), beide Gruppen identisch, Taktangabe n/4 | 0 Abweichungen (2000 Seeds × 2); Verteilung 2/3/4 ausgeglichen; Wiederholung wechselt immer die Antwort |
| rhythm-compare | eigene Achtelzerlegung der sechs Quellrhythmen (je 8 Achtel, sechs verschiedene Einsatzmuster) gegen Engine | 0 Abweichungen; Wiederholung wechselt immer die Antwort |
| rhythm-choice | drei Kandidaten paarweise verschieden, genau einer passt | 0 Abweichungen, 0 Doppelungen |
| pitch-direction | Vorzeichen der eigenen MIDI-Differenz | 0 Abweichungen; Abstände 0–9 Halbtöne, kleinster ≠ 0: 1 |
| melody-compare | eigene MIDI-Folgen, höchstens eine Änderung | 0 Abweichungen; Änderung an Platz 1–4 je ca. 25 % |
| INTERVAL_IDENTIFY_AURAL | eigene Tabelle + `tonal` + Engine, natürliche Töne, MIDI 64–77, aufwärts | 0 Abweichungen (300 Seeds × 2 × 3 Spezifikationen); 16 Tonpaare |
| SING_INTERVAL / SIGHT_SING | Zielton = Startton + Intervall (eigene MIDI-Rechnung), `voice:<MIDI×100>` | 0 Abweichungen |

Die Notenlisten der Prüfmappe stimmen mit diesen Quellen überein (Stichprobe aller acht Seeds je Satz, z. B. choice Seed 1: Einsätze 0/1½/2/3 Schläge = `G4/4 r/8 G4/8 G4/4 G4/4`).

### Sprachen

- Glossar US/GB korrekt: quarter note/crotchet, eighth note/quaver, measure/bar, half step/semitone, Practice/Practise (Verb, GB), Recognize/Recognise. Deutsche Tonnamen mit Helmholtz-Oktaven (h¹ = B4) korrekt.
- Stilhinweise ohne Fehlerwertung: card-steady (DE „zählen alle Schläge derselben Gruppe“), card-values („denselben vollständigen Vier-Viertel-Takt“), card-lower (DE „Stelle dir keine leisere Lautstärke als tiefere Tonhöhe vor“), card-pulse-rhythm (EN Satzbau), SING_INTERVAL-Frage (DE „das Intervall reine Quarte“).

## Registerzweifel

| Zweifel | betrifft | Urteil | Begründung |
|---|---|---|---|
| Z1 Halbtonzahl in Hinweis 2 | intervals, intervals.exercises | **bestätigt** | Siehe B1. Fehler sitzt im Übungssatz; die Lektion selbst (Titel, Kartenfolge) hat keinen eigenen Fehler. |
| Z2 Karten und Aufgabe: unterschiedliche Hörmerkmale | card-group-start, card-steady, pulse | **kein Fehler** | Karten beziehen Lautstärke/Klicks ausdrücklich auf ihr Beispiel („hier“); die Aufgabe nennt den höheren Startklang als Zählhilfe, und der Gruppenanfang ist in allen Aufgaben eindeutig per Tonhöhe (C6 vs. G5) markiert (M1, M5). Präzisierung empfohlen. |
| Z3 Karte suggeriert mittlere Änderungsposition | card-changed-note, melodies | **kein Fehler** | „In diesen Beispielen“ betrifft die Kartenbeispiele; Text verlangt „jeden Platz der Reihe nach“. Positionen 1–4 in Aufgaben gleich häufig (M2). Zusatz empfohlen. |
| Z4 Pause als Lücke oder fehlender Einsatz | card-rest-choice, choice | **kein Fehler (fachlich); Hörbarkeit offen** | Zuordnung ist allein über Einsatzzeiten eindeutig (sechs verschiedene Einsatzmuster, M1). Ob die Lücke am Klavierklang hörbar ist, ist Klang und hier nicht bewertbar. |
| Z5 EN-Singular „a third“ | card-thirds | **kein Fehler (behoben)** | US/GB lauten jetzt „Both are thirds“. |
| Z6 Hörschwierigkeit kleiner Abstände | melodies, direction | **kein Fehler; offen (Hörbarkeit)** | Fachlich korrekt; 14 % der Melodie-Unterschiede = 1 Halbton, 33 % ohne Konturänderung, kleinster Richtungsabstand 1 Halbton (M2). Wahrnehmbarkeit nur im Geräte-/Betatest belegbar. |
| Z7 Allgemeiner Hinweis 2 mit historischen Quellen | pulse, direction | **kein Fehler** | Hinweis 2 (`listeningHint2`) ist sachlich richtig und verrät nichts, ist aber für Puls und Tonrichtung unspezifisch. Typspezifische Hinweise empfohlen. (Der frühere NaN-Fehler F1 ist behoben.) |
| Hörbarkeit kleiner Unterschiede im Melodievergleich | melodies | **offen** | Wie Z6; Klang nicht bewertet. |
| Wahl zwischen Graphkante und Erläuterung auf der Karte | aural.third-fourth-fifth | **bestätigt** | Siehe B3: Der jetzige Zustand (weder Kante noch Einführung) ist unzureichend; welche Lösung, bleibt Produktentscheidung. |
| Abhängigkeit Gehörbildung ↔ Intervallnummer/Halbtonabstand | aural.third-fourth-fifth | **bestätigt** | Siehe B3; zusätzlich SIGHT_SING mit Notenlesen. |
| Prototyp und Überschneidung mit Hörintervallfähigkeit | aural.third-fourth-fifth (u. a.) | **kein Fehler** (für diese Fähigkeit) | Die Redundanz liegt beim Prototyp `interval.identify.aural`; Inhalt von `aural.third-fourth-fifth` ist dadurch nicht falsch. |
| Überschneidende Prototyp- und Hörintervallaufgaben | aural.third-fourth-fifth (u. a.) | **kein Fehler** (für diese Fähigkeit) | Wie oben. |
| Zweites Inhaltsmittel: Höraufgabe als eigenständiger Einstieg | aural.pitch-direction | **kein Fehler** | Zweites Mittel nachgeholt: eigene MIDI-Rechnung (4000 Items) bestätigt Engine; Wurzel ohne Notationsvoraussetzung sachgerecht (keine Tonnamen gefragt). |
| Zweites Inhaltsmittel: höchstens eine Tonänderung | aural.same-different-melody | **kein Fehler** | Eigene Rechnung: in 2000 Fällen nie mehr als eine Änderung, Antwort stets korrekt. |

## Offene Punkte

- Klang/Hörbarkeit (Lücken bei Pausen, Halbtonunterschiede, Sample-Ausklang, Latenz) und Notenbilder nicht bewertet.
- Literatur zur Wahrnehmung (subjektive Rhythmisierung, Halbtonschwelle bei Laien) nicht neu gelesen; mt21c lieferte nur Definitions- und Halbtonbelege. Open-Music-Theory-Quelltexte waren über raw.githubusercontent.com ohne bekannten Pfad nicht auffindbar.
- B2 betrifft den gemeinsamen Schlüssel `intervalExplanation`; Auswirkung auf andere Bereiche (Intervalle) dort prüfen.
- Prüfmappe zeigt für Singaufgaben „Engine-Lösung voice:… · Unbekannte Antwort“; das ist eine Darstellungsgrenze der Mappe (keine Lernertexte), nicht bewertet.
- Wahl der Korrektur für B3 (Kante vs. Karteneinführung, SIGHT_SING in Stufe-1-Hörlektion) ist eine Produktentscheidung.
