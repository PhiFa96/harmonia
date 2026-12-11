# M5 Stufe 1: Erstdurchgang nach K3

- **Durchgang:** `erst`
- **Prüfkennung:** `claude-code`
- **Datum:** 11.12.2026
- **Grundlage:** `main@13404ca`, Katalog 37. Die K3-Nacharbeit kam mit `codex/m5-k3-stufe-1-nacharbeit` und `codex/m5-k3-wiederholungszeichen` nach `main` ([PR-Beschreibung](../../k3-pr-beschreibung.md), [Prüfwertdiff](../../k3-pruefwertdiff.md)).
- **Umfang:** alle 63 Zeilen von Stufe 1, deren Prüfwert sich seit dem letzten Erstdurchgang geändert hat, darunter die neue Karte `rhythm.l1.values.card-repeat`. Grundlage der Auswahl ist ein Abgleich des frisch erzeugten Stufe-1-Bogens mit `release-log.json`. Die übrigen 196 Zeilen von Stufe 1 haben weiter einen Eintrag zum aktuellen Prüfwert.

| Art | Zeilen |
| --- | ---: |
| Übungssätze | 13 |
| Lektionen | 22 |
| Einführungskarten | 20 |
| Wissensartikel | 8 |
| **Zusammen** | **63** |

| Ergebnis | Zeilen |
| --- | ---: |
| bestanden | 63 |
| nachbessern | 0 |

Alle 63 Zeilen werden `in_pruefung`, nicht `freigegeben`. Für eine Freigabe fehlt nach ADR 0087 der Zweitdurchgang mit einer anderen Kennung als `claude-code`.

## 1. Methode

- **Texte.** Die 22 Textschlüssel, die K3 in `authored-content.json` geändert hat, alt und neu in DE, en-US und en-GB gelesen. Dazu wurden aus allen 64 Seeds jeweils die verschiedenen Aufgabentexte, Antwortoptionen, Hinweise und Lösungstexte der 13 Übungssätze ausgezogen und gelesen. Bei den Geschichtsübungen waren das alle Paare aus Erklärung und Begriff und die Epochenangaben.
- **Nachrechnung.** Mit einem eigenen Orakel wurden alle Aufgaben der 13 Übungssätze aus 64 Seeds nachgerechnet, jeweils Erst- und Wiederholungsaufgabe. Grundlage sind die Quellen und nicht die gespeicherten Antwortfelder:
  - Tonhöhen kommen aus den Partiturereignissen.
  - Die Intervallnummer wird aus den Stammtonschritten bestimmt, der Halbtonabstand aus MIDI, die Qualität aus beidem.
  - Die Lage auf Linie oder Zwischenraum ist ab E4 = Linie 1 gezählt.
  - Beim Auflösungszeichen wird geprüft, dass zwei Noten denselben Stammton in derselben Oktave haben, die erste alteriert, die zweite aufgelöst.
  - Für den Tastenschritt wird das Ziel aus dem deutschen Aufgabentext und der markierten Taste berechnet.
  - Taktstrichzeichen werden aus dem Notenbild gelesen.
  - Die Taktlücke ist 4/4 minus die Summe der sichtbaren Dauern.
  - Die Epochenfolge kommt aus einer eigenen Tabelle.
- **Notenbilder.** In der Prüfmappe von Stufe 1 (Chromium) wurden die Bilder der vier neuen Aufgabenformen angesehen: Linie/Zwischenraum, Tastenschritt, Auflösungszeichen und Taktstrichzeichen. Die Karte `rhythm.l1.values.card-repeat` wurde zusätzlich vergrößert aufgenommen.
- **Klang.** Siehe Abschnitt 4.

## 2. Ergebnis der Nachrechnung

| Übungssatz | Aufgaben | Abweichungen |
| --- | ---: | ---: |
| `aural.l1.pitch-intervals.intervals.exercises` | 384 | 0 |
| `history.l1.overview.genre.exercises` | 256 | 0 |
| `history.l1.overview.observation.exercises` | 256 | 0 |
| `history.l1.overview.periods.exercises` | 256 | 0 |
| `history.l1.sources.context.exercises` | 256 | 0 |
| `history.l1.sources.documents.exercises` | 256 | 0 |
| `history.l1.sources.sound.exercises` | 256 | 0 |
| `intervals.l1.first-qualities.perfect.exercises` | 384 | 0 |
| `intervals.l1.first-qualities.thirds.exercises` | 256 | 0 |
| `notation.l1.keyboard.accidentals.exercises` | 512 | 0 |
| `notation.l1.keyboard.steps.exercises` | 256 | 0 |
| `notation.l1.staff.positions.exercises` | 256 | 0 |
| `rhythm.l1.values.fill.exercises` | 384 | 0 |
| **Zusammen** | **3.968** | **0** |

