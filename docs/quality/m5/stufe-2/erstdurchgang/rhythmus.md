# M5 Erstdurchgang Stufe 2 – Prüfpaket Rhythmus

- Durchgang: `erst`, Prüfdatum 2026-12-07, Prüfkennung: `claude-code`
- Grundlage: `main@d66a207` (Notation #196 und Inhaltsvalidierung #197 gemergt), Katalog und Fähigkeitsplan 34. Prüfpakete aus [pruefpakete.md](../pruefpakete.md), Vorbereitung in [vorbereitung.md](../vorbereitung.md).
- Prüfmappe mit `pnpm content:review-pack --level 2` erzeugt; daraus stammen die Prüfwerte. Die Klangliste der Vorbereitung ([klangbefunde.tsv](../klangbefunde.tsv)) wurde ausgewertet. Neu aufgenommen wurde nicht (siehe Grenzen).
- Das Paket umfasst 51 Datensätze. Neun davon haben aus Stufe 1 schon einen Erstdurchgangseintrag mit unverändertem Prüfwert: `area.rhythm` und acht gemeinsame Fähigkeiten (`rhythm.barlines`, `beat-group`, `measure-fill`, `meter-simple`, `note-values`, `pulse`, `read-basic`, `rests`). Sie bekommen keinen neuen Eintrag. **Eingetragen werden 42 Zeilen.**

| Art | Zeilen | bestanden | nachbessern |
| --- | ---: | ---: | ---: |
| Stufe, Einheiten | 3 | 3 | 0 |
| Fähigkeiten | 7 | 7 | 0 |
| Lektionen | 6 | 1 | 5 |
| Übungssätze | 6 | 1 | 5 |
| Karten | 18 | 8 | 10 |
| Artikel | 2 | 0 | 2 |
| **Summe** | **42** | **20** | **22** |

Die 20 bestandenen Zeilen gehen nach dem Import auf `in_pruefung`, nicht auf `freigegeben`. Die 22 Zeilen mit `nachbessern` bleiben `entwurf`. Für die Freigabe fehlt der unabhängige Zweitdurchgang nach ADR 0087 mit einer anderen Kennung als `claude-code`.

## 1. Methode

**Texte.** Alle Katalogtexte der 42 Datensätze wurden in DE, en-US und en-GB mit aufgelösten Glossarbegriffen gelesen, dazu die Aufgabenvorlagen der drei verwendeten Typen (`CONTEXT_CHOICE` mit fünf Rhythmusthemen, `RHYTHM_TAP`, `METER_IDENTIFY`) in `packages/i18n/src/messages/`. Geprüft wurden Fachaussagen, Notenwertnamen (US quarter/eighth, GB crotchet/quaver), Schreibweisen und die Übereinstimmung von Text, Beispiel und Aufgabe.

**Nachrechnung.** Ein eigener Prüfer hat alle sechs Übungssätze über die 64 Seeds des Prüfwerts nachgerechnet, jeweils Erstaufgabe und Wiederholung: 1.024 Aufgaben. Die Theorie-Engine dient nicht als Orakel.
- Dauerfragen (`dotted-duration`, `tied-duration`, `crossbar-duration`, `triplet-duration`): Der Prüfer summiert die notierten Werte mit eigenen exakten Brüchen. Punkt: Wert × 3/2. Triole `{3:2}`: Wert × 2/3. Haltebögen verbinden gleiche Tonhöhen, auch über den Taktstrich. Ergebnis in Viertelnotenwerten gegen die Lösungs-ID `quarters:n/d`.
- Synkope: eigenes Kriterium. Ein Ton beginnt zwischen zwei Viertelschlägen und klingt einschließlich Bindung über den nächsten Viertelschlag. Ergebnis gegen `boolean:yes|no`.
- `RHYTHM_TAP`: Einsatzzeiten aus dem Notenbild (Pausen ohne Einsatz, gebundene Noten ohne neuen Einsatz, Triolen zu je einem Drittel der Viertel) beim angegebenen Tempo gegen die Lösungs-ID `taps:<…>`. Zusätzlich Einzähltakt mit dem Grundschlag der Taktart (6/8: punktierte Viertel).
- `METER_IDENTIFY`: Zahl und Wert der Grundschläge aus der sichtbaren Taktangabe (3/4: drei Viertel, 6/8: zwei punktierte Viertel) gegen die Lösung.
- Jeweils auch: Lösung unter den Optionen, Wiederholung mit anderer fachlicher Antwort.

**Notenbilder.** Ein Kontaktbogen in Chromium zeigt 15 Notenbilder: jede Quellform der Generatoren `dotted-duration`, `tied-duration`, `crossbar-duration`, `syncopation` und `triplet-duration`, Tippaufgaben in 4/4 (Triolen), 3/4 und 6/8 sowie ausgewählte Kartenbeispiele (`card-compare`, `card-eighth`, `card-three`, `card-simple`, `card-compound`, `card-group`, `card-rests`, `card-distinguish`). Geprüft wurden Balken, Triolenklammern, Haltebögen, Punkte und die Gruppierung von Pausen und Noten im Takt. Die übrigen Kartenbeispiele wurden aus ihrer Quellnotation beurteilt, nicht als Bild.

**Klang.** Die 518 Rhythmuszeilen der Klangliste wurden nach Befundart, Messwert und Datensatz ausgewertet (Abschnitt 5).

## 2. Ergebnis der Nachrechnung

**0 Abweichungen in 1.024 Aufgaben.**

| Übungssatz | Aufgaben | Inhalt |
| --- | ---: | --- |
| `dotted-tied.foundation` | 128 | punktierte Achtel, Viertel, Halbe: 3/4, 3/2, 3 Viertelnotenwerte |
| `dotted-tied.practice` | 128 | drei Bindungsquellen, auch über den Taktstrich |
| `dotted-tied.apply` | 256 | Bindung über den Taktstrich (2, 3, 4 Viertelnotenwerte), Synkope ja/nein |
| `subdivision.foundation` | 256 | Dauer dreier Triolenachtel; Mittippen von Triolen in 2/4, 3/4, 4/4 |
| `subdivision.practice` | 128 | 3/4 oder 6/8: Zahl und Wert der Grundschläge |
| `subdivision.apply` | 128 | Mittippen in 6/8 mit Pausen bei 60, 72, 90 |

Alle Lösungen stehen unter den Optionen. Alle Wiederholungen ändern die fachliche Antwort, wo der Typ das verlangt.

## 3. Befunde (nachbessern)

| Nr. | Bereich | Stelle | Befund | Vorschlag |
| --- | --- | --- | --- | --- |
| R1 | sprache-en-gb | `levelTwoDottedTied` und `levelTwoSubdivision` en-GB in `authored-content.json` | Fehler beim Ersetzen der US-Begriffe:<br>– `fractionBody`: „three crotchets of one crotchet value“ (gemeint: drei Viertel *eines* Viertelnotenwerts), „These tasks explicitly bar duration“ (US „measure“ ist hier Verb), „A dotted half“<br>– `fractionCaption`: „Dotted half“<br>– `eighthBody`: „three sixteenths to one“<br>– `groupCaption`: „Quarter plus quaver …“<br>– Freitext „meter“ statt „metre“ in `dotBody`, `threeBody`, `simpleBody`, `distinguishBody`<br>– `lesson2` „Barlines“, während Karte und Glossar „bar line“ schreiben | „three quarters of one crotchet value“, „explicitly measure duration“, „A dotted minim“, „Dotted minim“, „three semiquavers to one“, „Crotchet plus quaver …“, `$t(glossary:meter)` oder „metre“, „Bar lines and syncopation“ |
| R2 | sprache-en-gb | `messages/en-gb.ts`: `contextHint2_syncopation` (Z. 116), `contextHint1_triplet-duration` (Z. 122) | „An quaver …“: Der Artikel wurde beim Ersetzen von US „eighth“ nicht angepasst. | „A quaver …“. Dazu eine Prüfregel in `check:i18n`: „an“ vor konsonantisch beginnendem Wort und US-Notenwertnamen im aufgelösten en-GB-Text. |
| R3 | notation | Generator `packages/exercises/src/context.ts` (Themen `dotted-duration`, `tied-duration`, `crossbar-duration`), Karte `card-compare` | Im 4/4-Takt verdecken einige Pausen und Noten die Taktmitte (Zählzeit 3). Die Notationspraxis teilt den 4/4-Takt für Pausen und für synkopierte Werte sichtbar in zwei Hälften:<br>– `dotted-duration`, Viertel: `X/4. r/4 r/4.` (Viertelpause auf 2+ über die Mitte, punktierte Viertelpause)<br>– `dotted-duration`, Achtel: `X/8. r/16 r/2.` (punktierte Halbe Pause ab Zählzeit 2)<br>– `tied-duration`: `X/8~ X/4 r/4 r/4.`<br>– `crossbar-duration`: zweiter Takt `X/4 r/2 r/4` (halbe Pause ab Zählzeit 2)<br>– `card-compare`: `G4/4. A4/4~ A4/8 r/4`; die Viertel A4 beginnt auf 2+ und überdeckt Zählzeit 3 ohne Bindung | `X/4. r/8 r/2`; `X/8. r/16 r/4 r/2`; `X/8~ X/4 r/8 r/2`; `| X/4 r/4 r/2`; Karte `G4/4. A4/8~ A4/4 r/4` oder `G4/4. r/8 A4/4~ A4/8 r/8`. Die Summen und Lösungen bleiben gleich. |
| R4 | didaktisch | Antwortbeschriftung `exercise.contextFraction` über `packages/exercises/src/context-text.ts:157`; IDs aus `context.ts:159` | Ganzzahlige Werte erscheinen als Bruch mit Nenner 1: „3/1 × Viertelnotenwert“, „2/1 ×“, „1/1 ×“. Betroffen sind alle Dauerfragen, bei `triplet-duration` immer die Lösung („1/1 ×“). | Anzeige „3 ×“, „2 ×“, „1 ×“; nur die Beschriftung ändern, IDs `quarters:n/d` bleiben. |
| R5 | didaktisch | Thema `syncopation` in `context.ts` (drei feste Quellen auf C4); `contextExplain_syncopation` | Nur eine Quelle ist eine Synkope (`r/8 C4/8~ C4/4 C4/2`), zwei sind keine. Eine Wiederholung nach falschem „nein“ zeigt deshalb immer dasselbe Notenbild, und bei acht Aufgaben je Lektion kehren die Bilder oft wieder. Die Tonhöhe ist immer C4. Die Erklärung nennt nur das allgemeine Kriterium, nicht die Stelle im Beispiel. | Mehr Quellen, zum Beispiel ja: `r/8 X/8~ X/4 X/2`, `X/4 r/8 X/8~ X/4 X/4`, `X/2 r/8 X/8~ X/4`, `X/8 X/4 X/8 X/2`; nein: `X/4 X/4 X/2`, `X/8 X/8 X/4 X/2`, `X/4. X/8 X/2`, `X/4 r/8 X/8 X/2`, `X/4~ X/4 X/2`. Das mehrdeutige Muster Viertel–Halbe–Viertel vermeiden. Tonhöhe aus dem Pool. Erklärung mit Platzhaltern für Einsatz und überbrückten Schlag. |
| R7 | didaktisch | `subdivision.practice` (`METER_IDENTIFY`, `meters: ["3/4","6/8"]`), Optionen aus `rhythm.ts:300–306` | Es gibt nur zwei Antwortmöglichkeiten („drei Viertel“ oder „zwei punktierte Viertel“). Raten trifft zur Hälfte; zehn Aufgaben mit mindestens 80 % erreicht man durch reines Raten mit etwa 5,5 % Wahrscheinlichkeit. Gerade der typische Fehler „6/8 = sechs Achtelschläge“ ist keine Option. | Ablenker zur Grundschlagzahl und zum Grundschlagwert ergänzen, zum Beispiel „6 Grundschläge, Achtel“ und „3 Grundschläge, Achtel“ (6/8) bzw. „6 Grundschläge, Achtel“ (3/4). |
| R9 | sprache-de, sprache-en | `crossbarBody` (DE „Auch seine Veränderung …“, EN „Its alteration …“); `syncopationCaption` DE („auf der zweiten Achtelhälfte“) | „Veränderung“ und „alteration“ sind keine Fachbegriffe für das Versetzungszeichen. „Achtelhälfte“ ist kein üblicher Ausdruck. | DE „Auch sein Versetzungszeichen gilt über die Bindung hinweg weiter.“; EN „Its accidental also carries through the tie.“; DE „Einsatz auf der zweiten Achtel, gehalten über die nächste Viertel“ |

Belege zu R3 (Taktmitte im 4/4-Takt, Gruppierung von Pausen):
- The Open University, OpenLearn, „An introduction to music theory“, Abschnitt 4.2 (Pausen und ihre Gruppierung im Takt). https://www.open.edu/openlearn/history-the-arts/music/an-introduction-music-theory/content-section-4.2
- David Darling, Encyclopedia of Music, „rest“. https://daviddarling.info/encyclopedia_of_music/R/rest.html
- Skoove, „Rest symbols“. https://skoove.com/blog/rest-symbols

Elaine Gould, *Behind Bars*, wurde nicht im Primärtext eingesehen.

**Zuordnung zu den Zeilen:**

| Datensatz | Befunde |
| --- | --- |
| `rhythm.l2.dotted-tied.card-dot` | R1 |
| `rhythm.l2.dotted-tied.card-eighth` | R1 |
| `rhythm.l2.dotted-tied.card-fraction` | R1 |
| `rhythm.l2.dotted-tied.card-compare` | R3 |
| `rhythm.l2.dotted-tied.card-crossbar` | R9 |
| `rhythm.l2.dotted-tied.card-syncopation` | R9 |
| `rhythm.l2.subdivision.card-three` | R1 |
| `rhythm.l2.subdivision.card-simple` | R1 |
| `rhythm.l2.subdivision.card-group` | R1 |
| `rhythm.l2.subdivision.card-distinguish` | R1 |
| `rhythm.l2.dotted-tied.article` | R1, R3, R9 |
| `rhythm.l2.subdivision.article` | R1 |
| `rhythm.l2.dotted-tied.foundation.exercises` und Lektion `foundation` | R3, R4 |
| `rhythm.l2.dotted-tied.practice.exercises` und Lektion `practice` | R3, R4 |
| `rhythm.l2.dotted-tied.apply.exercises` und Lektion `apply` | R1 (`lesson2`), R2, R3, R4, R5 |
| `rhythm.l2.subdivision.foundation.exercises` und Lektion `foundation` | R2, R4 |
| `rhythm.l2.subdivision.practice.exercises` und Lektion `practice` | R7 |

Bestanden sind: Stufe, beide Einheiten, die sieben neuen Fähigkeiten, Übungssatz und Lektion `subdivision.apply` sowie die Karten `card-tie`, `card-chain`, `card-count`, `card-equal`, `card-tap`, `card-compound`, `card-same-total`, `card-rests`.

Die Nummern R6 und R8 sind Hinweise ohne Fehlerstatus (Abschnitt 4).

## 4. Hinweise ohne Fehlerstatus

- H1 (R6) `card-syncopation`: Der Text beschreibt nur die hier geprüfte Form (Einsatz zwischen den Schlägen, über den nächsten Schlag gehalten). Er grenzt das ausdrücklich ein („diese einfache Synkope“, „für diese Aufgabe“). Ein Satz zum weiteren Begriff (Betonung auf leichter Zählzeit, auch ohne Bindung) wäre hilfreich, ist aber nicht falsch weggelassen.
- H2 (R8) `triplet-duration`: Die Antwort ist immer „1 Viertelnotenwert“, nur Tonhöhe und Ort ändern sich. Eine Variation (zwei Triolengruppen = 2, Triolenviertel `{3:2}` in der Halben = 2) würde echtes Rechnen verlangen. Sie setzt aber Triolenformen voraus, die der Notensatz derzeit nicht unterstützt (nur Achteltriolen innerhalb einer Viertel).
- H3 `card-eighth` (`G4/8. G4/16 G4/2.`) und `card-three` (`… G4/2.`): Eine punktierte Halbe auf Zählzeit 2 überdeckt die Taktmitte. Diese Schreibweise ist in der Praxis verbreitet und wird nicht einheitlich abgelehnt. Klarer wäre `… G4/4 G4/2`.
- H4 en-US schreibt „barline“ (`crossbarTitle`, `crossbarCaption`, `lesson2`), das Glossar „bar line“. Beide Schreibungen sind im US-Englisch üblich (wie H2 im Paket Notation).
- H5 Kontaktbogen: Triolenklammern, Balken nach Zählzeiten in 3/4 (2+2+2) und 6/8 (3+3) sowie Haltebögen über den Taktstrich sind korrekt gesetzt. Die unter R3 genannten Pausen sind im Bild so zu sehen, wie die Quelle sie angibt.

## 5. Klang

| Messbefund | Anzahl | Datensätze | Beurteilung |
| --- | ---: | --- | --- |
| `einsatz-fehlt` | 282 | `subdivision.foundation.exercises` (240), Karten `card-tap`, `card-equal`, `card-three`, `card-compound`, `card-simple`, `card-distinguish`, `card-group`, `card-eighth`, beide Artikel | Alle Beispiele verwenden eine einzige Tonhöhe (G4, im Übungssatz C4/F4/G4/A4). Kein fehlender Einsatz liegt auf dem ersten Ton der Aufnahme. Die erwarteten Zeitpunkte (0,272 s, 0,494 s, 0,717 s …) sind Wiederanschläge derselben Taste im Abstand einer Triolenachtel oder Achtel bei ♩ = 90. Der Detektor erkennt dort keinen ausreichenden Pegelanstieg. Grenze des Detektors, gleiche Beurteilung wie in Stufe 1; kein Hinweis auf falschen Inhalt. |
| `nachklang` | 113 | `dotted-tied.foundation.exercises` (30), `subdivision.practice.exercises` (49), `subdivision.apply.exercises` (34) | Ausklingen der vorangehenden Note in eine notierte Pause, höchstens 3 ms über der Grenze. Unhörbar, kein Notationsfehler. |

Ob schnelle Wiederanschläge derselben Tonhöhe (Triolenachtel bei ♩ = 60–90) auf echten Lautsprechern getrennt hörbar sind, kann die Messung nicht entscheiden. Das gehört auf die M6-Hörliste, zusammen mit dem gleichen Fall aus Stufe 1. Gehört wurde nichts.

## 6. Grenzen

- Kein menschliches Hören, keine Geräte, keine Screenreader. Die Schriftdarstellung ist nur in Chromium geprüft.
- Keine neue Klangaufnahme. Bewertet wurde die Liste der Vorbereitung. Die Rhythmusinhalte sind seit der Vorbereitung unverändert (Katalog 34); die Messdateien selbst wurden nicht erneut geöffnet.
- Literatur: für R3 drei Online-Quellen (oben); Gould nicht im Primärtext. Sonst dieselbe Grundlage wie in Stufe 1 (MT21C, Open Music Theory, eigene Rechnung). Grove, MGG und deutschsprachige Lehrwerke wurden nicht eingesehen.
- R7 ist eine didaktische Bewertung mit einer einfachen Ratewahrscheinlichkeit (Binomialverteilung, p = 0,5, n = 10, mindestens 8). Wie oft Lernende tatsächlich raten, ist nicht gemessen.
- Der Zweitdurchgang braucht eine andere Kennung als `claude-code` und muss auf dem dann aktuellen Prüfwert erfolgen. Nach der Nachbesserung von R1–R9 brauchen die 22 betroffenen Zeilen und alle Datensätze mit dadurch geändertem Prüfwert einen neuen Erstdurchgang. Pläne für Codex: [codex-plaene.md](../codex-plaene.md).
