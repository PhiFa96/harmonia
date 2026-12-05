# M5 Stufe 1 – Nachtrag W: Lösungstexte freier Eingaben (05.12.2026)

- Durchgang: Erstdurchgang, Prüfkennung `claude-code`, 05.12.2026. Kein Zweitdurchgang.
- Grundlage: `main@fda78cf` (Erstdurchgang Stufe 1, #187). Prüfmappe und Klangmappe mit `pnpm content:review-pack --level 1` und `pnpm content:sound-pack --level 1` neu erzeugt.
- Ergebnis: 36 Datensätze mit neuem Prüfwert, alle bestanden. Nichts ist `freigegeben`.

## 1. Befund

Der Erstdurchgang vom 04.12. hat Werkzeugbefund W festgehalten ([Bericht, Abschnitt 4](README.md#4-werkzeugbefund-w-kein-inhaltsfehler)). Bei Übungen ohne Auswahlmöglichkeiten band `tools/content-review/fingerprint.ts` als Lösungstext „Unbekannte Antwort“ / „Unknown answer“. Ursache: `choiceLabel` beschreibt nur Antworten, die unter `item.choices` stehen.

Der Bericht nannte vier Typen. Die Messung über alle Übungssätze des Katalogs zeigt **13 Typen**: `KEY_FIND`, `NOTE_PLACE`, `INTERVAL_BUILD`, `CHORD_BUILD`, `SCALE_BUILD`, `MELODY_DICTATION`, `RHYTHM_DICTATION`, `RHYTHM_TAP`, `SIGHT_SING`, `SING_INTERVAL`, `PLAY_BACK`, `MATCH` und `ORDER`. Bei `MATCH` und `ORDER` stehen zwar Einzelwerte in `item.choices`, die Gesamtantwort `match:<…>` bzw. `order:<…>` aber nicht. Hinzu kommt `KEYSIG_BUILD`, das derzeit in keinem Übungssatz vorkommt. In Stufe 1 betroffen sind `KEY_FIND`, `RHYTHM_TAP`, `MATCH`, `ORDER`, `SING_INTERVAL` und `SIGHT_SING`.

## 2. Änderung

`packages/exercises/src/feedback.ts` erhält `answerLabel(item, answer, locale)`. Die Funktion beschreibt jede gültige Antwort-ID lesbar. Antworten aus einer Auswahl gibt sie unverändert an `choiceLabel` weiter. Ungültige IDs bleiben „Unbekannte Antwort“. Sie verwendet nur vorhandene Bezeichnungsfunktionen und Texte, es gibt keine neuen Übersetzungsschlüssel.

| Typ | Darstellung (Beispiel DE / en-US) |
| --- | --- |
| `KEY_FIND` | Tonname der Taste. Trifft sie das Ziel, gilt dessen Schreibweise (`des¹` / `D♭4`), sonst die neutrale MIDI-Schreibweise. |
| `NOTE_PLACE`, `INTERVAL_BUILD` | geschriebener Ton (`dis¹` / `D♯4`) |
| `CHORD_BUILD` | alle Akkordtöne mit Komma (`gis¹, h¹, dis²`) |
| `SCALE_BUILD`, `KEYSIG_BUILD`, Diktate, Singen/Nachspielen, `ORDER` | geordnete Folge mit `→`. Ohne Vorzeichen erscheint „keine Vorzeichen“. |
| `RHYTHM_TAP` | „12 Notenanfänge: 0, 238, … ms“. Pulsaufgaben verwenden „4 gleichmäßige Grundschläge: …“ / „4 steady beats: …“. |
| `MATCH` | „Begriff – Erklärung“ je Paar, getrennt mit `·` |

`fingerprint.ts` bindet als Lösungstext nun `answerLabel` statt `choiceLabel`. Die Version des Verhaltensnachweises bleibt 1. So ändern sich nur Prüfwerte, deren Lösungstext sich tatsächlich ändert.

## 3. Prüfung

1. **Nur der fehlerhafte Text ändert sich.** Für alle Übungssätze des Katalogs, 64 Seeds, Erst- und Wiederholaufgabe und drei Sprachen wurde `choiceLabel` mit `answerLabel` verglichen. 94.848 Lösungstexte sind gleich, 36.480 ersetzen „Unbekannte Antwort“, 0 weichen anders ab. Nach der Änderung gibt keine Lösung mehr „unbekannt“ oder einen leeren Text aus.
2. **Unabhängige Nachrechnung Stufe 1.** Für die 18 betroffenen Übungssätze wurden die neuen Texte mit einem eigenen Rechenweg geprüft: 7.296 Fälle, 0 Abweichungen.
   - `KEY_FIND`: eigene MIDI-Formel und eigene Helmholtz-/wissenschaftliche Namensbildung
   - `RHYTHM_TAP`: Einsatzzeiten aus den Notendauern, Taktnenner und BPM, Haltebögen berücksichtigt
   - `ORDER`: eigene Sortierung nach Dauerwert bzw. Epochenfolge, je Richtung
   - `MATCH`: jeder Begriff mit seiner eigenen Erklärung
   - Singen: Zieltöne aus den Aufgabentönen
3. **Lesen.** Die neuen Lösungstexte wurden in der neu erzeugten Prüfmappe in allen drei Sprachen gelesen. Fachlich und sprachlich ohne Befund, die englischen Fachbegriffe kommen aus dem Glossar (`crotchet`/`quarter note` usw.). Bei Pulsaufgaben sprach die erste Fassung von „Notenanfängen“, obwohl dort gleichmäßige Schläge getippt werden. Das ist vor dem Eintrag korrigiert.
4. **Klang.** Die Klangmappe ist über den Prüfwert verschlüsselt und wurde deshalb neu aufgenommen: 1.419 Aufnahmen, 1.279 ok, 138 Befund, 2 nicht prüfbar. Für die elf betroffenen Übungssätze mit eigenen Aufnahmen wurden 576 neue Aufnahmen mit den alten verglichen. 566 sind byte-identisch, 10 weichen in ein bis zwei Samples um 1 LSB ab (Rundung, rund −96 dBFS). Ergebnis und Befundarten je Datensatz sind unverändert.
5. **Tests.** `packages/exercises/src/answer-label.test.ts` prüft alle 14 Typen in drei Sprachen, die Schreibweise bei `KEY_FIND`, Puls gegenüber Rhythmus, die Paarbildung bei `MATCH`, die Zurückweisung ungültiger IDs und die unveränderte Weitergabe von Auswahlantworten.

## 4. Protokoll

36 Zeilen mit neuem Prüfwert: 18 Übungssätze und die 18 Lektionen, die sie verwenden. Die Bemerkung jeder Zeile übernimmt das Urteil vom 04.12. für den unveränderten Teil und nennt die neu gelesenen Lösungstexte. Bereiche und Inhaltsversionen sind unverändert. Die übrigen 222 Datensätze von Stufe 1 behalten ihren Prüfwert und ihren Eintrag vom 04.12.

Übungssätze:
- `notation.l1.keyboard.keys`, `notation.l1.keyboard.steps`, `notation.l1.keyboard.accidentals`
- `notation.l1.register.match`
- `rhythm.l1.pulse.steady`, `rhythm.l1.pulse.tempo`, `rhythm.l1.pulse.groups`
- `rhythm.l1.values.notes`, `rhythm.l1.values.rests`
- `rhythm.l1.simple-meter.meter`, `rhythm.l1.simple-meter.count-in`, `rhythm.l1.simple-meter.read`
- `aural.l1.pitch-intervals.intervals`
- `history.l1.sources.sound`, `history.l1.sources.documents`, `history.l1.sources.context`
- `history.l1.overview.periods`, `history.l1.overview.genre`

Jeweils mit `.exercises` sowie die gleichnamigen Lektionen.

## 5. Weiterer Befund T (Tutor, offen)

Dieselbe Ursache betrifft den Tutor: `supabase/functions/_shared/tutor-tools.ts` gibt dem Modell bei diesen Typen `solutionLabel: "Unknown answer"` mit (neben der rohen Antwort-ID `solution`). Das ist eine Produktänderung mit eigener Werkzeugversion (`TUTOR_TOOL_VERSION`) und neuer Kalibrierung. Sie ist hier nicht enthalten und braucht eine eigene Entscheidung. `answerLabel` wäre dort direkt verwendbar.

## 6. Grenzen

- Die App selbst ist nicht geändert. Sie zeigt das Lösungsfeld bei freien Eingaben nicht an, sondern Lösungsbild und Erklärung.
- Kein menschliches Hören, keine Geräte, keine Screenreader (M6).
- Erstdurchgang und dieser Nachtrag laufen unter derselben Kennung. Der Zweitdurchgang braucht eine andere Kennung.
