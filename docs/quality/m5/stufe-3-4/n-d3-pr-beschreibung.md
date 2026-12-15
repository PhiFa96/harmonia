# M5 N-D · Stufe 3: Anwendungsaufgaben statt reiner Begriffsfragen (Katalog 44)

## Arbeitsschritt

Viertes Paket der Nacharbeit N3/N4 ([Arbeitsplan](n3-n4-arbeitsplan.md)), erster Teil von N-D. Es bearbeitet für Stufe 3 die Befunde G-06, G-13 und A8 (Fähigkeitsziel verlangt Anwendung, die Lektion prüft nur Begriffe) sowie G-04 (Septakkord-Umkehrungen ohne Einführung).

Grundlage ist Phillips Entscheidung vom 15.12.2026, die Aufgabendeckung „gemischt“ zu schließen. Anwendungsaufgaben entstehen mit vorhandenen Aufgabentypen, hier mit neuen `CONTEXT_CHOICE`-Quellen. Wo keine sinnvolle Aufgabenform besteht, wird das Fähigkeitsziel ehrlich abgeschwächt.

Die Arbeit liegt auf `claude/quirky-fermi-bgy2k5`, Basis `main@b78defa` (N-S Stufe 4, #221).

## Was ändert sich?

### Sieben neue Quellen für `CONTEXT_CHOICE`

Die Quellen liegen in `packages/exercises/src/level-three-context.ts` und sind über `context.ts` eingebunden. Jede Antwort wird aus der sichtbaren Quelle abgeleitet: aus den gedruckten Tönen, dem Tonartpaar oder der Art des Dossiers, nie aus gespeicherten Metadaten. Frage, zwei Hinweise, Erklärung und Optionen gibt es in DE, en-US und en-GB.

| Quelle | Lektion(en) | Aufgabe | Antwort folgt aus |
|---|---|---|---|
| `mode-identify` | Modi L1–L3 | Achttönige Tonleiter vom Grundton → Modus | Halbtonfolge der gedruckten Töne, verglichen mit der Intervalltabelle der Engine |
| `common-chord` | Modulation L1–L2 | Zwei Quintnachbarn in Dur → der Dreiklang, der in beiden leitereigen ist | Schnittmenge der leitereigenen Dreiklänge; genau eine Option liegt darin |
| `leading-tone-target` | Modulation L3 | Melodie in C-Dur mit einem neuen Versetzungszeichen → Zielton des Leittons | Einziger leiterfremder Ton, der einen kleinen Sekundschritt aufwärts auflöst |
| `motif-relation` | Phrasen L1–L2 | Zwei Takte → Wiederholung, Verschiebung oder Veränderung | Gleiche Töne; gleiche Stammtonschritte ab anderem Ton; geänderte Schritte |
| `period-ending` | Phrasen L3 | Zwei Phrasen in C-Dur → offen oder geschlossen | Schlusston jeder Phrase (C = geschlossen, im einfachen Modell) |
| `edition-evidence` | Methoden L1 | Fiktiver Editionsfall → Zusatz des Herausgebers, Lesart der Handschrift, offen, spätere Änderung | Art des Dossiers |
| `lead-sheet-symbol` | Jazz/Pop L1 | Vierklang in Grundstellung → Akkordsymbol (maj7, 7, m7, ø7) | Akkordbestimmung der Engine aus den gedruckten Tönen |

**Neuer Parameter:** `scaleModes`, nur für `mode-identify`, legt die gefragten Modi fest. Ionisch und Äolisch sind ab Lektion 1 eingeführt und bleiben immer Antwortmöglichkeiten. Lektion 1 bietet deshalb nur diese beiden an. Ab Lektion 2 stehen alle vier zur Wahl.

**Neue Quellart:** `edition`, nur für `edition-evidence`. Sie hat kein Notenbild und keinen Klang.

**Bestehende Aufgaben:** Neue Themen und der neue Parameter ändern keine bestehende Aufgabe, denn das Thema wird aus `params.topics` gezogen. Der Prüfwertvergleich belegt das: Außerhalb der geänderten Stufe-3-Datensätze ändert sich nichts.

### Katalog Stufe 3

| Lektion | Bisher | Neu |
|---|---|---|
| Modi L1 | MC[ionisch, äolisch]×8 | MC×4 + `mode-identify` (ionisch/äolisch)×4 |
| Modi L2 | MC[dorisch, mixolydisch]×6 + MATCH×4 | MC×4 + `mode-identify` (dorisch/mixolydisch)×4 + MATCH×2 |
| Modi L3 | MC×6 + MATCH×6 | `mode-identify`×6 + MC×3 + MATCH×3 |
| Modulation L1 | MC[pivot, commonTone]×8 | MC×4 + `common-chord`×4 |
| Modulation L2 | MC[tonicization, pivot]×10 | MC×6 + `common-chord`×4 |
| Modulation L3 | MC×6 + MATCH×6 | `leading-tone-target`×6 + MC×3 + MATCH×3 |
| Phrasen L1 | MC[motive, phrase]×8 | MC×4 + `motif-relation`×4 |
| Phrasen L2 | MC[phrase, antecedent]×10 | MC×6 + `motif-relation`×4 |
| Phrasen L3 | MC×6 + MATCH×6 | `period-ending`×6 + MC×3 + MATCH×3 |
| Formen L1 | MC[binary, ternary]×8 | MC×5 + `form-return`×3 |
| Methoden L1 | MC[manuscript, edition]×8 | MC×4 + `edition-evidence`×4 |
| Jazz/Pop L1 | CHORD_IDENTIFY×8 | CHORD_IDENTIFY×4 + `lead-sheet-symbol`×4 |

- **Aufgabenzahl:** Die Zahl der Aufgaben je Lektion bleibt gleich (8/10/12).
- **G-04:** Alle Septakkordaufgaben der Stufe 3 (`chords.l3.sevenths` L1–L3, `jazzpop.l3.harmony` L1–L3) haben jetzt `inversions: [0]`. Die Umkehrungen kommen erst in Stufe 4 (`chords.l4.extensions` L2) mit eigener Karte.
- **Ehrlich abgeschwächte Ziele**, ohne eindeutig automatisch prüfbare Anwendungsform:

  | Fähigkeit | Bisher | Neu |
  |---|---|---|
  | `harmony.l3.modulation.s2` | Tonikalisierung von Modulation trennen | Tonikalisierung und Modulation begrifflich trennen |
  | `forms.l3.phrases.s2` | Phrasen gliedern | Phrase und Vordersatz beschreiben |
  | `forms.l3.designs.s1` | Zweiteilige Form erkennen | Zwei- und dreiteilige Form unterscheiden |

### Abweichungen vom Plan, mit Begründung

- **Jazz/Pop L1:** Der Plan nannte `jazz-roots`. Diese Quelle fragt aber nach dem sozialen Kontext einer Quelle, nicht nach Akkordsymbolen. Neu ist deshalb `lead-sheet-symbol`.
- **Phrasen L1:** `motif-transform` aus Stufe 5 fragt Umkehrung und Krebs ab, die in Stufe 3 nicht eingeführt sind. Neu ist `motif-relation`. Es fragt genau die drei Beziehungen der Karte „Motiv“ ab: Wiederholung, Verschiebung und Veränderung.
- **Phrasen L3:** Statt `CADENCE_IDENTIFY` gibt es `period-ending`. Die Einheit setzt die Kadenzeinheit im Graphen nicht voraus; ein Kadenzvergleich hätte eine neue Kante gebraucht.
- **Formen L1:** `form-return` bleibt unverändert, um alte Seeds nicht zu verändern. L1 übernimmt die Quelle mit drei Aufgaben; die Karte „Dreiteilige Form“ führt die Wiederkehr schon ein. Das Ziel wurde passend formuliert.
- **Methoden L1:** Statt der geplanten Quellenart Autograph/Druck/Brief gibt es `edition-evidence`. Es passt zu den beiden Karten der Lektion, „Handschrift als Quelle“ und „Edition und Eingriff“.

### Bewusst offen

- **Funktionen L1:** Es bleibt bei T und D als einzigen Optionen. Das sind die beiden eingeführten Funktionen; ein dritter Ablenker würde Stoff aus Lektion 2 vorwegnehmen. Bei 8 Aufgaben braucht das Bestehen 7 richtige Erstantworten, reines Raten schafft das mit einer Wahrscheinlichkeit von 9/256 ≈ 3,5 %.
- **Instrumentenfamilien L1 und Partituren L1:** Je acht Begriffsfragen mit zwei Zielen bleiben stehen. Ohne Instrumentenklang bzw. ohne Vorgriff auf die B-Transposition aus Lektion 2 gibt es keine Anwendungsform. Offen für N-B/G.
- **Fachliche Selbstprüfung:** Sie ist im nächsten Abschnitt offen gekennzeichnet. Die Literaturprüfung folgt in N-L, etwa für „Vordersatz offen, Nachsatz geschlossen“ und für die Kennzeichnung von Herausgeberzusätzen mit eckigen Klammern.

### Fachlich nachgerechnet (Selbstprüfung)

Selbstprüfung durch Claude, keine unabhängige Fachprüfung. Jede neue Quelle ist über 64 Seeds gegen ein unabhängiges Orakel geprüft (`level-three-context.tonal.test.ts`):
- **`mode-identify`:** `tonal` `Scale.get` bestimmt aus den gedruckten Tönen genau einen Modus, und zwar denselben. Alle vier Modi kommen vor.
- **`common-chord`:** Die Dreiklänge aus `tonal` `Key.majorKey(...).triads` beider Tonarten ergeben genau eine gemeinsame Option, die Antwort.
- **`leading-tone-target`:** Genau ein Ton liegt außerhalb von C-Dur. `Interval.distance` zum Folgeton ist `2m`, der Folgeton ist die Antwort.
- **`motif-relation` und `period-ending`:** Eine eigene Stammton- bzw. Schlusstontabelle ergibt dieselben Antworten. Alle Antwortarten kommen vor.
- **`lead-sheet-symbol`:** `tonal` `Chord.detect` erkennt dasselbe Symbol.
- **Gegenprobe:**
  - In jeder erzeugten Aufgabe ist genau eine Option richtig; alle anderen wertet `evaluateExercise` als falsch.
  - Mit absichtlich falscher Antwortlogik in zwei Quellen schlugen die Orakeltests fehl.

## Prüfwerte

- **Geändert:** 37 Datensätze, alle in Stufe 3, alle `entwurf`, Version 44: 17 Übungssätze, 17 Lektionen und 3 Fähigkeiten.
- **Neu oder entfernt:** keine Datensätze.
- **Unverändert:** Außerhalb von Stufe 3 ändert sich kein Prüfwert. Karten und Artikel bleiben ebenfalls unverändert.
- **Methode:** Vergleich mit `main@b78defa`, je Datensatz über alle 1.182 Datensätze. Die Tabelle steht am Ende.

## Neustart aktiver Durchgänge

Aktive Durchgänge der 17 geänderten Lektionen müssen neu starten, weil Version und Mischplan sich ändern.

## Wie wurde es geprüft?

- **Prüfbefehle:**
  - `pnpm check:content`, `check:i18n`, `check:curriculum`, `check:content:fingerprint`, `check:reviews`, `check:knowledge:v2`, `check:tutor:catalogue` und `-v2` (v2 neu erzeugt), `check:deno`;
  - `content:publish` und `curriculum:render`.
- **Statische Prüfungen:** `pnpm typecheck`, `pnpm lint` (8 GB) und Prettier.
- **Tests:**
  - Vitest in allen Paketen.
  - Neu sind `level-three-context.tonal.test.ts` (15 Fälle), `m5-n-d3.test.ts` (17) und `m5-n-d3-texts.test.ts` (12).
  - `pnpm test:tools` mit `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/opt/pw-browsers/chromium`: 448/448. Dabei fand die K3-Regel einen Hinweis mit Halbtonzahl bei zwei Optionen; die Formulierung ist korrigiert.
- **Anpassungen an bestehenden Tests:**
  - `m5-n-s3.test.ts` erwartet jetzt die Lektionsversion statt fest 42.
  - `feedback-media.test.ts` kennt die Quellart `edition`.
- **Wissenssuche:** nicht neu am PG-Nachbau gemessen. Der Suchindex entsteht aus Artikeln und Karten, und deren Prüfwerte sind unverändert.
- **App-Tests (`apps/mobile`, `jest --runInBand`, 4 GB):** 862 von 862 bestanden, ohne Speicherüberlauf.

## Nächster Schritt

N-D Stufe 4 (Katalog 45), danach N-B/G und N-L.

## Prüfwerttabelle

| Datensatz | Art | Version | Status |
|---|---|---|---|
| `chords.l3.sevenths.lesson1.exercises` | exerciseSets | 42 → 44 | entwurf |
| `chords.l3.sevenths.lesson1` | lessons | 42 → 44 | entwurf |
| `chords.l3.sevenths.lesson2.exercises` | exerciseSets | 42 → 44 | entwurf |
| `chords.l3.sevenths.lesson2` | lessons | 42 → 44 | entwurf |
| `chords.l3.sevenths.lesson3.exercises` | exerciseSets | 42 → 44 | entwurf |
| `chords.l3.sevenths.lesson3` | lessons | 42 → 44 | entwurf |
| `forms.l3.designs.lesson1.exercises` | exerciseSets | 42 → 44 | entwurf |
| `forms.l3.designs.lesson1` | lessons | 42 → 44 | entwurf |
| `forms.l3.designs.s1` | skills | 16 → 44 | entwurf |
| `forms.l3.phrases.lesson1.exercises` | exerciseSets | 42 → 44 | entwurf |
| `forms.l3.phrases.lesson1` | lessons | 42 → 44 | entwurf |
| `forms.l3.phrases.lesson2.exercises` | exerciseSets | 42 → 44 | entwurf |
| `forms.l3.phrases.lesson2` | lessons | 42 → 44 | entwurf |
| `forms.l3.phrases.lesson3.exercises` | exerciseSets | 42 → 44 | entwurf |
| `forms.l3.phrases.lesson3` | lessons | 42 → 44 | entwurf |
| `forms.l3.phrases.s2` | skills | 15 → 44 | entwurf |
| `harmony.l3.modulation.lesson1.exercises` | exerciseSets | 42 → 44 | entwurf |
| `harmony.l3.modulation.lesson1` | lessons | 42 → 44 | entwurf |
| `harmony.l3.modulation.lesson2.exercises` | exerciseSets | 42 → 44 | entwurf |
| `harmony.l3.modulation.lesson2` | lessons | 42 → 44 | entwurf |
| `harmony.l3.modulation.lesson3.exercises` | exerciseSets | 42 → 44 | entwurf |
| `harmony.l3.modulation.lesson3` | lessons | 42 → 44 | entwurf |
| `harmony.l3.modulation.s2` | skills | 16 → 44 | entwurf |
| `history.l3.methods.lesson1.exercises` | exerciseSets | 42 → 44 | entwurf |
| `history.l3.methods.lesson1` | lessons | 42 → 44 | entwurf |
| `jazzpop.l3.harmony.lesson1.exercises` | exerciseSets | 42 → 44 | entwurf |
| `jazzpop.l3.harmony.lesson1` | lessons | 42 → 44 | entwurf |
| `jazzpop.l3.harmony.lesson2.exercises` | exerciseSets | 42 → 44 | entwurf |
| `jazzpop.l3.harmony.lesson2` | lessons | 42 → 44 | entwurf |
| `jazzpop.l3.harmony.lesson3.exercises` | exerciseSets | 42 → 44 | entwurf |
| `jazzpop.l3.harmony.lesson3` | lessons | 42 → 44 | entwurf |
| `scales.l3.modes.lesson1.exercises` | exerciseSets | 42 → 44 | entwurf |
| `scales.l3.modes.lesson1` | lessons | 42 → 44 | entwurf |
| `scales.l3.modes.lesson2.exercises` | exerciseSets | 42 → 44 | entwurf |
| `scales.l3.modes.lesson2` | lessons | 42 → 44 | entwurf |
| `scales.l3.modes.lesson3.exercises` | exerciseSets | 42 → 44 | entwurf |
| `scales.l3.modes.lesson3` | lessons | 42 → 44 | entwurf |
