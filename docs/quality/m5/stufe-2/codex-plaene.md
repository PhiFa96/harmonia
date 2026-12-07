# M5 Stufe 2 – Aufträge für Codex (07.12.2026)

Vier Aufträge aus den Erstdurchgängen [Notation](erstdurchgang/notation.md) und [Rhythmus](erstdurchgang/rhythmus.md), dem offenen Befund T aus dem [Nachtrag W](../stufe-1/erstdurchgang-v2/w-loesungstexte.md) und der Flake im Tutor-Paralleltest. Basis ist jeweils `main@d66a207` oder neuer.

| Plan | Branch | Inhalt | Ändert Prüfwerte | Abhängigkeit |
| --- | --- | --- | --- | --- |
| 1 | `codex/m5-k2-stufe-2-korrekturen` | Inhaltskorrekturen N1–N7 und R1–R9, Katalog 34 → 35 | ja | keine; die Befunde der vier offenen Pakete können vor dem PR ergänzt werden |
| 2 | `codex/keyboard-target-rule` | Klaviatur-Zielbilder über eine gemeinsame Regel | nein (Ziel) | keine |
| 3 | `codex/tutor-solution-label` | Befund T: `solutionLabel` mit `answerLabel`, Werkzeuge v4 | nein | keine |
| 4 | `codex/t-flake-3-tutor-wave` | T-Flake-3: Paralleltest des Tutor-Nachweises stabilisieren | nein | keine (D1 entschieden: Variante B) |

Für alle vier gilt (AGENTS.md):
- Codex übergibt einen getesteten Arbeitsbranch und eine PR-Beschreibung unter `docs/quality/…`. PR, CI, Review und Merge übernimmt Claude Code.
- Kein Status auf `freigegeben`, keine Einträge im Freigabeprotokoll. Urteile trägt nur Claude ein.
- Keine Modellkennungen im Repository.
- Nichts als geprüft, gehört oder live gemessen beschreiben, was nicht tatsächlich lief.

---

## Plan 1 – Inhaltskorrekturen Stufe 2 (K2)

**Ziel.** Alle `nachbessern`-Befunde der Pakete Notation (N1–N7) und Rhythmus (R1–R5, R7, R9) beheben. Muster ist M5-K1 (`docs/quality/m5/k1-pr-beschreibung.md`, `k1-pruefwertdiff.md`): Katalog und Fähigkeitsplan auf 35, jeder geänderte Datensatz und jede Lektion mit geänderter Quelle auf 35, Prüfwertdiff gegen die Basis.

