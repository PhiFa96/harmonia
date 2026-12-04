# M5 Erstdurchgang Stufe 1 – Gesamtübersicht

- Durchgang: `erst` (Erstprüfung), Prüfdatum 2026-12-04, Prüfer: Claude Code (Fachbereiche durch fünf getrennte Prüfagenten, Befunde vom Hauptprüfer nachgeprüft)
- Prüfbereiche: `fachlich`, `sprache-de`, `sprache-en-us`, `sprache-en-gb`. **`notation` und `klang` sind nicht geprüft.** Sie folgen nach M5-V2 mit Klangbelegen und anwendbaren Prüfbereichen.
- Grundlage: Prüfmappe `pnpm content:review-pack --level 1` auf `main@b19e161`. Alle 258 Zeilen stimmen in id, Version und SHA-256 mit dem Prüfbogen überein.
- **Noch kein Eintrag in `release-log.json`.** M5-V2 stellt das Protokoll auf `schemaVersion: 2` um und lehnt v1-Einträge ab. Die JSON-Dateien hier sind die Vorlage für den späteren Import.

## Ergebnis

| Bereich | Datensätze | bestanden | nachbessern | Bericht |
| --- | --- | --- | --- | --- |
| Bereiche und Stufen | 12 | 11 | 1 | [bereiche-und-stufen.md](bereiche-und-stufen.md) |
| Notation (inkl. Fundament) | 66 | 63 | 3 | [notation.md](notation.md) |
| Rhythmus | 60 | 50 | 10 | [rhythmus.md](rhythmus.md) |
| Intervalle | 40 | 40 | 0 | [intervalle.md](intervalle.md) |
| Gehörbildung | 40 | 38 | 2 | [gehoer.md](gehoer.md) |
| Geschichte | 40 | 34 | 6 | [geschichte.md](geschichte.md) |
| **Summe** | **258** | **236** | **22** | |

**Fachlich wurde kein inhaltlicher Musiktheoriefehler gefunden.** Folgendes wurde jeweils mit eigener Rechnung, mit der Engine oder `tonal` und mit Literatur (MT21C, Open Music Theory, LibreTexts, Elson 1905) gegengeprüft und stimmt:
- Tonhöhen, Helmholtz- und wissenschaftliche Namen
- Intervalle
- Dauern, Taktarten und Zählzeiten
- Epochengrenzen
- alle Engine-Lösungen der Stichproben

Die Rhythmus- und Intervallprüfung erzeugte dafür zusätzlich viele eigene Seeds. Die 22 Befunde betreffen Didaktik, Grammatik und Lokalisierung sowie einen fachlich falschen Satz in einem Artikel.

## Befunde nach Ursache

Mehrere Befunde stammen aus gemeinsamen Textvorlagen. Eine Korrektur an der Vorlage behebt dann alle betroffenen Datensätze auf einmal.

**A. Hinweis 2 verrät die Lösung.** Hinweise 1–2 zählen für die 80-%-Regel, die Aufgabe ist damit ohne die geprüfte Fähigkeit lösbar.
- Hörintervalle: Hinweis 2 nennt die Halbtonzahl, die Optionen m3/M3/P4/P5 haben eindeutig 3/4/5/7 Halbtöne. Betroffen: `fundament.reading-and-listening.exercises`, `aural.l1.pitch-intervals.intervals.exercises`.
- Taktarten: „Gruppiere die Einheiten so: 1 + 1 + 1“, die Optionen unterscheiden sich nur in der Schlagzahl. Betroffen: `rhythm.l1.simple-meter.meter.exercises`, `rhythm.l1.simple-meter.count-in.exercises`.

**B. Fehlerhafte Textvorlagen.**
- `intervalExplanation` (EN): „The interval is major third.“, der Artikel fehlt. Betroffen: die beiden Hörintervall-Sätze aus A.
- `rhythmHint2`: „1 Notenanfänge“ / „1 note onsets“, es fehlt eine Pluralform. Betroffen: `rhythm.l1.simple-meter.read.exercises`.
- ORDER-Vorlage mit `order_periods_*`: „Bringe alle Angaben in die Reihenfolge Ordne die Epochen …“, die Vorlage bekommt einen ganzen Satz statt einer Wendung. Betroffen: `history.l1.overview.periods.exercises`.
- `listeningExplanation_observation`: Die Antwort wird ohne Anführungszeichen als Subjekt eingesetzt („Mindestens zwei Töne beginnen zugleich ist … überprüfbar“). Betroffen: `history.l1.overview.observation.exercises`.

