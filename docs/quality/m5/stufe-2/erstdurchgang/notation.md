# M5 Erstdurchgang Stufe 2 – Prüfpaket Notation

- Durchgang: `erst`, Prüfdatum 2026-12-07, Prüfkennung: `claude-code`
- Grundlage: `main@07d837d` (M5-S2-V #189 gemergt), Katalog und Fähigkeitsplan 34. Prüfpakete aus [pruefpakete.md](../pruefpakete.md), Vorbereitung in [vorbereitung.md](../vorbereitung.md).
- Prüfmappe neu erzeugt mit `pnpm content:review-pack --level 2 --unit <Einheit> --all-seeds` für `notation.l2.clefs-registers` und `notation.l2.spelling` (alle 64 Seeds). Klang neu aufgenommen mit `pnpm content:sound-pack --level 2 --unit <Einheit>` (8 Seeds, 224 Aufnahmen). Die vollständige Klangliste aus der Vorbereitung ([klangbefunde.tsv](../klangbefunde.tsv)) wurde zusätzlich ausgewertet.
- Das Paket umfasst 51 Datensätze. Zehn davon haben aus Stufe 1 schon einen Erstdurchgangseintrag mit unverändertem Prüfwert: `area.notation` und neun gemeinsame Fähigkeiten (`notation.accidentals`, `keyboard-layout`, `ledger-lines`, `octave-register`, `pitch-match`, `semitone`, `staff`, `treble-clef`, `treble-natural`). Sie bekommen keinen neuen Eintrag. **Eingetragen werden 41 Zeilen.**

| Art | Zeilen | bestanden | nachbessern |
| --- | ---: | ---: | ---: |
| Stufe, Einheiten | 3 | 3 | 0 |
| Fähigkeiten | 6 | 6 | 0 |
| Lektionen | 6 | 3 | 3 |
| Übungssätze | 6 | 3 | 3 |
| Karten | 18 | 11 | 7 |
| Artikel | 2 | 0 | 2 |
| **Summe** | **41** | **26** | **15** |

Die 26 bestandenen Zeilen gehen nach dem Import auf `in_pruefung`, nicht auf `freigegeben`. Die 15 Zeilen mit `nachbessern` bleiben `entwurf`. Für die Freigabe fehlt der unabhängige Zweitdurchgang nach ADR 0087 mit einer anderen Kennung als `claude-code`.

## 1. Methode

**Texte.** Alle Katalogtexte der 41 Datensätze wurden in DE, en-US und en-GB mit aufgelösten Glossarbegriffen gelesen: Titel, Karten, Bildunterschriften, Artikel, Fähigkeiten, Einheiten. Geprüft wurden Fachaussagen, deutsche Tonnamen (H/B), Helmholtz- und wissenschaftliche Oktavnamen, US- und GB-Schreibweisen sowie die Übereinstimmung von Text, Beispiel und Aufgabe.

**Nachrechnung.** Ein eigener Prüfer hat alle sechs Übungssätze über die 64 Seeds des Prüfwerts geprüft, jeweils Erstaufgabe und Wiederholung: 1.152 Aufgaben. Er verwendet die Theorie-Engine nicht als Orakel.
- Notenbild: Der Prüfer liest die Tonhöhe aus dem Layout: Notenlinien, Schlüsselglyphe, vertikale Kopfposition und angezeigte Versetzungszeichen. Dazu nutzt er eigene Tabellen für Linienlage, Stammtöne, Halbtöne und MIDI. Die Geltung der Versetzungszeichen wendet er selbst an: Ein Zeichen gilt für Stammton und Oktave bis zum Taktstrich.
- Vergleich: Das Gelesene wird mit der Lösungs-ID, allen Optionen, der Wertung und den Lösungstexten verglichen. Für die Lösungstexte bildet der Prüfer die Namen selbst: DE Helmholtz mit h/b, US/GB wissenschaftlich.
- Je Aufgabentyp zusätzlich:
  - `NOTE_NAME`: Schrittzahl ab f/F3 in Hinweis 3.
  - `NOTE_PLACE`: Enharmonik und andere Oktave werden falsch gewertet.
  - `KEY_FIND`: Die Oktave daneben wird abgelehnt, der Ausschnitt entspricht `range`.
  - Enharmonik: kein zweiter klanggleicher Ablenker.
  - Oktavnamen: Die Quelle steht im Prompt, und es gibt einen gleichnamigen Ablenker in anderer Lage.

**Notenbilder.** Die Mappe enthält 171 verschiedene Bilder: 81 in Bassschlüssel, großem System und Oktavnamen, 90 in Schreibweise. Sie wurden als Kontaktbögen in Chromium aufgenommen (1600 × 1100 px) und durchgesehen. Die 48 Kartenbeispiele (Karten und Artikel) hat der gleiche Bildleser gegen ihre Quellnotation geprüft.

**Klang.** Die 224 neuen Aufnahmen und die 230 Notationszeilen der Klangliste wurden ausgewertet. Die Hüllkurve einer gehaltenen Zieltaste wurde nachgemessen.

**Adaptive Reihenfolge.** Ein Probelauf mit `adaptiveLessonPlan` und festen Ratings für beide Aufgabenarten einer Lektion (nicht eingecheckt) zeigt, in welcher Reihenfolge die Pflichtaufgaben erscheinen.

## 2. Ergebnis der Nachrechnung

**0 Abweichungen in 1.152 Aufgaben.**

| Übungssatz | Aufgaben | Inhalt (verschiedene Fälle) |
| --- | ---: | --- |
| `clefs-registers.bass` | 256 | Bassschlüssel C3–B3 ohne und C3–C4 mit Oktave |
| `clefs-registers.grand` | 256 | großes System: H3/C4 oben und unten, A3–E4 in beiden Systemen (14 Fälle) |
| `clefs-registers.names` | 256 | 18 Stammtöne C3–F5, beide Richtungen |
| `spelling.foundation` | 128 | 44 Geltungsfälle: gleicher Takt, nächster Takt, Auflösung, andere Oktave |
| `spelling.practice` | 128 | 9 enharmonische Paare, darunter B♯3→C4 und E♯4→F4 |
| `spelling.apply` | 128 | 28 Ziele A3–E4 mit einfachen Vorzeichen in beiden Schlüsseln |

- In sechs `apply`-Wiederholungen hat das neue Ziel dieselbe MIDI-Höhe wie die Erstaufgabe, aber eine andere Schreibweise. Das ist richtig, denn diese Aufgabe bewertet die Schreibweise.
- Alle 48 Kartenbeispiele werden genau wie ihre Quelle gelesen. Die Versetzungszeichen stehen so, wie die Karten sie beschreiben:
  - Fis–Fis im selben Takt ohne zweites Kreuz
  - Auflösungszeichen bei F4 nach Fis4
  - kein Zeichen bei F5 nach Fis4
  - ♮ bei C4 nach Cis4 und Des4, ♮ bei H3 nach B3.

## 3. Befunde (nachbessern)

| Nr. | Bereich | Stelle | Befund | Vorschlag |
| --- | --- | --- | --- | --- |
| N1 | sprache-de | `clefsStart.anchorBody` (Karte `card-anchor`, Artikel) | „Die beiden Punkte des Bassschlüssel“: Genitiv fehlt. | „des Bassschlüssels“ |
| N2 | sprache-en-us | `clefsStart.findBody` en-US (Karte `card-find`, Artikel) | „Here you practise“: Das ist die britische Verbform. | US „practice“ (GB „practise“ bleibt) |
| N3 | sprache-en-us | `levelTwoSpelling.edgesBody` en-US (Karte `card-edges`, Artikel) | „a key colour“: britische Schreibung. | US „color“ (GB „colour“ bleibt) |
| N4 | fachlich | `clefsStart.middleBody` („In den letzten vier Fragen …“), `clefsStart.scienceBody` („In der ersten Hälfte … danach in die Gegenrichtung“), Karten `card-middle`, `card-science`, Artikel | Die Texte versprechen eine feste Aufgabenreihenfolge. Der adaptive Ablauf `flow:2` (ADR 0029) sortiert die Pflichtaufgaben jedoch nach Ratings um, sobald welche vorliegen, zum Beispiel bei einer Wiederholung der Lektion. Probelauf für `bass` und `names`: Ist die zweite Aufgabenart besser eingeschätzt, kommen die Oktavfragen beziehungsweise die Richtung wissenschaftlich → Helmholtz zuerst. Im Artikel stehen diese Lektionssätze außerdem ohne Lektionsbezug. | Ohne Reihenfolge formulieren, etwa „Ein Teil der Fragen verlangt auch die Lage.“ beziehungsweise „Du übersetzt in beide Richtungen.“ |
| N5 | sprache-en-gb | Vorlagen `question_NOTE_PLACE` („empty staff“) und `grandStaffHint1/2` („staff“) in `messages/en-us.ts`, ohne en-GB-Überschreibung. Ebenso `grandStaffDescription` (Screenreader: „staff“, „whole-measure rest“). Übungssätze `grand`, `apply` | en-GB zeigt „staff“, während Prompt, Karten und Glossar „stave“ verwenden. Die beiden Hinweise widersprechen sich innerhalb derselben Aufgabe („grand stave“ im Prompt, „staff“ im Hinweis). | `$t(glossary:staff_one)` bzw. en-GB-Fassungen; „whole-bar rest“ |
| N6 | notation | Lösungsbild von `clefs-registers.names` (`feedbackMedia`) | Die Spezifikation legt `clefs: ["treble"]` für C3–F5 fest. Deshalb zeigt das Lösungsbild C3/D3 mit vier, E3/F3 mit drei Hilfslinien im Violinschlüssel. Die Noten sind richtig gesetzt (gelesen = Lösung), aber für Stufe 2 schwer lesbar: Die Fähigkeit `notation.ledger-lines` reicht bis zwei Hilfslinien. Üblich wäre für diese Lage der Bassschlüssel. | Lösungsbild unter C4 im Bassschlüssel, sonst Violinschlüssel (oder höchstens zwei Hilfslinien) |
| N7 | notation | `layoutGrandStaff` (`packages/notation/src/grand-staff.ts`, Kommentar „eckige Verbindung“). Alle Bilder im großen System: Karten `card-pair`, `card-shared`, `card-find`, Artikel, Übungssatz `grand` | Das große System ist mit einer eckigen Klammer verbunden. Die verbreitete Konvention verbindet die Systeme eines Instruments, also auch das Klaviersystem, mit einer geschweiften Klammer (Akkolade). Die eckige Klammer gruppiert verschiedene Instrumente, etwa Familien in der Partitur (Belege unten). Eine dokumentierte Entscheidung für die eckige Form gibt es nicht. Die Karten nennen die Form nicht; Text und Bild widersprechen sich also nicht. | SMuFL `brace` (U+E000) zeichnen; Prüfmappe und Snapshot-Tests neu erzeugen |

Belege zu N7:
- Steinberg, Dorico-Handbuch, „Brackets and braces“: Geschweifte Klammern verbinden typischerweise die Systeme eines Tasten- oder Harfeninstruments, eckige Klammern gruppieren Instrumente. https://steinberg.help/dorico/v3/en/dorico/topics/notation_reference/notation_reference_brackets_braces/notation_reference_brackets_braces_c.html
- Wikipedia, „Staff (music)“, Abschnitt Grand staff. https://en.wikipedia.org/wiki/Staff_(music)
- MuseScore-Handbuch, „Brackets“: Eckige Klammern für Instrumentengruppen. https://handbook.musescore.org/notation/instruments-staves-and-systems/brackets

Eine deutschsprachige Standardquelle zur Akkolade (Ziegenrücker o. ä.) wurde nicht eingesehen.

**Zuordnung zu den Zeilen:**

| Datensatz | Befunde |
| --- | --- |
| `notation.l2.clefs-registers.card-anchor` | N1 |
| `notation.l2.clefs-registers.card-find` | N2, N7 |
| `notation.l2.clefs-registers.card-middle` | N4 |
| `notation.l2.clefs-registers.card-science` | N4 |
| `notation.l2.clefs-registers.card-pair` | N7 |
| `notation.l2.clefs-registers.card-shared` | N7 |
| `notation.l2.clefs-registers.article` | N1, N2, N4, N7 |
| `notation.l2.spelling.card-edges` | N3 |
| `notation.l2.spelling.article` | N3 |
| `notation.l2.clefs-registers.grand.exercises` und Lektion `grand` | N5, N7 |
| `notation.l2.clefs-registers.names.exercises` und Lektion `names` | N6 |
| `notation.l2.spelling.apply.exercises` und Lektion `apply` | N5 |

Lektionen binden über ihren Prüfwert das Verhalten ihres Übungssatzes und erben dessen Befunde. Die Einführungskarten sind eigene Zeilen. Deshalb ist die Lektion `bass` bestanden, obwohl `card-anchor` und `card-middle` nachzubessern sind.

## 4. Hinweise ohne Fehlerstatus

- H1 `card-shared` (alle Sprachen): „auf der ersten darüber“ / „on the first above“ ist elliptisch. Verständlich, aber „auf der ersten Hilfslinie darüber“ wäre klarer.
- H2 en-US mischt „bar line“ (`resetBody`) und „barline“ (`resetTitle`, `resetCaption`, `scopeBody` und Aufgabenhinweise). Beide Schreibungen sind im US-Englisch üblich.
- H3 Lesemodell der Versetzungszeichen:
  - Ein Zeichen gilt nur in seiner Oktave.
  - Nach dem Taktstrich steht kein Warnvorzeichen; in `card-reset` steht F4 im zweiten Takt ohne ♮.
  - Die Karten nennen dieses Modell ausdrücklich („in unserem Lesemodell“), und die Aufgaben folgen ihm durchgehend.
  - Warnvorzeichen wären eine mögliche spätere Ergänzung. Literatur dazu wurde in diesem Durchgang nicht eingesehen.

## 5. Klang

| Messbefund | Anzahl | Beurteilung |
| --- | ---: | --- |
| ok | 196 von 224 neu aufgenommen | Einsätze, Tonhöhen, Pausen und Pegel in den Grenzen. Die Einheit Schreibweise ist 66/66 ok. |
| `stille` | 28 neu, 230 in der Klangliste, nur `grand.exercises` | Gehaltene Zieltaste (`playPianoKey`, `duration: 4`). Nachgemessen bei Seed 1, H3: Der Pegel fällt stetig von −35 dBFS (0–0,25 s) über −57 dBFS (1 s) auf −63 dBFS (3,5 s). Erst nach 4 s endet der Ton, wie vorgesehen. Natürliches Abklingen unter der Detektorschwelle, kein Abbruch. Gleiche Beurteilung wie in Stufe 1. |

Andere Befundarten hat das Notationspaket nicht. Gehört wurde nichts; das menschliche Hören gehört nach ADR 0087 in M6.

## 6. Grenzen

- Kein menschliches Hören, keine Geräte und keine Screenreader. Die Schriftdarstellung ist nur in Chromium geprüft.
- Der Bildleser verwendet dieselben Layoutdaten wie die App, nicht die gerasterte Grafik. Rasterung und Glyphen wurden nur über die Kontaktbögen angesehen.
- Literatur: Für N7 drei Online-Quellen (oben). Darüber hinaus gilt dieselbe Grundlage wie in Stufe 1 (MT21C, Open Music Theory, eigene Rechnung). Grove, MGG und deutschsprachige Lehrwerke wurden nicht eingesehen.
- Den Befund N4 belegt ein Probelauf mit synthetischen Ratings. Wie oft Lernende diese Umordnung tatsächlich sehen, ist nicht gemessen.
- Die Vorbereitung durch Codex hat keine Urteile eingetragen. Der Zweitdurchgang braucht eine andere Kennung als `claude-code` und muss auf dem dann aktuellen Prüfwert erfolgen. Nach der Nachbesserung von N1–N7 brauchen die 15 betroffenen Zeilen und alle Datensätze mit dadurch geändertem Prüfwert einen neuen Erstdurchgang.