Neben der Lösung prüft das Orakel bei jeder Aufgabe vier Dinge, zusammen 27.968 Einzelprüfungen ohne Abweichung:

- Die Bewertung nimmt die Lösung an und weist jede andere Option zurück.
- Die Optionen sind eindeutig und enthalten die Lösung.
- Die Regel für Hinweis 2 gilt in allen drei Sprachen. Bei genau zwei Optionen nennt Hinweis 2 weder eine Option noch eine Halbtonzahl. Bei drei oder mehr Optionen grenzt er entweder auf zwei Antworten ein, darunter die Lösung, oder er gibt einen Strategiehinweis.
- Die Wiederholungsaufgabe ist nicht mit der Erstaufgabe identisch. Bei Intervallen mit zwei Optionen ist dieselbe Antwort zulässig.

## 3. Fachliche Durchsicht der K3-Änderungen

| Punkt | Ergebnis |
| --- | --- |
| A1–A11, Lerntexte | Alle 22 geänderten Schlüssel sind fachlich richtig und sprachlich in allen drei Fassungen stimmig. Die Korrekturen entsprechen dem [K3-Auftrag](../codex-plan-k3.md). |
| B, Strategiehinweis 2 | Die Strategiehinweise sind fachlich richtig: Hörvergleich mit den Kartenbeispielen, E–F und H–C ohne schwarze Taste, Linie 2 = g¹ im Violinschlüssel, Notenwertsummen. Bei zwei Optionen verraten sie die Antwort nicht. |
| C1, Linie und Zwischenraum | Die Zählung ab der untersten Linie ist richtig: E4 Linie 1, F4 Zwischenraum 1 bis F5 Linie 5. |
| C2, Tastenschritt | Halb- und Ganztöne über und unter der markierten Taste liegen im Ausschnitt C4–C5. Ganztöne sind diatonisch geschrieben. Die Beschriftung lautet deutsch H, international B. |
| C3, Auflösungszeichen | Zwei Halbe in einem 4/4-Takt füllen ihn. Die zweite Note hebt die Alteration der ersten auf (z. B. ces²–c², des²–d²); die Lösung ist der Stammton. |
| C4, Wiederholungszeichen | Die vier Taktstrichzeichen sind richtig gezeichnet: Taktstrich ein dünner Strich; Schlussstrich dünn und dick; Wiederholungszeichen am Anfang dick, dünn, Punkte rechts; am Ende Punkte links, dünn, dick. Die Karte `card-repeat` zeigt `C4/2 E4/2 |: G4/4 r/4 E4/2 :|`. Ihre Zeitleiste dauert bei Viertel = 90 genau 8,0 s und spielt den zweiten Takt zweimal, die Pause bei 3,33–4,0 s und 6,0–6,67 s. |
| Epochen | Die Angaben sind grobe europäische Kunstmusikgrenzen: Mittelalter ca. 500–1400, Renaissance 1400–1600, Barock 1600–1750, Klassik 1750–1820, Romantik 1800–1900, Musik seit 1900. Die Überschneidung Klassik/Romantik ist ausdrücklich genannt. |

### en-GB „repeat sign“

Der K3-Auftrag lässt offen, ob en-GB „repeat sign“ behält. Entscheidung: **beibehalten.** Der Begriff ist im britischen Englisch richtig und verbreitet. Das Trinity College London nennt dieselben Zeichen in seinem Theorie-Glossar „repeat marks“. Beide Formen sind gebräuchlich, deshalb ist das ein Hinweis (H2) und kein Fehler. Grenze: Ein Primärtext des ABRSM war nicht zugänglich.

Quellen, abgerufen am 11.12.2026:

