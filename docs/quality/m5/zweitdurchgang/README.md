# Zweitdurchgang Stufen 1–2 · Vorbereitung und Anleitung

Stand 11.12.2026, `main@bfd2e48`, Katalog 39. Der Zweitdurchgang ist die zweite, unabhängige Fachprüfung der Lerninhalte von Release A (Umfang `kern-v1`). Er wird von einer **Person** durchgeführt, nicht von Claude. Erst wenn beide Durchgänge denselben aktuellen Prüfwert bestätigen, darf ein Datensatz auf `freigegeben` gehen. [ADR 0087](../../../decisions/0087-freigabe-nur-mit-gebundenem-pruefnachweis.md) · [Freigabeverfahren](../../../plan/m5-freigabeverfahren.md)

## 1. Ausgangslage

Alle 598 Datensätze der Kern-Hülle stehen auf `in_pruefung`. Jeder hat einen bestandenen Erstdurchgang am aktuellen Prüfwert. Keiner hat einen Zweitdurchgang oder einen offenen Eintrag `nachbessern`.

| Art | Stufe 1 | Stufe 2 | Summe |
| --- | ---: | ---: | ---: |
| Bereiche (`areas`) | 6 | 2 | 8 |
| Stufen (`levels`) | 6 | 7 | 13 |
| Einheiten | 13 | 17 | 30 |
| Fähigkeiten | 40 | 51 | 91 |
| Lektionen | 37 | 49 | 86 |
| Übungssätze | 37 | 49 | 86 |
| Karten | 107 | 147 | 254 |
| Wissensartikel | 13 | 17 | 30 |
| **Summe** | **259** | **339** | **598** |

Die Spalte „Stufe“ zählt jede Zeile einmal, in der ersten Stufenmappe, in der sie vorkommt. Stufe 2 setzt auf Stufe 1 auf; deren Zeilen erscheinen in der Stufe-2-Mappe noch einmal, werden aber nur einmal bewertet.

**Wichtig für die Einordnung:** Alle Erstdurchgänge stammen von Claude unter der Kennung `claude-code`. Ein Teil davon prüft Korrekturen, die Claude selbst geschrieben hat (K4 und K5 in Stufe 2). Gerade deshalb muss der Zweitdurchgang unabhängig urteilen.

## 2. Wer prüft

- Eine Fachperson mit sicheren Kenntnissen in allgemeiner Musiklehre und Gehörbildung, etwa eine Musiklehrkraft oder Musikstudierende im Hauptstudium. Für die Bereiche en-US und en-GB braucht es sicheres Englisch. Eine Zeile wird in allen ihren Bereichen von derselben Person beurteilt; Teilbereiche lassen sich nicht getrennt eintragen.
- Die Prüfkennung ist frei wählbar, muss sich aber von `claude-code` unterscheiden, zum Beispiel Name oder Kürzel. Groß- und Kleinschreibung und zusätzliche Leerzeichen zählen dabei nicht als Unterschied. Sie steht dauerhaft im Repository. Wer nicht namentlich erscheinen möchte, wählt ein Kürzel; die Zuordnung hält Phillip außerhalb des Repositorys fest.
- Das Datum muss am oder nach dem 11.12.2026 liegen.

## 3. Unterlagen erzeugen und übergeben (technischer Teil)

Diese Schritte führt Phillip oder eine technische Hilfe aus, nicht die prüfende Person. Voraussetzungen: Checkout von `main`, `pnpm install`, Chromium für die Klangaufnahmen.

```bash
pnpm content:review-pack --level 1
```

```bash
pnpm content:review-pack --level 2
```

```bash
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/pfad/zu/chromium pnpm content:sound-pack --level 1
```

```bash
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/pfad/zu/chromium pnpm content:sound-pack --level 2
```

```bash
pnpm content:second-round --prepare
```

Der letzte Befehl liest den Zweitbogen der Kern-Hülle aus R7 (`content:publish --dry-run --second-review-sheet`). Er prüft jede Zeile gegen die Stufenmappen und das Protokoll. Er bricht ab, wenn eine Mappe veraltet ist, und listet Zeilen ohne aktuellen Erstnachweis unter `notReady` auf. Er schreibt:

| Datei unter `artifacts/quality/m5-pruefmappe/` | Inhalt |
| --- | --- |
| `stufe-1/`, `stufe-2/` | Prüfmappen als HTML, offline im Browser lesbar, mit Klangaufnahmen unter `klang/` und der Hörliste `hoerliste-stufe-N.json`. |
| `zweitdurchgang/pruefbogen-zweit.csv` | Tabelle zum Ausfüllen, eine Zeile je Datensatz. |
| `zweitdurchgang/pruefbogen-zweit.json` | Derselbe Bogen im Format des Protokolls, Runde `zweit`. |

Die Mappen sind groß (zuletzt rund 460 MB für Stufe 1 und 735 MB für Stufe 2, überwiegend Audio). Für die Übergabe die beiden Stufenordner und die CSV-Datei zusammen packen. Die HTML-Seiten verlinken Bilder und Klänge relativ, die Ordnerstruktur muss daher erhalten bleiben. Die Unterlagen sind Arbeitsmaterial und gehören nicht ins Repository.