**C. Englischer Satz- oder Titelanfang klein.** Ein Glossarverweis steht ohne die vorhandene `_cap`-Form.
- `area.intervals`
- `notation.l1.register.article`
- `rhythm.l1.pulse.card-rhythm`, `rhythm.l1.pulse.card-tempo`, `rhythm.l1.pulse.article`
- `rhythm.l1.values.card-short-rests` und `rhythm.l1.values.article`

Ohne Fehlerstatus, aber gleiche Ursache: die EN-Optionen „leap / step / repeated note“ in `intervals.l1.size.motion.exercises`.

**D. Einzelne Texte.**
- `notation.l1.staff.article`: Der Satz „Dieser Übungssatz fragt allein den Tonnamen E“ ist falsch. Der Satz fragt alle Stammtöne von e¹ bis f² (Registerzweifel Z-8 bestätigt).
- `rhythm.l1.values.card-shapes`: US „a eighth note“.
- `rhythm.l1.values.card-long-rests`: GB „On the staff“ statt „stave“.
- `rhythm.l1.values.article` übernimmt diese Kartenfehler.
- `history.l1.overview.card-forces`: „The performing forces describes“.
- `history.l1.overview.card-evidence`: „Source label may give“, der Artikel fehlt.
- `history.l1.overview.card-coexistence`: „Many styles coexist since 1900“, richtig ist das Present Perfect.
- `history.l1.overview.article` übernimmt diese drei englischen Fehler.

**E. Fähigkeitsgraph.** `aural.third-fourth-fifth` setzt nur `aural.pitch-direction` voraus. Karten und Hinweise verwenden aber Halbtonzählung und Intervallnummern, die vorher nicht eingeführt werden. Es gibt zwei Wege:
- eine Graphkante zu `interval.semitone-distance` beziehungsweise `interval.generic-size` ergänzen,
- oder die Karten so umschreiben, dass sie ohne diese Begriffe auskommen.

## Registerzweifel

Alle Registerzweifel der 258 Datensätze wurden einzeln beurteilt. Die Details stehen in den Bereichsberichten.

Als Fehler bestätigt:
- Z-8 (Notation)
- Z1 (Gehör: Halbtonzahl in Hinweis 2)
- die beiden Graphzweifel zu `aural.third-fourth-fifth`

Als Abdeckungslücken bestätigt, aber nicht als Fehler gewertet:
- Linie und Zwischenraum werden nicht ausdrücklich abgefragt.
- Halb- und Ganzton werden nicht an Tasten abgefragt.
- Das Auflösungszeichen kommt nie im Notenbild vor.

Offen bleiben nur Fragen zur Hörbarkeit. Sie gehören zum Klangdurchgang.

## Nebenbefunde außerhalb Stufe 1

Diese Befunde gehören zur Stufe-2-Prüfung:
- `scales`-Bereichstitel: „scales and keys“ ist kleingeschrieben.
- Fähigkeitstitel zur Dur-Vorzeichnung: „mit bis zu zwei Kreuze“, richtig ist „Kreuzen“ (Glossar-Nominativ im Dativ).
- `context-text.ts`: Der Schlüsselname im Screenreader-Text ist kleingeschrieben.

## Grenzen

- Notenbild, Klang, Hörbarkeit, Latenz und Gerätedarstellung sind nicht geprüft.
- Wikipedia war zeitweise nicht abrufbar (HTTP 429). Die Aussagen stützen sich dann auf MT21C, Open Music Theory, LibreTexts, Elson 1905 und eigene Rechnung.
- Nicht eingesehen: Grove, MGG, Grout/Burkholder und eine deutsche Lehrbuchquelle zur Tritonus-Terminologie.
- Der Zweitdurchgang muss nach ADR 0087 unabhängig erfolgen, mit anderer Prüferkennung und auf dem dann aktuellen Prüfwert.
