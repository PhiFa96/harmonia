# M5 N5 · Stufen 3–4: Nacharbeit nach dem Erstdurchgang (Katalog 49)

## Arbeitsschritt

Gesammelte Nacharbeit zu den Befunden H3-1 bis H3-11 und H4-1 bis H4-15 aus dem [Erstdurchgang der Stufen 3–4](erstdurchgang/README.md) (#229, #230). Danach folgt ein neuer Erstdurchgang der geänderten Zeilen, wieder als Selbstprüfung gekennzeichnet.

Die Arbeit liegt auf `claude/project-thread-oewfu6`, Basis `main@9119d86`.

## Was ändert sich?

### Texte (H3-1, H3-4 bis H3-7, H3-9, H3-10, H4-1, H4-7, H4-8, H4-10 bis H4-12, H4-14, H4-15)

| Befund | Änderung |
|---|---|
| H3-1 | 35 Platzhalter-Bildunterschriften der Stufe 3 („Eigenes schematisches Notenbeispiel“ u. ä.) beschreiben jetzt, was das Beispiel zeigt, in DE, en-US und en-GB. Sie sind sichtbar und zugleich die Bildbeschreibung für Screenreader. |
| H3-4 | Kadenznamen in den englischen Lerntexten kommen aus dem Glossar (`cadenceAuthentic`, `cadencePlagal`, `cadenceHalf`, `cadenceDeceptive`); en-GB sagt damit wie die Aufgaben „perfect/plagal/imperfect/interrupted cadence“. |
| H3-5 | `rondoBody` (DE): „nicht automatisch gleich viele Takte“. |
| H3-6 | `rondoCaption` (en): „bars/measures 1, 3 and 5“ im Plural über das Glossar. |
| H3-7 | „motif“ einheitlich über das Glossar (en-US „motive“, en-GB „motif“). |
| H3-9 | Begriffsoptionen sind Begriffe, keine Kartentitel: „Transposition“, „Partiturlesen“, „Lead Sheet“, „Handschrift“, „Edition“, „Aufnahmedatum“, „Zeitzeugeninterview“ (en entsprechend). |
| H3-10 | Lead-Sheet-Karte nennt die Endungen 7, maj7, m7 und ø7, die die Aufgaben fragen. |
| H4-1 | Begriffsoption „Akkolade“ über das Glossar statt „Mehrere Systeme“. |
| H4-7 | „Vom Blatt singen“ ist nach ADR 0089 durch „Inneres Hören“ ersetzt, mit eigener Definition. |
| H4-8 | Verdeckte Parallelen: „zwei Stimmen gehen gleichgerichtet in eine reine Quinte oder Oktave“ statt „beide Stimmen springen“. |
| H4-10 | Parallelen sind über Stammtöne definiert („denselben reinen Zusammenklang über fünf oder acht Stammtöne, auch im Einklang“), nicht über 7/12 Halbtöne; die Definition nennt den Begriff nicht (Test `knowledge-leak`). |
| H4-11 | Satzaufgaben zeigen Lernenden weder „Entwurf“ noch „keine fachliche Freigabe“: Typname „Vierstimmiger Satz“, „Eine mögliche Lösung“, „Alle Bedingungen dieser Aufgabe sind erfüllt. Andere Lösungen sind möglich.“ Der Entwurfshinweis bleibt nur in den internen Vorschauansichten. Das betrifft auch die Satzlektionen der Stufe 5. |
| H4-12 | en-GB „leading note“ in den Satzrückmeldungen. |
| H4-14 | en: „partial 1 is the fundamental“ statt „partial 1 1 times as fast“; Teiltöne schwingen „at n times the fundamental frequency“. |
| H4-15 | Hinweis 1 bei gleichstufigen Quinten nennt 2^(7/12) ≈ 1,498 statt auf 3:2 zu führen. |

### Doppelte Aufgaben (H3-2, H4-6)

`RHYTHM_DICTATION` hat eine Stufe 3 mit vier zusätzlichen Rhythmen (zehn statt sechs). `aural.l3.dictation.lesson2` und `aural.l4.preparation.lesson2` verwenden sie mit `distinctTasks`; kein Durchgang wiederholt eine Aufgabe.

### Anwendungsaufgaben (H3-3, H3-8, H3-11, H4-2 bis H4-5, H4-9, H4-13)

Neue `CONTEXT_CHOICE`-Quellen in `packages/exercises/src/rework-context.ts`. Antworten folgen aus der sichtbaren Quelle, nie aus Metadaten:

| Quelle | Frage | Lektion |
|---|---|---|
| `diatonic-seventh` | Stufe eines notierten Vierklangs in einer Durtonart (Imaj7 … viiø7) | Septakkorde S3 L3 |
| `instrument-family` | Orchesterfamilie nach der Klangerzeugung, nicht nach dem Material (Metallflöte, Saxophon, Horn, Xylophon, Kontrabass pizzicato, Pauken) | Instrumentenfamilien S3 L3 |
| `two-five-one` | fehlender Akkord einer II–V–I-Folge | Jazz/Pop S3 L2, Jazz-Voicings S4 L3 |
| `guide-tone` | Septime von II → Terz von V, oder Terz von II bleibt als Septime von V | Jazz-Voicings S4 L1 |
| `system-note` | Ton im oberen Notensystem, der mit dem Zielton im unteren einsetzt | Mehrstimmigkeit S4 L3 |
| `syncopation-stress` | gehaltener Ton nach dem Schlag über Zählzeit 3, über den Taktstrich oder keiner | Komplexe Rhythmen S4 L2 |
| `hemiola` | Gruppierung zweier 3/4-Takte: 3+3 oder 2+2+2 | Komplexe Rhythmen S4 L3 |
| `chord-doubling` | verdoppelter Akkordton eines vierstimmigen Dreiklangs | Erweiterte Akkorde S4 L3 |
| `voice-range` | die eine Stimme außerhalb ihres Umfangs (Grenzen aus `satbOptions`) | Stimmführung S4 L3 |
| `modulation-confirm` | Modulation (Kadenz in neuer Tonika) oder Tonikalisierung (Rückkehr) | Angewandte Harmonik S4 L3 |

Jazz-Voicings S4 L2 nutzt die vorhandene Quelle `chord-extension`. Die Aufgabenzahlen je Lektion bleiben 8/10/12; insgesamt weiter 1.876 Aufgaben.

Zielanpassungen, weil die Aufgaben lesen statt ausführen:

- Komplexe Rhythmen s2: „Triolen ausführen und Synkopen lesen“ (H4-3; Triolen bleiben Tippaufgaben).
- Erweiterte Akkorde s3: „Verdopplungen im Akkord bestimmen“; die Karte `card-spacing` sagt jetzt, wie man Verdopplungen bestimmt (H4-4).

Karten mit dem nötigen Wissen:

- Jazz-Voicings `card-guidetones`: Septime einen Halbton abwärts zur Terz, Terz bleibt als Septime.
- Jazz-Voicings `card-extensions`: ♭9, ♯9 und ♭5 vom Grundton aus bestimmen.

Nach der Wertung spielen Akkordfolgen (`two-five-one`, `guide-tone`, `modulation-confirm`) ihren Klang, bei `two-five-one` mit dem fehlenden Akkord. Instrumentbeschreibungen haben keinen Klang (Klavierklang wäre irreführend).

## Prüfwerte

- **Geändert:** 143 Datensätze, alle auf Version 49 und `entwurf`: 90 in Stufe 3, 47 in Stufe 4 und die sechs Satzlektionen und -sätze der Stufe 5 (H4-11, gemeinsame Rückmeldetexte).
- **Zurückgefallen:** 16 Zeilen von `in_pruefung` auf `entwurf`: `chords.l4.extensions.article`, `.card-spacing`, `.s3`, `forms.l3.designs.lesson1.exercises`, `.lesson2`, `.lesson2.exercises`, `.lesson3.exercises`, `forms.l3.phrases`, `.lesson3.exercises`, `.s1`, `harmony.l3.cadences.lesson1.exercises`, `.lesson2.exercises`, `jazzpop.l4.voicings.article`, `.card-extensions`, `.card-guidetones`, `rhythm.l4.complex.s2`.
- **Unverändert:** Stufen 1 und 2.
- **Methode:** Vergleich aller 1.182 Prüfwerte mit `main@9119d86`. Kein Datensatz steht auf Version 49, ohne dass sich sein Prüfwert geändert hat.

## Neustart aktiver Durchgänge

Die 41 Lektionen auf Version 49 müssen neu starten.

## Wie wurde es geprüft?

- **Prüfbefehle** (Exitcode 0): `pnpm check:content`, `check:i18n`, `check:curriculum`, `check:content:fingerprint`, `check:reviews`, `check:knowledge:v2`, `check:tutor:catalogue`, `check:tutor:catalogue-v2` (v2 neu erzeugt), `check:deno`; `content:publish` und `curriculum:render`.
- **Statische Prüfungen:** `pnpm typecheck`, `pnpm lint` (8 GB), Prettier.
- **Tests:** Vitest content 1.859, exercises 869, i18n 670, alle bestanden; App-Tests (`apps/mobile`, `jest --runInBand`, 4 GB) 890/890 in 109 Dateien; `pnpm test:tools` mit `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` 450/450 und 43/43.
- **Neue Tests:**
  - `packages/exercises/src/rework-context.tonal.test.ts`: jede neue Quelle über 64 Seeds gegen `tonal` oder eigene Tabellen (Key.majorKey, Chord.detect, Note.transpose, eigene Notenwert-, Familien- und Umfangstabellen); genau eine richtige Option; alle Texte rendern in DE, en-US und en-GB ohne Platzhalter; en-GB ohne „half step“, „leading tone“, „measure“.
  - `packages/content/src/m5-n5.test.ts`: Katalog 49, neue Aufgaben in den zwölf Lektionen, `distinctTasks` der Rhythmusdiktate.
  - Nachrechnungswerkzeug `tools/content-review/stage-three-four-oracle.mjs`: eigene Regeln für die zehn neuen Quellen. Ad-hoc über 640 Aufgaben (64 Seeds je Quelle) ohne Abweichung, 832 Gegenproben gleich; `stage-three-four.test.mjs` (16 Seeds, alle Lektionen) besteht.
- **Angepasste Tests:** `part-writing.test.ts` (Satzlektionen auf 49), `m5-n-l.test.ts` (Katalog mindestens 48), `feedback-media.test.ts` (Instrumentquelle ohne Klang).
- **Fachlich nachgerechnet:** Selbstprüfung durch Claude, keine unabhängige Fachprüfung. Die Literatur zu Verdopplung, Hemiole und Leittonführung im II–V–I ist in N-L nicht eigens abgeglichen; die Karten formulieren die Regeln als verbreitete Konvention.

## Grenzen

- Alle Inhalte bleiben `entwurf`; nichts ist fachlich freigegeben.
- Synkopen und Hemiolen werden gelesen, nicht getippt; das Ziel ist entsprechend formuliert.
- Klänge sind Klavierklang.

## Nächster Schritt

Neuer Erstdurchgang der 143 geänderten Zeilen als Selbstprüfung, danach Zweitdurchgang durch eine Person.
