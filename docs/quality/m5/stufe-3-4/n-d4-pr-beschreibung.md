# M5 N-D · Stufe 4: Anwendungsaufgaben statt reiner Begriffsfragen (Katalog 45)

## Arbeitsschritt

Fünftes Paket der Nacharbeit N3/N4 ([Arbeitsplan](n3-n4-arbeitsplan.md)), zweiter Teil von N-D. Es bearbeitet für Stufe 4 die Befunde G-06, G-13 und A8: Das Fähigkeitsziel verlangt Anwendung, die Lektion prüft nur Begriffe.

Grundlage ist Phillips Entscheidung vom 15.12.2026, die Aufgabendeckung „gemischt“ zu schließen. Anwendungsaufgaben entstehen mit vorhandenen Aufgabentypen, hier mit neuen `CONTEXT_CHOICE`-Quellen. Wo keine sinnvolle Aufgabenform besteht, wird das Fähigkeitsziel ehrlich abgeschwächt.

Die Arbeit liegt auf `claude/quirky-fermi-bgy2k5`, Basis `main@24e8547` (N-D Stufe 3, #222).

## Was ändert sich?

### Acht neue Quellen für `CONTEXT_CHOICE`

Die Quellen liegen in `packages/exercises/src/level-four-context.ts` und sind über `context.ts` eingebunden. Jede Antwort wird aus der sichtbaren Quelle abgeleitet: aus den gedruckten Tönen, der genannten Tonart, dem Abschnitt eines Formverlaufs, den Teiltonnummern oder der Grundfrequenz, nie aus gespeicherten Metadaten. Frage, zwei Hinweise, Erklärung und Optionen gibt es in DE, en-US und en-GB.

| Quelle | Lektion | Aufgabe | Antwort folgt aus |
|---|---|---|---|
| `simultaneous-note` | Mehrstimmigkeit L1 | Zweistimmiger Takt → welcher Oberstimmenton setzt mit Ton *n* der Unterstimme ein | Einsatzzeiten aus den Notenwerten beider Stimmen |
| `chord-extension` | Erweiterte Akkorde L1 | Dominantseptakkord mit Zusatzton → 9, ♭9, ♯9 oder ♭5 | Intervall des einen Tons außerhalb von Grundton, großer Terz, Quinte und kleiner Septime |
| `secondary-dominant` | Angewandte Harmonik L1 | Folge I – V⁷/x – x in C-, G- oder F-Dur → Zielstufe ii bis vi | Grundton des Dominantseptakkords eine Quinte über dem Zielakkord, Stufe vom Anfangsakkord aus gezählt |
| `common-tone` | Vierstimmiger Satz L1 | Zwei leitereigene Dreiklänge im Quintabstand → gemeinsamer Ton | Schnittmenge der Tonnamen; genau ein Ton |
| `sonata-key-plan` | Sonatenform L1 | Haupttonart → Tonart des Seitensatzes in der Exposition | Verbreitetes Modell: Dur → Dominanttonart, Moll → Durparallele |
| `sonata-section` | Sonatenform L2 | Beschriebener Abschnitt (Themen und Tonarten) → Exposition, Durchführung oder Reprise | Seitensatz in anderer Tonart, Motive in wechselnden Tonarten, Seitensatz in der Haupttonart |
| `partial-interval` | Stimmungen L1 | Idealisierte Teiltöne *m* und *n* (1–4) → Intervall | Gekürztes Frequenzverhältnis 2:1, 3:2, 4:3 oder 3:1 |
| `tuning-frequency` | Stimmungen L2 | Unterer Ton in Hz → Frequenz der reinen bzw. gleichstufigen Quinte | f · 3/2 bzw. f · 2^(7/12), auf 0,1 Hz gerundet |

Mitgenutzt werden die Stufe-3-Quellen `common-chord` (Angewandte Harmonik L2), `motif-relation` (Analyse L1) und `period-ending` (Analyse L2) sowie `CADENCE_IDENTIFY` (Analyse L2). Analyse setzt die Phrasen- und Kadenzeinheit der Stufe 3 im Graphen voraus.

- **Neuer Parameter:** `sections`, nur für `sonata-section`. Er grenzt die gefragten Formteile ein; der Katalog nutzt ihn derzeit nicht.
- **Neue Quellarten:** `sonata`, `partials` und `frequency`. Sie sind Textquellen ohne Notenbild und ohne Klang.
- **Notenbeschreibung für Screenreader:** Bei zwei Stimmen in einem Takt nennt sie jetzt „Oberstimme“ bzw. „Unterstimme“. Bisher gab es keine zweistimmige Kontextquelle, deshalb ändert sich an bestehenden Beschreibungen nichts.
- **Bestehende Aufgaben:** Neue Themen und der neue Parameter ändern keine bestehende Aufgabe, denn das Thema wird aus `params.topics` gezogen. Der Prüfwertvergleich belegt das, auch für die Stufe-3-Lektionen mit den mitgenutzten Quellen.

### Auf die Karten abgestimmt

Die Quellen fragen nur ab, was die Karten derselben oder einer früheren Lektion einführen. Daraus folgen drei Abweichungen vom Plan:

- **Stimmungen L1:** Nur die Teiltöne 1–4. Die Karte „Grundfrequenz“ führt Oktave und Duodezime ein; die Quarte 4:3 ergibt sich daraus als Differenz. Terzen aus höheren Teiltönen sind auf keiner Karte eingeführt.
- **Stimmungen L2:** Gefragt wird nach Frequenzen statt nach Cent-Differenzen, die keine Karte einführt. Die Karte „Reine Quinte“ nennt 3:2, die Karte „Gleichstufige Stimmung“ den Halbton 2^(1/12). Die gleichstufige Quinte liegt immer als eigene Option neben der reinen.
- **Sonatenform L2:** Statt einer zweiten Tonartfrage wird ein Abschnitt dem Formteil zugeordnet. Die Karte „Reprise“ sagt „mit veränderter Tonartenordnung“, nennt die Tonika aber nicht ausdrücklich.
- **Erweiterte Akkorde L1:** Statt ♯11 gibt es ♭5. Die Karte „Alterierte Akkordtöne“ führt mit G7♭5 eine erniedrigte Quinte ein, keine ♯11.

### Katalog Stufe 4

| Lektion | Bisher | Neu |
|---|---|---|
| Mehrstimmigkeit L1 | MC[voices, alignment]×8 | MC×4 + `simultaneous-note`×4 |
| Erweiterte Akkorde L1 | MC[ninth, altered]×8 | MC×4 + `chord-extension`×4 |
| Angewandte Harmonik L1 | FUNCTION_ANALYSIS×8 | `secondary-dominant`×4 + FUNCTION_ANALYSIS×4 |
| Angewandte Harmonik L2 | MC[pivot, secondary]×4 + FUNCTION_ANALYSIS×6 | MC×4 + `common-chord`×4 + FUNCTION_ANALYSIS×2 |
| Vierstimmiger Satz L1 | MC[common, leading]×8 | MC×4 + `common-tone`×4 |
| Sonatenform L1 | MC[exposition, secondTheme]×8 | MC×4 + `sonata-key-plan`×4 |
| Sonatenform L2 | MC[development, recapitulation]×10 | MC×4 + `sonata-section`×6 |
| Analyse L1 | MC[motivic, sequence]×8 | MC×4 + `motif-relation`×4 |
| Analyse L2 | MC[phrase, harmonic]×10 | MC×4 + `period-ending`×3 + CADENCE_IDENTIFY×3 |
| Stimmungen L1 | MC[harmonics, fundamental]×8 | MC×4 + `partial-interval`×4 |
| Stimmungen L2 | MC[pureFifth, equal]×10 | MC×4 + `tuning-frequency`×6 |

- **Aufgabenzahl:** Die Zahl der Aufgaben je Lektion bleibt gleich.
- **Prüfungsvorlagen:** Die Reihenfolge ist so gewählt, dass die Verweise in `exam-templates.ts` weiter auf dieselbe Aufgabenart zeigen. In Angewandte Harmonik L1 stehen die Zwischendominanten deshalb vor der Stufenanalyse, damit Index 4 weiter `FUNCTION_ANALYSIS` ist. Ein neuer Test prüft das.
- **Ehrlich abgeschwächte Ziele**, ohne eindeutig automatisch prüfbare Anwendungsform:

  | Fähigkeit | Bisher | Neu |
  |---|---|---|
  | `forms.l4.sonata.s3` | Formbehauptungen belegen | Formteile zuordnen |
  | `analysis.l4.score.s3` | Analyse am Notenbild belegen | Analysebegriffe zuordnen |
  | `instruments.l4.orchestration.s1` | Tonumfänge prüfen | Tonumfang und Register erklären |
  | `instruments.l4.orchestration.s2` | Verdopplungen vergleichen | Verdopplungen erklären |

  en-US und en-GB: „Assign formal sections“, „Match analysis terms“, „Explain range and register“, „Explain doublings“.

### Bewusst offen

- **Instrumentieren L1:** Acht Begriffsfragen mit zwei Zielen (Tonumfang, Register) bleiben stehen. Ohne Instrumentenklang und belegte Umfangstabellen gibt es keine Anwendungsform. Das Ziel ist abgeschwächt, A13 (belegte Umfänge) folgt in N-L.
- **Sonaten-Tonartenfolge:** Das Modell ist in allen Texten als „verbreitetes Modell“ formuliert, mit dem Zusatz, dass einzelne Werke abweichen. Der Literaturabgleich folgt in N-L.
- **Fachliche Selbstprüfung:** Sie ist im nächsten Abschnitt offen gekennzeichnet.

### Fachlich nachgerechnet (Selbstprüfung)

Selbstprüfung durch Claude, keine unabhängige Fachprüfung. Jede neue Quelle ist über 64 Seeds gegen ein unabhängiges Orakel geprüft (`level-four-context.tonal.test.ts`):
- **`simultaneous-note`:** Eine eigene Notenwerttabelle ergibt denselben Oberstimmenton. Die Stimmen kreuzen sich nie.
- **`chord-extension`:** `tonal` `Interval.distance` vom Grundton ergibt `3M` und `7m` sowie genau einen weiteren Ton (`9M`, `9m`, `9A` oder `5d`). Alle vier Antworten kommen vor.
- **`secondary-dominant`:** Der mittlere Akkord ist laut `tonal` `Chord.detect` die Zwischendominante `Key.majorKey(...).secondaryDominants` der Antwortstufe. Der letzte Akkord ist der Dreiklang dieser Stufe. Alle fünf Stufen kommen vor.
- **`common-tone`:** `tonal` `Note.pitchClass` ergibt genau einen gemeinsamen Ton.
- **`sonata-key-plan` und `sonata-section`:** Dominante bzw. `Key.minorKey(...).relativeMajor` aus `tonal`. Alle drei Formteile kommen vor.
- **`partial-interval`:** Die Obertonreihe über C2 mit `tonal` `Interval.distance` gemessen.
- **`tuning-frequency`:** Die gleichstufige Quinte aus `tonal` `Note.freq('E5') / Note.freq('A4')`.
- **Gegenprobe:**
  - In jeder erzeugten Aufgabe ist genau eine Option richtig; alle anderen wertet `evaluateExercise` als falsch.
  - Drei absichtlich verfälschte Regeln ließen vier Orakeltests scheitern: Moll-Seitensatz auf der Dominante, 4:3 als Quinte, 9 und ♭9 vertauscht.

## Prüfwerte

- **Geändert:** 26 Datensätze, alle in Stufe 4, alle `entwurf`, Version 45: 11 Übungssätze, 11 Lektionen und 4 Fähigkeiten.
- **Neu oder entfernt:** keine Datensätze.
- **Unverändert:** Außerhalb von Stufe 4 ändert sich kein Prüfwert. Karten und Artikel bleiben ebenfalls unverändert.
- **Methode:** Vergleich mit `main@24e8547`, je Datensatz über alle 1.182 Datensätze. Die Tabelle steht am Ende.

## Neustart aktiver Durchgänge

Aktive Durchgänge der 11 geänderten Lektionen müssen neu starten, weil Version und Mischplan sich ändern.

## Wie wurde es geprüft?

- **Prüfbefehle:**
  - `pnpm check:content`, `check:i18n`, `check:curriculum`, `check:content:fingerprint`, `check:reviews`, `check:knowledge:v2`, `check:tutor:catalogue` und `-v2` (v2 neu erzeugt), `check:deno`;
  - `content:publish` und `curriculum:render`.
- **Statische Prüfungen:** `pnpm typecheck`, `pnpm lint` (8 GB) und Prettier.
- **Tests:**
  - Vitest in allen Paketen: content 1.834, exercises 829, i18n 621.
  - Neu sind `level-four-context.tonal.test.ts` (17 Fälle), `m5-n-d4.test.ts` (17) und `m5-n-d4-texts.test.ts` (15).
  - `pnpm test:tools` mit `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/opt/pw-browsers/chromium`: 448/448.
- **Anpassungen an bestehenden Tests:**
  - `m5-n-s4.test.ts` erwartet jetzt die Lektionsversion statt fest 43.
  - `feedback-media.test.ts` kennt die drei neuen Textquellen.
- **Gefunden und behoben:** Die Sprachprüfung der Stufentexte meldete in en-GB das Verb „measure“ in einem Hinweis; es heißt jetzt „find the interval“.
- **Nachtrag während der CI:** Der erste CI-Lauf scheiterte an einem Typfehler in `context-text.ts` (TS4111, `ratio` aus einer Indexsignatur). Lokal hatte ich `pnpm -s typecheck` nur an der Ausgabe gemessen; im stillen Modus erschien der Fehler dort nicht, und den Exitcode habe ich nicht geprüft. Korrigiert auf `['ratio']`; danach `pnpm typecheck` mit Exitcode 0, `pnpm lint` mit Exitcode 0 und die Orakeltests erneut grün.
- **Wissenssuche:** nicht neu am PG-Nachbau gemessen. Der Suchindex entsteht aus Artikeln und Karten, und deren Prüfwerte sind unverändert.
- **App-Tests (`apps/mobile`, `jest --runInBand`, 4 GB):** 862 von 862 bestanden in 109 Testdateien, ohne Speicherüberlauf.

## Nächster Schritt

N-B/G (Beispiele, Texte, Glossar, Graph), danach N-L (Literatur, einschließlich A13 und der Sonaten-Tonartenfolge).

## Prüfwerttabelle

| Datensatz | Art | Version | Status |
|---|---|---|---|
| `acoustics.l4.tuning.lesson1` | lessons | 43 → 45 | entwurf |
| `acoustics.l4.tuning.lesson1.exercises` | exerciseSets | 43 → 45 | entwurf |
| `acoustics.l4.tuning.lesson2` | lessons | 43 → 45 | entwurf |
| `acoustics.l4.tuning.lesson2.exercises` | exerciseSets | 43 → 45 | entwurf |
| `analysis.l4.score.lesson1` | lessons | 43 → 45 | entwurf |
| `analysis.l4.score.lesson1.exercises` | exerciseSets | 43 → 45 | entwurf |
| `analysis.l4.score.lesson2` | lessons | 43 → 45 | entwurf |
| `analysis.l4.score.lesson2.exercises` | exerciseSets | 43 → 45 | entwurf |
| `analysis.l4.score.s3` | skills | 16 → 45 | entwurf |
| `chords.l4.extensions.lesson1` | lessons | 43 → 45 | entwurf |
| `chords.l4.extensions.lesson1.exercises` | exerciseSets | 43 → 45 | entwurf |
| `forms.l4.sonata.lesson1` | lessons | 43 → 45 | entwurf |
| `forms.l4.sonata.lesson1.exercises` | exerciseSets | 43 → 45 | entwurf |
| `forms.l4.sonata.lesson2` | lessons | 43 → 45 | entwurf |
| `forms.l4.sonata.lesson2.exercises` | exerciseSets | 43 → 45 | entwurf |
| `forms.l4.sonata.s3` | skills | 16 → 45 | entwurf |
| `harmony.l4.applied.lesson1` | lessons | 43 → 45 | entwurf |
| `harmony.l4.applied.lesson1.exercises` | exerciseSets | 43 → 45 | entwurf |
| `harmony.l4.applied.lesson2` | lessons | 43 → 45 | entwurf |
| `harmony.l4.applied.lesson2.exercises` | exerciseSets | 43 → 45 | entwurf |
| `instruments.l4.orchestration.s1` | skills | 16 → 45 | entwurf |
| `instruments.l4.orchestration.s2` | skills | 16 → 45 | entwurf |
| `notation.l4.multivoice.lesson1` | lessons | 43 → 45 | entwurf |
| `notation.l4.multivoice.lesson1.exercises` | exerciseSets | 43 → 45 | entwurf |
| `satz.l4.voice-leading.lesson1` | lessons | 43 → 45 | entwurf |
| `satz.l4.voice-leading.lesson1.exercises` | exerciseSets | 43 → 45 | entwurf |