Ändert sich vor der Rückgabe ein Inhalt, ändert sich sein Prüfwert. Die Rückwandlung lehnt den Bogen dann ab; betroffene Zeilen sind mit neuen Unterlagen erneut zu prüfen.

## 4. Was zu prüfen ist (für die prüfende Person)

Jede Zeile nennt in der Spalte „Bereiche“, was für sie gilt. „bestanden“ heißt: In **allen** genannten Bereichen ist nichts zu beanstanden, was Lernende in die Irre führen könnte. Kleine stilistische Wünsche gehören in die Bemerkung und verhindern „bestanden“ nicht.

| Bereich | Prüffragen |
| --- | --- |
| `fachlich` | Stimmen Definitionen, Regeln und Lösungen? Sind Intervalle aus Stammtonabstand und Halbtonzahl bestimmt (C–E ist eine große Terz, C–Fes eine verminderte Quarte)? Ist genau eine Antwort richtig? Verraten Hinweis 1 und 2 die Lösung nicht? Erst Hinweis 3 darf die Lösung erklären. Hinweis 2 darf die Auswahl eingrenzen, aber nicht nur die Lösung übrig lassen. Setzt eine Aufgabe nichts voraus, was erst später kommt? |
| `sprache-de` | Rechtschreibung, Grammatik und Sätze, die Einsteiger ohne Vorwissen verstehen. Deutsche Tonnamen: H statt englisch B, B für englisch B♭; Moll-Tonarten klein („c-Moll“). |
| `sprache-en-us` | Amerikanische Schreibweise und Fachwörter: measure, quarter note, half step, staff, program. |
| `sprache-en-gb` | Britische Schreibweise und Fachwörter: bar, crotchet, semitone, stave, programme. Gelb markierte Felder in der Mappe zeigen US/UK-Abweichungen. |
| `notation` | Stimmen Notenbilder, Klaviaturen und Symbole mit Text und Lösung überein? Schlüssel, Vorzeichen, Hilfslinien, Notenwerte, Taktstriche, Balken lesbar und richtig? |
| `klang` | Passt der aufgenommene Klang zum Notenbild und zur Aufgabe (Tonhöhen, Rhythmus, Tempo, Einzähler, Bezugston)? Die Aufnahmen kommen aus dem App-Sampler im Browser. Lautsprecher, Kopfhörer und Latenz auf echten Geräten prüft M6 gesondert. |

So liest man die Mappe: Die Seite `index.html` jeder Stufe verlinkt die Einheiten. Je Übungsspezifikation zeigt die Mappe acht Beispielaufgaben und aufklappbar die Fehlerwiederholung. Der Prüfwert umfasst 64 Fälle je Spezifikation. Wer mehr sehen möchte, erzeugt die Vollmappe mit `--all-seeds`. Automatische Klangmessungen markieren Stellen zur Nachprüfung; ein Messbefund ist noch kein Fehler.

## 5. Unabhängig bleiben

- Zuerst selbst urteilen, dann vergleichen. Die Erstberichte stehen in der Spalte „Erstbericht“ und unten in Abschnitt 8. Sie erst nach dem eigenen Urteil über eine Einheit lesen.
- Was die Erstprüfung als „Hinweis“ eingestuft hat (Abschnitt 7), darf der Zweitdurchgang anders bewerten. Ein bekannter Hinweis ist kein Grund für „bestanden“.
- Fragen zur Bedienung beantwortet Phillip. Fachliche Rückfragen an Claude sind möglich, die Entscheidung trifft aber die prüfende Person. Solche Rückfragen gehören in den Bericht.

## 6. Ausfüllen und Rückgabe

1. `pruefbogen-zweit.csv` in LibreOffice Calc oder Excel öffnen. Trennzeichen ist das Semikolon, Zeichensatz UTF-8.
2. Je geprüfter Zeile in „Ergebnis“ `bestanden` oder `nachbessern` eintragen. „nachbessern“ braucht eine Bemerkung: Fundstelle, Sprache, was falsch ist, möglichst mit Vorschlag. Ungeprüfte Zeilen bleiben leer; Teilrückgaben sind möglich.
3. Die Spalten ID, Art, Version und Prüfwert nicht ändern, keine Zeilen löschen oder umsortieren. Die Rückwandlung prüft das und meldet jede Abweichung.
4. Als CSV speichern (Excel: „CSV UTF-8 (durch Trennzeichen getrennt)“).
5. Einen kurzen Bericht schreiben: Kennung, Datum, geprüfter Umfang, Vorgehen, Befunde je Zeilen-ID, Grenzen (zum Beispiel ohne Kopfhörer gehört). Er kommt nach `docs/quality/m5/zweitdurchgang/<kennung>-bericht.md`.

Danach im Repository (Phillip oder technische Hilfe):