**Schritte Notation** (Einzelheiten im [Bericht](erstdurchgang/notation.md#3-befunde-nachbessern)):
1. N1 `clefsStart.anchorBody` DE: „des Bassschlüssels“.
2. N2 `clefsStart.findBody` en-US: „practice“ (Verb im US-Englisch), en-GB bleibt „practise“.
3. N3 `levelTwoSpelling.edgesBody` en-US: „color“.
4. N4 `clefsStart.middleBody` und `scienceBody` in allen Sprachen ohne Reihenfolgezusage formulieren (der adaptive Ablauf `flow:2` ordnet um), etwa „Ein Teil der Fragen verlangt auch die Lage.“ / „Du übersetzt in beide Richtungen.“
5. N5 en-GB-Fassungen für `question_NOTE_PLACE` („empty stave“), `grandStaffHint1/2` und `grandStaffDescription` („stave“, „whole-bar rest“) in `messages/en-gb.ts`, möglichst über `$t(glossary:staff_one)`.
6. N6 Lösungsbild von `notation.l2.clefs-registers.names` (`feedbackMedia`): Töne unter C4 im Bassschlüssel, ab C4 im Violinschlüssel. Die Aufgabe selbst bleibt ohne Notenbild.
7. N7 `layoutGrandStaff` (`packages/notation/src/grand-staff.ts`): geschweifte Klammer (SMuFL `brace`, U+E000) statt eckiger Klammer. App (`GrandStaffView`) und Prüfmappe (`tools/content-review/pack.mjs`) zeichnen dieselbe Glyphe. Snapshot- und Layouttests anpassen.

**Schritte Rhythmus** (Einzelheiten im [Bericht](erstdurchgang/rhythmus.md#3-befunde-nachbessern)):
8. R1 en-GB in `authored-content.json` (`levelTwoDottedTied`, `levelTwoSubdivision`): `fractionBody` („three quarters of one crotchet value“, „explicitly measure duration“, „A dotted minim“), `fractionCaption` („Dotted minim“), `eighthBody` („three semiquavers to one“), `groupCaption` („Crotchet plus quaver, then quaver plus crotchet“), „meter“ → `$t(glossary:meter)` bzw. „metre“ in `dotBody`, `threeBody`, `simpleBody`, `distinguishBody`, `lesson2` „Bar lines and syncopation“.
9. R2 `messages/en-gb.ts`: „A quaver …“ in `contextHint2_syncopation` und `contextHint1_triplet-duration`.
10. R2 Prüfregel in `tools/check-content-language.mjs` oder `check:i18n`, angewendet auf aufgelöste en-GB-Texte aus Katalog **und** Aufgabenvorlagen:
    - „an“ vor konsonantisch gesprochenem Wort (vorhandene Ausnahmenliste aus K1 wiederverwenden);
    - US-Notenwertnamen (`quarter note`, `eighth note`, `half note`, `sixteenth`, `dotted half`, `dotted quarter`, `dotted eighth`) und Freitext „meter“. „quarter“ als Bruch („three quarters of“) und „measure“ als Verb ausdrücklich zulassen.
    - Testfälle für jeden Fehler aus R1/R2 und für die zugelassenen Ausnahmen.
11. R3 Generator `packages/exercises/src/context.ts`, Quellen mit sichtbarer Taktmitte:
    - `dotted-duration`: Viertel `X/4. r/8 r/2`, Achtel `X/8. r/16 r/4 r/2` (Halbe bleibt `X/2. r/4`);
    - `tied-duration`: `X/8~ X/4 r/8 r/2` statt `X/8~ X/4 r/4 r/4.`;
    - `crossbar-duration`: zweiter Takt `X/4 r/4 r/2` statt `X/4 r/2 r/4`;
    - Karte `card-compare`: `G4/4. r/8 A4/4~ A4/8 r/8`. Text und Bildunterschrift („tied quarter plus eighth“, „each of the two pitches lasts one and a half …“) bleiben so richtig. Die Alternative `G4/4. A4/8~ A4/4 r/4` verlangt im Text „eighth plus quarter“ in allen Sprachen.
    - Gemeinsamer Test für alle 4/4-Notenbilder dieser Themen und Karten: Keine Pause überdeckt Zählzeit 3, außer der Ganztaktpause. Eine ungebundene Note überdeckt Zählzeit 3 nur, wenn sie auf Zählzeit 1 beginnt (punktierte Halbe, Ganze).
12. R4 `packages/exercises/src/context-text.ts:157`: Ist der Nenner 1, die Beschriftung „n ×“ statt „n/1 ×“ ausgeben. Die IDs `quarters:n/d` bleiben unverändert, ebenso Wertung und gespeicherte Antworten. Gilt in DE/en-US/en-GB, auch in Lösungstexten (`answerLabel`) und im Tutor.
13. R5 Thema `syncopation`: Quellen erweitern und die Tonhöhe aus dem Pool nehmen.
    - Ja: `r/8 X/8~ X/4 X/2`, `X/4 r/8 X/8~ X/4 X/4`, `X/2 r/8 X/8~ X/4`, `X/8 X/4 X/8 X/2`.
    - Nein: `X/4 X/4 X/2`, `X/8 X/8 X/4 X/2`, `X/4. X/8 X/2`, `X/4 r/8 X/8 X/2`, `X/4~ X/4 X/2`.
    - Kein Muster Viertel–Halbe–Viertel, keine Halbe über die Taktmitte ohne Bindung.
    - Erklärung mit Platzhaltern für den Einsatz (z. B. „2+“) und den überbrückten Schlag bzw. für den Grund, warum keine Synkope vorliegt; DE/en-US/en-GB.
    - Die Antwortberechnung in `context.ts:218` bleibt das Orakel. Ein unabhängiger Test rechnet alle Quellen mit eigenen Brüchen nach.
14. R7 `METER_IDENTIFY` in `subdivision.practice`: mindestens zwei Ablenker zur Grundschlagzahl bzw. zum Grundschlagwert (z. B. „6 Grundschläge, Achtel“, „3 Grundschläge, Achtel“). Antwort-IDs und Beschriftungen DE/en-US/en-GB, Feedback, Tutor-Lösungstext und Hinweis 2 (Eingrenzung auf zwei Optionen wie in K1) mitziehen. Stufe-1-Sätze mit `METER_IDENTIFY` nicht ändern.
15. R9 `crossbarBody` DE „Auch sein Versetzungszeichen gilt über die Bindung hinweg weiter.“, en-US/en-GB „Its accidental also carries through the tie.“; `syncopationCaption` DE „Einsatz auf der zweiten Achtel, gehalten über die nächste Viertel“.

**Versionierung und alte Durchgänge.** R3, R5 und R7 ändern Generatoren, also die Aufgaben zu bestehenden Seeds. Vorher klären und in der PR-Beschreibung festhalten:
- Reicht die Versionserhöhung der Übungssätze und Lektionen wie in K1? `learning-evidence.ts` weist abweichende Lektionsversionen als `changed` zurück.
- Gibt es Wege, die alte Seeds mit dem aktuellen Generator erneut erzeugen: Ratings-Rückrechnung, FSRS, Wiederholungsfragen in Mischplänen anderer Lektionen, Einstufungsbank, Tutor-Kontext? Wenn ja, das neue Verhalten hinter einen expliziten optionalen Parameter legen; ohne Parameter bleibt der alte Pfad mit seiner Zufallsfolge (Muster ADR 0048/0060). Neue Ratingprofile für neue Antwortmengen (R7) getrennt halten.

**Abnahme.**
- `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm check:i18n`, `pnpm check:content`, `pnpm check:curriculum`, `pnpm check:deno`, `pnpm test:tools`.
- Neue Regressionstests für jeden Befund (Schema wie K1: Befund → Datensatz → Test).
- Prüfmappe Stufe 2 neu erzeugen (`pnpm content:review-pack --level 2`). Die Klangaufnahmen für die geänderten Rhythmus- und Notationssätze neu erzeugen (`pnpm content:sound-pack --level 2 --unit …`).
- `docs/quality/m5/k2-pruefwertdiff.md`: alle geänderten Prüfwerte mit Grund. `docs/quality/m5/k2-pr-beschreibung.md` mit Zuordnungstabelle.
- Das Freigabeprotokoll bleibt unverändert. Die 37 `nachbessern`-Zeilen (15 Notation, 22 Rhythmus) und alle Zeilen mit geändertem Prüfwert brauchen danach einen neuen Erstdurchgang durch Claude.

**Nicht Teil des Auftrags.** Hinweise H1–H5 (Rhythmus) und H1–H3 (Notation) nur umsetzen, wenn ausdrücklich gewünscht. Insbesondere keine Warnvorzeichen (Notation H3) und keine neuen Triolenformen (Rhythmus H2).

---

## Plan 2 – Klaviatur-Zielbilder über eine gemeinsame Regel

**Ausgangslage.** Seit #197 entscheidet `usesGrandStaffImage(score, staffPresentation)` in `@harmonia/notation`, ob ein zweisystemiges Katalogbeispiel als großes Lernbild gezeichnet wird. Klaviatur-Zielbilder werden aber an vier Stellen getrennt behandelt:
- App: `apps/mobile/src/components/keyboard-example.tsx` berechnet die markierten Tasten über `scoreTimeline(score, { bpm: 90 })`. `lesson-introduction.tsx` (ca. Z. 93) und `article-example.tsx` (ca. Z. 41) zeigen die Klaviatur, wenn `example.keyboard` gesetzt ist, und wählen das Notenbild unabhängig davon mit `usesGrandStaffImage`.
- Inhaltsvalidierung: `tools/validate-content-example.mjs` zeichnet bei Klaviatur immer `layoutGrandStaff` und prüft den Tastenbereich mit eigener Schleife.
- Prüfmappe: `tools/content-review/pack.mjs` hat `scorePitches` (Z. 111) und `keyboardSvg` (Z. 81) als eigene Kopien. Für `KEY_FIND` bildet sie den Eingabeausschnitt nach (Z. 134–141); dieselbe Logik steht in `apps/mobile/src/components/pitch-answer-input.tsx:86–94` und als `RANGES` in `piano-keyboard.tsx:50`.
- Halbtonfragen: `exercise-task.tsx` nutzt `intervalReadingKeyboardRange(item)`, die Prüfmappe ebenfalls (Z. 130).

Heute stimmen die Ergebnisse überein: 104 Katalogbeispiele mit Klaviatur, davon 10 zweisystemig, keine Abweichung zwischen `usesGrandStaffImage` und der Validierung, kein Ton außerhalb des Ausschnitts (eigene Zählung am 07.12.2026). Das Risiko ist die nächste Änderung an nur einer Stelle.

**Schritte.**
1. In `@harmonia/notation` eine gemeinsame Funktion für Katalog-Klaviaturen, z. B. `keyboardExampleTargets(score, range): { midi: number[]; outside: number[] }`. Sie verwendet `scoreTimeline(score, { bpm: 90 })` und `keyboardMidi`.
2. Die Darstellungsregel um die Klaviatur erweitern, z. B. `usesGrandStaffImage(score, staffPresentation, { keyboard: true })` oder eine neue Funktion `exampleStaffImage(score, staffPresentation, keyboard)` mit dem Ergebnis `'grand' | 'score'`. Festlegen: Zweisystemige Klaviaturbeispiele werden immer als großes Lernbild gezeichnet. Das schließt `staffPresentation: 'parts'` und mehrstimmige Takte aus; das Schema (`packages/content`) weist diese Kombination ab.
3. In `@harmonia/exercises` eine gemeinsame Funktion für den Eingabeausschnitt bei `KEY_FIND`, z. B. `keyFindKeyboardRange(item)`, mit `item.keyboardRange` oder der Stufe `PRACTICE_RANGE` → C3–C6 (48–84) → `PIANO_RANGE`.
4. Alle Verwender umstellen: `KeyboardExample`, `lesson-introduction.tsx`, `article-example.tsx`, `PitchAnswerInput`/`PianoKeyboard`, `pack.mjs` (`scorePitches`, `keyboardSvg`, `KEY_FIND`), `validate-content-example.mjs`.
5. Tests:
   - Eigenschaftstest über alle Katalogbeispiele mit Klaviatur: App-Auswahl, Prüfmappe und Validierung liefern dieselbe Bildart und dieselben markierten Tasten.
   - `KEY_FIND` über die 64 Prüfseeds aller Sätze: gleicher Ausschnitt in App und Prüfmappe.
   - Negativfälle: Ton außerhalb des Ausschnitts, zweisystemiges Klaviaturbeispiel mit `parts` oder mit Mehrstimmigkeit.

**Abnahme.** Kein Katalog- oder Textwechsel, keine Versionserhöhung. Vor dem PR mit `createProtocol(…).subject(…)` zeigen, dass sich kein Prüfwert ändert. Falls doch, abbrechen und Claude informieren. Prüfmappe Stufe 1 und 2 neu erzeugen und byte-gleich zur Basis vergleichen, oder Unterschiede einzeln begründen. `pnpm lint`, `typecheck`, `test`, `check:content`, `test:tools`, Web-Build.

---

## Plan 3 – Befund T: Lösungstext im Tutor

**Ausgangslage.** `supabase/functions/_shared/tutor-tools.ts:175` setzt `solutionLabel: choiceLabel(item, solution, request.locale)`. Für freie Eingaben (13 Typen, u. a. `KEY_FIND`, `RHYTHM_TAP`, `NOTE_PLACE`, `SING_INTERVAL`) liefert `choiceLabel` „Unbekannte Antwort“. Die Prüfmappe ist seit dem Nachtrag W auf `answerLabel` (`packages/exercises/src/feedback.ts:337`) umgestellt, der Tutor nicht.

**Schritte.**
1. `solutionLabel: answerLabel(item, solution, request.locale)`.
2. `TUTOR_TOOL_VERSION` in `packages/content/src/tutor.ts` von 3 auf 4. Prompt und Function übernehmen den Wert schon (`_shared/tutor-prompt.ts:27`, `tutor/index.ts:569`). Die Spalte `tutor_requests.tool_version` hat den Standardwert 2 aus Migration `20261020010000`; die Function setzt den Wert ausdrücklich. Keine Migration, solange das so bleibt.
3. Tests:
   - Deno: für jeden der 13 Typen ein Werkzeugaufruf, dessen `solutionLabel` gleich `answerLabel` ist und nicht „Unbekannte Antwort“/„Unknown answer“ lautet, in DE/en-US/en-GB.
   - `tools/tutor-smoke.ts`: Die Prüfung, dass `solutionLabel` im Hinweismodus nicht im Modellkontext steht (Z. 532–540), bleibt unverändert.
   - `pnpm check:tutor`, `pnpm check:tutor:catalogue`, `pnpm check:tutor:benchmark` (simuliert), `pnpm check:deno`; `pnpm db:test:tutor` lokal nur, wenn Docker verfügbar ist, sonst in der CI.
4. Doku: `docs/plan/tutor-backend.md` und CLAUDE.md-Eintrag „Werkzeuge 4“. Festhalten, dass eine neue echte Kalibrierung nötig ist. Keine Live-Messung behaupten.

**Abnahme.** Katalog, Inhaltsprüfwerte und Prompt-Version bleiben unverändert. Fünf CI-Jobs am finalen Head.

---

## Plan 4 – T-Flake-3: Tutor-Paralleltest

**Befund.** Der Supabase-Pflichtjob scheitert wiederholt im Paralleltest des Tutor-Nachweises (`tools/test-tutor.mjs`, Welle aus 60 gleichzeitigen `?view=attempt`-Anfragen; erwartet genau 30 × 200 und 30 × 429):

| CI-Lauf | Datum | Stelle | 200 | 429 | 500 | 503 |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| 47778924620 | 07.12. | `test-tutor.mjs:1077` | 10 | 29 | 1 | 20 |
| 47582224361 | 05.12. | `test-tutor.mjs:1077` | 5 | 19 | 11 | 25 |
| 47496199121 | 05.12. | `test-tutor.mjs:1082` | 30 | 29 | 1 | – |
| 47297689031 | 04.12. | `test-tutor.mjs:1077` | 7 | – | 36 | 17 |

Die Ursache ist eingegrenzt ([T-Flake](../../m2-befunde/triage.md#tutor-paralleltest--ursache-02122026), [T-Flake-2](../../m2-befunde/triage.md#t-flake-2--runtime-grenzen-02122026)): Die lokale Edge Runtime (Supabase CLI 3.5.0, `per_worker`) mustert Worker am CPU-Softlimit aus (500 `WorkerAlreadyRetired`) und bricht Verbindungen ab (leere 503). Ein unterstützter Schalter für das CPU-Limit ist für die CLI nicht belegt; der Upstream-Bericht liegt bei Phillip. Die Atomizität des Budgets prüft unabhängig davon `db:test:tutor:attempts` direkt in PostgreSQL.

**Entscheidung D1 (Phillip, 07.12.2026): Variante B.** Die Varianten zur Einordnung:
- A – Nur Wiederholung: Infrastrukturfehler der Welle (500 mit `worker_retired`, 503 ohne Body und ohne `servedBy: edge_runtime`) danach einzeln wiederholen. Lauf 47297689031 (53 Fehler) zeigt, dass das allein nicht reicht.
- B – **gewählt.** Begrenzte Parallelität plus Wiederholung: weiterhin 60 Anfragen, aber über einen Pool mit fester Parallelität (z. B. 10–12) statt 60 auf einmal. Danach Infrastrukturfehler wie in A. Die Rennen um das Budget bleiben möglich, die CPU-Spitze sinkt.
- C – Welle aus dem Pflichtjob in einen eigenen, nicht erforderlichen Job verschieben. Nicht empfohlen: Der Pflichtjob verlöre die einzige HTTP-Prüfung des Limits unter Parallelität.

**Schritte (Variante B).**
1. In `tools/test-tutor.mjs` einen kleinen Pool (`concurrency`, Standard per Konstante, über Umgebungsvariable nur nach oben begrenzt änderbar).
2. Infrastrukturfehler mit dem vorhandenen Klassifikator `tools/tutor-parallel-diagnostics.mjs` erkennen. Nur diese Klassen wiederholen, höchstens zweimal je Anfrage, nacheinander. Jede andere Abweichung (falscher Status, 200 ohne Nachweis, 429 ohne `Retry-After`) bleibt sofort ein Fehler.
3. Zusicherungen anpassen; bisher beweisen sie ein exaktes 30/30:
   - nie mehr als 30 Antworten 200 mit Nachweis, über Welle und Wiederholungen zusammen;
   - Zähler `tutor_attempt_limits.requests` am Ende genau 30 (`waveBudget`/Tabelle);
   - jede 200 bringt einen gültigen Nachweis; nach Erreichen von 30 nur noch 429 mit `rate` und `Retry-After` 1–60;
   - ist der Zähler höher als die Zahl der 200, darf die Differenz höchstens der Zahl der Infrastrukturfehler entsprechen (Anfrage gebucht, Antwort verloren). Diese Differenz im Diagnosebericht ausweisen.
4. Diagnose (`--wave-diagnostics`, Trace) unverändert nutzbar halten; die Zahl der Wiederholungen in die Ausgabe aufnehmen.
5. Tests für Pool, Klassifikation und Zusicherungen in `tools/tutor-parallel-diagnostics.test.mjs` bzw. einem neuen Node-Test mit simulierten Antworten.

**Grenzen.** Kein Test wird übersprungen, keine Erwartung entfernt. Keine Änderung an Function, Migration oder Budget (30 je Konto und 60 s). Keine Aussage über die gehostete Laufzeit.

**Abnahme.** Lokal 20 Wiederholungen von `pnpm db:test:tutor` ohne Wellenfehler, wenn Docker verfügbar ist. In der CI fünf aufeinanderfolgende Läufe des Supabase-Jobs am finalen Head ohne Wellenfehler (Claude stößt sie an). Ergebnis als neuer Abschnitt „T-Flake-3“ in `docs/quality/m2-befunde/triage.md`.

Unabhängig davon sind zwei andere Flakes bekannt, die dieser Auftrag nicht behandelt: der Liga/Rush-Browserfall in Lauf 46981144386 und ein Supabase-Start in Lauf 47517140509.
