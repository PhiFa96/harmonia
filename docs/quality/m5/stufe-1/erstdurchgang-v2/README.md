# M5 Erstdurchgang Stufe 1 – Prüfwertschema 2 (nach K1)

- Durchgang: `erst`, Prüfdatum 2026-12-04, Prüfkennung: `claude-code`
- Grundlage: `main@6b1abc8` (M5-V2 #185 und K1 #186 gemergt), Katalog und Fähigkeitsplan 34. Prüfmappe neu erzeugt mit `pnpm content:review-pack --level 1` (258 Zeilen, 13 Einheiten, 37 Lektionen, 78 Spezifikationen, 624 Aufgabenbeispiele, 106 Karten, 13 Artikel), Klangpaket aus M5-V2 mit 1.419 Aufnahmen.
- Prüfbereiche je Zeile gemäß `tools/content-review/applicable-areas.ts`:

| Prüfbereiche | Zeilen |
| --- | ---: |
| fachlich, sprache-de, sprache-en-us, sprache-en-gb | 75 |
| … + notation + klang | 160 |
| … + klang | 17 |
| … + notation | 6 |
| **Summe** | **258** |

- Ergebnis: **258 bestanden, 0 nachbessern.** Nach dem Import stehen die Datensätze auf `in_pruefung`, nicht auf `freigegeben`. Für die Freigabe fehlt der unabhängige Zweitdurchgang nach ADR 0087 mit anderer Prüfkennung. Laut ADR 0087 gehören Schriftrasterung, Geräte und das menschliche Hören in M6.
- Der erste Durchgang auf Schema 1 ([erstdurchgang/](../erstdurchgang/README.md)) bleibt als Verlauf erhalten. Er prüfte nur Fach und Sprache und wurde nie importiert.

## 1. Fach und Sprache

### Unveränderte Datensätze (218)

Der Prüfwert von Schema 1 bindet die aufgelösten Texte, die Stichproben aus 64 Seeds und den Graphen. Für alle 218 Zeilen, die K1 nicht geändert hat, wurde er im aktuellen Stand neu berechnet. Er ist in allen 218 Fällen identisch mit dem Wert, den der erste Durchgang geprüft hat. Inhaltlich ist also genau das Geprüfte erhalten. Die damaligen Urteile gelten deshalb weiter, einschließlich der Hinweise ohne Fehlerstatus. Dazu gehören die Registerzweifel aus `offene-zweifel.json` und die Abdeckungslücken aus dem ersten Bericht. Alle 218 Zeilen waren dort `bestanden`.

### Von K1 geänderte Datensätze (40)

Alle 22 Zeilen, die der erste Durchgang mit `nachbessern` bewertet hatte, gehören zu diesen 40. Jede der 40 Zeilen wurde neu gegen die neu erzeugte Prüfmappe gelesen und mit dem ersten Befund verglichen. Ein Teil wurde zusätzlich mit 64 Seeds über `sampleExercise` nachgerechnet.

| Ursache (erster Bericht) | Prüfung jetzt | Ergebnis |
| --- | --- | --- |
| A Hinweis 2 verrät die Lösung | Alle Aufgaben aus 64 Seeds, Erstaufgabe und Wiederholung, DE/en-US/en-GB: Hinweis 2 nennt keine Halbtonzahl mehr und engt die Wahl auf zwei Antworten ein, darunter die Lösung. | behoben. Ohne Fehler: Bei Aufgaben mit nur zwei Optionen nennt Hinweis 2 beide Optionen und hilft daher nicht (1.152 von 4.992 geprüften Hinweistexten: Hörintervalle 768, Terzen 384). |
| B Fehlerhafte Textvorlagen | `intervalExplanation` EN mit Artikel, Pluralform in `rhythmHint2`, ORDER-Wendung und Zitat in der Beobachtungserklärung jeweils in allen drei Sprachen gelesen. | behoben. „1 von 1 Notenanfängen“ / „1 of 1 note onsets“ ist grammatisch korrekt. |
| C Englischer Anfang klein | `_cap`-Formen in Bereichstitel, Karten, Artikeln und Bewegungsoptionen. | behoben |
| D Einzelne Texte | Der falsche Satz im Staff-Artikel ist ersetzt: „Dieser Übungssatz fragt nur den Tonnamen, noch nicht die Oktavlage.“ Das passt zu E4–F5 ohne Oktavantwort. Außerdem: US „An eighth note“, GB „On the stave“, „performing forces describe“, „A source label may give“, „have coexisted“. | behoben, fachlich korrekt |
| E Fähigkeitsgraph | `aural.third-fourth-fifth` setzt jetzt `interval.thirds` und `interval.perfect-fourth-fifth-octave` voraus. Diese beiden setzen ihrerseits `interval.generic-size` und `interval.semitone-distance` voraus. Damit sind Halbtonzählung und Intervallnummern vorher eingeführt. `pnpm check:curriculum` ist grün. | behoben |

Die übrigen 18 Zeilen sind 15 Lektionen, deren Karte oder Übungssatz sich geändert hat, und drei Übungssätze mit geänderter Vorlage. Die Vorlagenänderungen sind die großgeschriebenen EN-Bewegungsoptionen in `intervals.l1.size.motion.exercises` und Hinweis 2 der visuellen Qualitätsfrage in `intervals.l1.first-qualities.thirds/perfect.exercises`. Beides wurde mit den 64 Seeds geprüft.

## 2. Notation (166 Zeilen)

**Methode.** Die Prüfmappe zeigt je Spezifikation nur 8 der 64 Seeds. Der Prüfwert bindet aber alle 64. Deshalb wurde eine Kopie des Mappengenerators mit allen 64 Seeds gebaut. Die Notenbilder wurden je Aufgabe beziehungsweise Beispiel inhaltlich entdoppelt und je Einheit als Kontaktbogen in Chromium aufgenommen (1600 × 1100 px, für einzelne Zellen mit Faktor 3 vergrößert). Jedes Bild wurde gegen seine Quelltöne in der Bildunterschrift geprüft.

| Einheit | verschiedene Bilder |
| --- | ---: |
| fundament.reading-and-listening | 88 |
| notation.l1.staff | 15 |
| notation.l1.keyboard | 44 |
| notation.l1.register | 34 |
| rhythm.l1.pulse | 3 |
| rhythm.l1.values | 133 |
| rhythm.l1.simple-meter | 233 |
| intervals.l1.size | 84 |
| intervals.l1.first-qualities | 109 |
| aural.l1.pulse-rhythm | 126 |
| aural.l1.pitch-intervals | 183 |
| history.l1.sources | 9 |
| history.l1.overview | 16 |
| **Summe** | **1.077** |

**Geprüft und ohne Befund:**
- **Systemlage:** Schlüssel, Linien und Zwischenräume. Hilfslinien bei A3 (zwei unterhalb), H3/B3 (hängend), C4, A5, H5/B5 und C6 (zwei oberhalb, Note auf der oberen).
- **Vorzeichen:** Kreuz und B vor der Note, auch seltene Schreibweisen wie eis, fes, ces und his (Registerzweifel Z-5 bleibt als Hinweis).
- **Hälse:** Richtung nach der Mittellinie.
- **Rhythmus:** Notenwerte, Pausen (ganze und halbe Pause mit Bezugslinie), Balken je Zählzeit, Taktangaben 2/4, 3/4 und 4/4. Auftaktbilder passen zur Ja/Nein-Antwort. Taktlücken summieren sich mit der Lösung zu vier Vierteln. Die Tippzeiten bei `RHYTHM_TAP` passen zum Notenbild.
- **Intervalle:** Stammtonabstand und Halbtonzahl aus dem Bild stimmen mit der Lösung überein.
- **Klaviaturen:** Markierte Tasten, deutsche Beschriftung mit H, englische mit B, Oktavnamen bei `showOctaves`. Halbtonklaviaturen umfassen genau die beiden Töne, die Prime eine Taste. Eingabebereiche passen zum `fixedRange`.
- **Hörbeispiele:** A/B-Melodiepaare (127 verschiedene) mit genau der in der Lösung genannten Gleich/Verschieden-Beziehung. Ausschnitte für die Rhythmusergänzung ohne Taktangabe und Schlusslinie.

**Erweiterung der Prüfmappe (Werkzeug, in diesem PR).** Bisher zeigte die Mappe weder Klaviaturen noch die Ansichten nach der Wertung. Sieben Übungssätze mit Notationsbereich hatten dort kein einziges Bild, 28 Datensätze haben Klaviaturbeispiele. `tools/content-review/pack.mjs` erzeugt diese Ansichten jetzt mit denselben Layoutfunktionen wie die App:
- Klaviaturen zu Beispielen, Halbtonfragen und `KEY_FIND`-Eingaben, je Sprache beschriftet.
- Hörausschnitte nach der Wertung.
- Notenbilder nach der Wertung.
- Lösungsbilder aus `feedbackMedia`.

`pack.test.mjs` prüft diese Ansichten.

**Annahme:** Die App zeichnet dieselben `Score`- und Layoutdaten mit `layoutScore` und `keyboardLayout`. Hervorhebungsfarben der Korrekturansicht, Schriftrasterung und Darstellung auf echten Geräten sind hier nicht geprüft (M6).

## 3. Klang (177 Zeilen)

Grundlage sind die 1.419 Aufnahmen des App-Samplers aus M5-V2 (`klang-index.json`). Alle Aufnahmen tragen den aktuellen Prüfwert ihres Datensatzes: K1 hat keine Partitur geändert. 148 Datensätze haben eigene Aufnahmen. Die 29 Lektionen spielen nichts Eigenes; ihr Klang besteht aus den Einführungskarten und dem Übungssatz, die selbst aufgenommen sind.

| Messbefund | Anzahl | Datensätze | Beurteilung |
| --- | ---: | ---: | --- |
| ok | 1.279 | | Einsätze, Tonhöhen, Pausen und Pegel innerhalb der Grenzen |
| `stille` | 56 | 4 | Gehaltene Zieltaste bei Klaviatureingaben. Der Sampler klingt während des Haltens natürlich ab, kein Abbruch. |
| `nachklang` | 39 | 11 | Ausklingen der vorangehenden Note in eine notierte Pause, höchstens 9,5 ms. Unhörbar, kein Notationsfehler. |
| `einsatz-fehlt` | 112 | 21 | Wiederanschlag derselben Tonhöhe ohne erkennbaren Pegelanstieg. Grenze des Einsatzdetektors. Gesamtdauer und Tonhöhen stimmen. |
| nicht prüfbar | 2 | 1 Karte + 1 Artikel | Vollständig stille Takte (`rhythm.l1.values.card-long-rests` und Artikelabschnitt 4). Stille ist hier der Inhalt. |

Für `einsatz-fehlt` gibt es keinen Hinweis auf einen falschen Inhalt. Ob schnelle Wiederanschläge in der Tonhöhe G4 (Sechzehntel in `rhythm.l1.values.card-short-rests`) auf echten Lautsprechern getrennt hörbar sind, kann diese Messung nicht entscheiden. Dieser Fall gehört daher zuerst auf die M6-Hörliste. Gehört wurde in diesem Durchgang nichts.

## 4. Werkzeugbefund W (kein Inhaltsfehler)

Für freie Eingaben setzt `tools/content-review/fingerprint.ts` das Lösungsfeld des gebundenen Prüftexts über `choiceLabel` auf „Unbekannte Antwort“ / „Unknown answer“. Betroffen sind `KEY_FIND` mit `key:<MIDI>`, `RHYTHM_TAP` mit `taps:<…>` sowie `SING_INTERVAL` und `SIGHT_SING` mit `voice:<…>`. Die App zeigt dieses Feld nicht, weil `choiceLabel` dort nur für Auswahlantworten verwendet wird. Die tatsächliche Lösung steht in der Mappe als `data-answer` und in den Bildern. Der Prüfwert bindet damit für diese Typen eine bedeutungslose Zeichenkette statt einer lesbaren Lösung. Eine Korrektur würde alle betroffenen Prüfwerte ändern. Sie gehört deshalb in ein eigenes Werkzeugpaket vor dem Zweitdurchgang und wird hier nicht vorgenommen. Danach brauchen die betroffenen Übungssätze und ihre Lektionen einen neuen Erstdurchgangseintrag auf dem neuen Prüfwert. Inhaltlich ist für sie dann nur das Lösungsfeld neu zu lesen.

**Nachtrag 05.12.2026:** W ist behoben. Betroffen waren 13 Typen statt der hier genannten vier. Die 36 Datensätze mit neuem Prüfwert sind neu eingetragen: [Nachtrag W](w-loesungstexte.md).

## 5. Grenzen

- Kein menschliches Hören, keine Geräte und keine Screenreader. Die Schriftdarstellung ist nur in Chromium geprüft.
- Die Literaturgrundlage des ersten Durchgangs bleibt unverändert: MT21C, Open Music Theory, LibreTexts, Elson 1905 und eigene Rechnung. Grove, MGG und Grout/Burkholder wurden nicht eingesehen.
- Prüfer des ersten Durchgangs und dieses Durchgangs ist dieselbe Kennung. Der Zweitdurchgang braucht eine andere Kennung und muss unabhängig auf dem dann aktuellen Prüfwert erfolgen.