```bash
pnpm content:second-round --from-csv /pfad/zu/pruefbogen-zweit.csv --reviewer <Kennung> --date <JJJJ-MM-TT> --report docs/quality/m5/zweitdurchgang/<kennung>-bericht.md
```

```bash
pnpm content:review --record artifacts/quality/m5-pruefmappe/zweitdurchgang/pruefbogen-zweit-ausgefuellt.json
```

```bash
pnpm check:content
```

Die Rückwandlung lehnt `claude-code` und jede andere Kennung aus dem Erstdurchgang ab. Der Import prüft den Prüfwert jeder Zeile erneut. `nachbessern` nimmt den Datensatz aus `in_pruefung` zurück auf `entwurf`. Protokoll, Katalog und Bericht gehen per Pull Request nach `main`. Die eigentliche Freigabe ist ein eigener Schritt (`content:release`, siehe [R7](../../../plan/release-a-r7-pr-beschreibung.md)).

## 7. Bekannte offene Hinweise aus dem Erstdurchgang

Die Erstprüfung hat diese Punkte gesehen und als nicht blockierend eingestuft. Der Zweitdurchgang entscheidet selbst.

| Kennung | Stelle | Kurzbeschreibung |
| --- | --- | --- |
| H1 (Stufe 1) | Karte `aural.l1.pulse-rhythm.card-values`, en-US/en-GB | Englischer Satz „All scores form the same complete four-four measure/bar“ holprig. |
| H2 (Stufe 1) | en-GB `glossary:repeatSign` | „repeat sign“ beibehalten, „repeat marks“ ebenfalls gebräuchlich. |
| H3 (Stufe 1) | `rhythm.l1.values.fill.exercises`, en | „Start/End repeat sign“ groß, „bar line“ klein. |
| N-1d (Stufe 1) | `notation.l1.staff.positions.exercises`, Hinweis 1 | „bevor du das Versetzungszeichen liest“ auch bei Noten ohne Vorzeichen. |
| H-1 | `levelTwoQualitiesBuild.familiesBody` | „In dieser Stufe … bis zur Oktave“, Stufe 2 behandelt auch zusammengesetzte Intervalle. |
| H-2 | `levelTwoMajor.patternBody`, DE | „Der Halbton liegt zwischen …“ statt Plural. |
| H-3 | `scales.l2.key-reading`, en-US | „B flat“ neben „B-flat“. |
| H-6 | `history.l2.period-contexts` | Uneinheitliche Großschreibung nach dem Doppelpunkt. |
| H-7 | CHORD_BUILD, en | „Write C minor triad …“ ohne Artikel. |
| H-10 | `scales.l2.major.foundation`, en-US | „Semitone steps“ neben „half steps“. |
| H-11 | `levelTwoSpelling.naturalCaption`, en-US | „cancelled“, im amerikanischen Englisch zulässig, aber seltener als „canceled“. |
| H-13 | `scales.l2.keys.*`, en-US | „towards/downwards“ statt amerikanisch üblicher „toward/downward“. |

Dazu kommen die in [offene-zweifel.json](../offene-zweifel.json) gesammelten Zweifel; die Mappe zeigt sie bei den betroffenen Datensätzen.

## 8. Erstberichte

| Bericht | Zeilen |
| --- | ---: |
| [Stufe 1, Erstdurchgang v2](../stufe-1/erstdurchgang-v2/README.md) | 180 |
| [Stufe 1, Nachtrag W](../stufe-1/erstdurchgang-v2/w-loesungstexte.md) | 16 |
| [Stufe 1, K3](../stufe-1/erstdurchgang-k3/README.md) | 63 |
| [Stufe 2, Notation](../stufe-2/erstdurchgang/notation.md) | 24 |
| [Stufe 2, Rhythmus](../stufe-2/erstdurchgang/rhythmus.md) | 19 |
| [Stufe 2, K2 Notation/Rhythmus](../stufe-2/erstdurchgang/k2-notation-rhythmus.md) | 40 |
| [Stufe 2, übrige Pakete](../stufe-2/erstdurchgang/uebrige-pakete.md) | 204 |
| [Stufe 2, K4](../stufe-2/erstdurchgang/k4-nacharbeit.md) | 38 |
| [Stufe 2, K5](../stufe-2/erstdurchgang/k5-nacharbeit.md) | 14 |

Die Zahl gibt an, für wie viele Zeilen der Bericht den gültigen Erstnachweis trägt.

## 9. Grenzen dieser Vorbereitung

- Die Werkzeuge sind lokal geprüft: Auswahl, Tabelle und Rückwandlung mit Tests, dazu ein Probelauf mit zwei ausgefüllten Zeilen bis zum Import in eine Speicherkopie. Mit einer echten prüfenden Person ist der Ablauf noch nicht erprobt.
- Ob Excel die Tabelle beim Speichern unverändert lässt, hängt von Version und Einstellung ab. Die Rückwandlung erkennt veränderte IDs und Prüfwerte, aber keine still veränderten Bemerkungen.
- Wer prüft, wie die Person gefunden und ob sie vergütet wird, entscheidet Phillip.