- Trinity College London, Theorie-Ressource ([trinitycollege.com/resource?id=785](https://www.trinitycollege.com/resource?id=785)): „repeat marks“.
- Wikipedia, „Repeat sign“ ([en.wikipedia.org/wiki/Repeat_sign](https://en.wikipedia.org/wiki/Repeat_sign)).
- D. Darling, Encyclopedia of Music, „repeat marks“ ([daviddarling.info](https://www.daviddarling.info/encyclopedia_of_music/R/repeat_marks.html)).

## 4. Klang

Der Klang von Stufe 1 wurde am Prüfstand mit `pnpm content:sound-pack --level 1` neu aufgenommen (App-Sampler in Chromium, 1.421 Aufnahmen). Die K3-Klangliste [`k3-klangbefunde-release-a.md`](../../k3-klangbefunde-release-a.md) stammt von `85a529c`. Drei ihrer Datensätze haben seitdem einen neuen Prüfwert, darunter `aural.l1.pulse-rhythm.card-values` und `aural.l1.pulse-rhythm.article`. Ausgewertet ist deshalb nur die neue Aufnahme.

35 der 63 Zeilen haben eigene Aufnahmen, zusammen 405. Jede davon trägt den aktuellen Prüfwert ihres Datensatzes. Ohne eigenen Klang sind die 22 Lektionen (ihr Klang kommt aus Karten und Übungssätzen), fünf Geschichtsübungen und `rhythm.l1.values.fill.exercises`, die reine Wissensaufgaben sind.

| Messbefund | Aufnahmen | Datensätze | Beurteilung |
| --- | ---: | ---: | --- |
| ok | 344 | 32 | Einsätze, Tonhöhen, Pausen und Pegel innerhalb der Grenzen |
| `stille` | 32 | 2 (`keyboard.steps`, `keyboard.accidentals`) | Die Zieltaste wird gehalten und klingt im Sampler natürlich ab. Kein Abbruch. |
| `einsatz-fehlt` | 26 | 9 | Gleiche Tonhöhe wird ohne messbaren Pegelanstieg neu angeschlagen. Das ist eine Grenze des Einsatzdetektors; Dauer und Tonhöhen stimmen. |
| `nachklang` | 3 | 2 | Die vorige Note klingt höchstens 9,5 ms in eine notierte Pause aus. Nicht hörbar und kein Notationsfehler. |
| nicht prüfbar | 1 | 1 (`rhythm.l1.values.article`) | Der Abschnitt mit dem vollständig stillen Takt; die Stille ist der Inhalt. |

Das sind dieselben Klassen wie im [ersten Durchgang](../erstdurchgang-v2/README.md#3-klang-177-zeilen); eine neue Befundklasse gibt es nicht. Die neue Karte `rhythm.l1.values.card-repeat` ist `ok`. Gemessen wurden sechs Einsätze, C4, E4, G4, E4, G4, E4, bei 0,05, 1,38, 2,72, 4,05, 5,38 und 6,72 s. Abweichung höchstens 6 ms, Tonhöhen innerhalb von 1 Cent. Damit wird der Takt hinter dem Wiederholungszeichen tatsächlich zweimal gespielt. Ob schnelle Wiederanschläge auf G4 über echte Lautsprecher getrennt hörbar sind, bleibt wie bisher auf der M6-Hörliste. Gehört wurde nichts.

## 5. Hinweise ohne Fehlerstatus

| Nr. | Stelle | Hinweis | Vorschlag |
| --- | --- | --- | --- |
| H1 | `content.auralRhythmStart.card8Body` (en-US/en-GB), Karte `aural.l1.pulse-rhythm.card-values` | Die deutsche Fassung wurde zu „Jedes Bild zeigt einen vollständigen 4/4-Takt“ geglättet. Die englische lautet noch „All scores form the same complete four-four measure/bar“. Das ist sachlich richtig, aber holpriger. | „Each score shows one complete four-four measure/bar.“ |
| H2 | en-GB `glossary:repeatSign` | „repeat marks“ ist bei Trinity gebräuchlich (siehe Abschnitt 3). | Kein Handlungsbedarf. Bei einer britischen Sprachprüfung erneut ansehen. |
| H3 | `knowledge_barlines_repeatStart` und `…repeatEnd` (en-US/en-GB), `rhythm.l1.values.fill.exercises` | In derselben Optionsliste stehen „Start repeat sign“ und „End repeat sign“ groß, „bar line“ und „final bar line“ klein. Uneinheitlich, aber kein Sprachfehler. Der Hinweis 2 übernimmt die Großschreibung mitten im Satz („… answers: End repeat sign / bar line“). | „start repeat sign“ und „end repeat sign“ klein schreiben. |
| N-1d | NOTE_NAME-Hinweis 1 in `notation.l1.staff.positions.exercises` | Unverändert aus dem [ersten Durchgang](../erstdurchgang/notation.md): „bevor du das Versetzungszeichen liest“ erscheint auch bei Noten ohne Vorzeichen. | Wie dort. |

## 6. Zuordnung

Alle 13 Übungssätze, 22 Lektionen, 20 Karten und 8 Artikel sind bestanden. Die Lektionen übernehmen das Ergebnis ihrer Übungssätze und Karten. Die Hinweise H1–H3 und N-1d ändern das nicht.

## 7. Grenzen

- Kein menschliches Hören, keine Geräte, kein Screenreader. Notenbilder sind nur in Chromium angesehen.
- Die Nachrechnung prüft die Aufgaben, die die 64 Seeds der Prüfmappe erzeugen. Andere Seeds sind damit nicht abgedeckt.
- Die Quellenlage zu en-GB „repeat sign“ ist auf öffentlich zugängliche Seiten begrenzt.
- Das Orakel war ein Einmalskript außerhalb des Repositorys. Es arbeitet auf einem Auszug aus `exerciseEvidence` und `seedItems` (`tools/content-review/fingerprint.ts`). Für den Zweitdurchgang ist es unabhängig neu zu erstellen; das ist so gewollt.
