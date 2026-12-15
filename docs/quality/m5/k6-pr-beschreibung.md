# M5-K6 – Offene Sprachhinweise der Stufen 1–2

## Arbeitsschritt

Kein Issue. Dieser Schritt behebt die Sprachhinweise, die nach den Erstdurchgängen der Stufen 1–2 noch offen waren. Grundlage ist `main@8f5f1e7` (#215). Katalog und Fähigkeitsplan gehen von 39 auf 40.

Phillip hat am 15.12.2026 entschieden, die Hinweise vor der Übergabe an die Fachperson zu beheben. Sonst hätte jede spätere Korrektur Einträge des Zweitdurchgangs ungültig gemacht. Codex hatte keine Kapazität, deshalb hat Claude die Nacharbeit selbst umgesetzt. Das Übergabeformat ist dasselbe wie bei K4 und K5: Prüfwertdiff und Zuordnungstabelle.

**Unabhängigkeit:** Der nächste Erstdurchgang dieser Zeilen prüft Claudes eigene Korrekturen. Der Bericht dazu muss das offen sagen. Der Zweitdurchgang durch eine Person mit anderer Kennung bleibt Pflicht.

## Was ändert sich?

| Hinweis | Änderung | Datensätze | Test |
| --- | --- | --- | --- |
| H1 (Stufe 1) | `auralRhythmStart.card8Body` in en-US/en-GB: „Each score shows one complete four-four measure/bar; its events must add up to the measure/bar length.“ | `aural.l1.pulse-rhythm.card-values`, Artikel | `m5-k6-texts.test.ts` „H1“ |
| H3 (Stufe 1) | `knowledge_barlines_repeatStart/End` in en-US klein: „start repeat sign“, „end repeat sign“, wie die übrigen Taktstrichbegriffe. en-GB übernimmt den Text. Damit ist auch Hinweis 2 („Narrow your choice …“) klein. | `rhythm.l1.values.fill(.exercises)` | `m5-k6.test.ts` „H3“ |
| N-1d (Stufe 1) | Hinweis 1 bei Notenaufgaben nennt das Versetzungszeichen nur noch, wenn die Note eines hat. Für Noten ohne Vorzeichen gibt es den neuen Schlüssel `exercise.noteHint1_natural`: „Beginne beim Notenschlüssel. Zähle die Linien und Zwischenräume bis zur Note.“ / „Start with the clef. Count the lines and spaces up to the note.“ | neun Notensätze der Stufen 1–2 mit ihren Lektionen, siehe Prüfwertdiff | „N-1d“: „Versetzungszeichen“/„accidental“ genau dann, wenn die Note ein Vorzeichen hat |
| H-1 | `levelTwoQualitiesBuild.familiesBody`: „In dieser Einheit lernst du …“ / „This unit covers …“ | `intervals.l2.qualities-build.card-families`, Artikel | „H-1“ |
| H-2 | `levelTwoMajor.patternBody` DE: „Die Halbtöne liegen zwischen den Stufen 3–4 und 7–8.“ | `scales.l2.major.card-pattern`, Artikel | „H-2/H-10“ |
| H-3 | en-US schreibt Tonnamen mit Bindestrich: „B-flat“, „E-flat“, „F-sharp“, „C-sharp“ und „B-natural“ in `signatureReading.flatsBody` und vier Bildunterschriften. Der Bestand in en-US hatte 96 Stellen mit Bindestrich und 9 ohne; die 9 sind angeglichen, dazu zweimal „B natural“ wie die drei vorhandenen „B-natural“. Tonleiternamen wie „A natural minor“ bleiben getrennt. en-GB bleibt unverändert. | `scales.l2.key-reading.card-flats`, `card-sharps`, Artikel | „H-3“, auch über alle en-US-Inhaltstexte |
| H-6 | `contextFeature_chromaticism` klein nach Doppelpunkt: „Merkmal: erweiterte Chromatik“, „expanded chromaticism“. | `history.l2.period-contexts.apply(.exercises)` | „H-6 und H-10“ |
| H-7 | Englische Schreibaufgaben nennen den Akkord mit Artikel: „Write a C minor triad …“, „Write an A♭ minor triad …“. Der Artikel steht im Wert `name`, nicht in einem eigenen Platzhalter, weil DE und EN sonst verschiedene Platzhalter hätten. Er richtet sich nach dem gesprochenen Anfangslaut des Tonnamens: „an“ vor A, E und F, sonst „a“. Diatonische Schreibaufgaben nennen keinen Akkordnamen und sind unverändert. | `chords.l2.qualities.apply/.practice`; dazu vier Septakkord-Schreibsätze der Stufen 3–4 | „H-7“ |
| H-10 | `contextPattern` en: „Step sizes in half steps: …“ (en-US) und „Step sizes in semitones: …“ (en-GB), über das Glossar. In `patternBody` stehen jetzt ebenfalls die Glossarbegriffe statt „semitones“ in en-US. | `scales.l2.major.foundation(.exercises)`, `card-pattern`, Artikel | „H-6 und H-10“, „H-2/H-10“ |
| H-11 | `levelTwoSpelling.naturalCaption` en-US: „canceled F“. en-GB behält „cancelled“. | `notation.l2.spelling.card-natural`, Artikel | „H-11/H-13“ |
| H-13 | en-US „toward/upward/downward“, en-GB „towards/upwards/downwards“. Geändert sind drei Intervallkarten, zwei Tonartkarten und die Hinweise zum Quintnachbarn. Hinweis 2 zum Quintnachbarn lautet jetzt „Moving down a fifth goes one step toward flats. This can first remove an existing sharp.“ Die alte Form „Downward moves one step …“ war unidiomatisch. Britische Formen stehen als Overrides in `en-gb.ts`. | `intervals.l2.inversion.*`, `scales.l2.keys.*`, `scales.l2.keys.practice(.exercises)` | „H-11/H-13“ |

**Sprachprüfung:** `tools/check-content-language.mjs` erkennt in en-US jetzt auch „cancelled/cancelling“, „towards“, „upwards“ und „downwards“. Regressionstests mit Positiv- und Negativfällen stehen in `tools/content-pipeline.test.mjs`, darunter „cancellation“ und „afterwards“, die nicht gemeldet werden dürfen.

**Nicht geändert:** H2, H-4 und H-9 bleiben bewusst, wie in den Berichten entschieden. Die 91 Einträge in `offene-zweifel.json` bleiben für den Zweitdurchgang. Die Wissenserklärungen in en-US beginnen mit dem kleingeschriebenen Glossarbegriff („bar line: …“). Das ist das bestehende Format für alle Begriffe und nicht Teil dieses Schritts.

**Quellenlage zu H-3:** Eine maßgebliche Stelle des Chicago Manual of Style habe ich nicht selbst gelesen. Zwei Stilhandreichungen nach Chicago schreiben Tonarten mit Bindestrich: das [Programmhandbuch der Butler School of Music](https://sites.utexas.edu/bsom/home/student-resources/recitals/program-style-manual/) und das [CMOS-Handout der Azusa Pacific University](https://www.apu.edu/live_data/files/288/cmos_for_musicians.pdf). Eine [Wikipedia-Stildiskussion](https://en.wikipedia.org/wiki/Wikipedia_talk:Manual_of_Style/Music/Archive_1) schlägt für den einzelnen Ton die Form ohne Bindestrich vor. Sie ist keine Autorität. Entschieden ist deshalb nach dem Bestand in en-US (96 : 9). Der Zweitdurchgang kann das anders bewerten.

## Prüfwerte

56 geändert, 0 neu, alle auf Version 40 und `entwurf`. Davon sind 18 Zeilen der Stufe 1, 30 der Stufe 2 und 8 der Stufen 3 und 4. Alle 48 Zeilen der Stufen 1–2 standen auf `in_pruefung` und fallen auf `entwurf` zurück. Die 8 Zeilen der Stufen 3–4 waren schon `entwurf`.

Einzelheiten stehen in der [Prüfwertdiff](k6-pruefwertdiff.md). Für jeden geänderten Übungssatz ist der Grund gemessen: Die Texte von 64 Seeds in drei Sprachen sind mit altem und neuem Quelltext erzeugt und verglichen. Das Freigabeprotokoll `release-log.json` ist bytegleich. Partituren, Klang, Lösungen und Optionen sind unverändert, geändert sind nur Texte.

Die eingefrorenen Tutor-Testkataloge v1/v2 (`tools/tutor-benchmark/catalogue*.json`) sind mit ihren `--write`-Werkzeugen neu erzeugt: 20 Fälle je Katalog stehen auf Version 40, und die Akkordfrage lautet „Write an A♭ minor triad …“.

Ältere Tests mit festgeschriebenen Versionen sind auf 40 und `entwurf` angepasst (`packages/content/src/*-start.test.ts`, `content.test.ts`, `curriculum.test.ts`, `m5-k1-graph.test.ts`, `tools/content-pipeline.test.mjs`). `tools/content-review/k3.test.mjs` erwartet jetzt „upward“ in en-US und „upwards“ in en-GB.

## Neustart aktiver Durchgänge

Lektionen mit neuer Version verlangen einen neuen Durchgang. Das gilt auch für gespeicherte Lektions- und Vorschaudurchgänge, deren Mischplan Aufgaben aus einem geänderten Satz importiert. Der Katalogwechsel 39 → 40 setzt kataloggebundene Vorschauen zurück, wie bei K1 bis K5.

## Wie wurde es geprüft?

Lokal am K6-Stand:
- **Typen und Lint:** `pnpm typecheck`; `pnpm lint` vollständig mit `NODE_OPTIONS=--max-old-space-size=8192`, ohne Befund.
- **Formatierung:** `prettier --check` auf allen geänderten Dateien außer Markdown.
- **Inhalte und Übersetzungen:** `pnpm check:i18n`, `pnpm check:content` nach `content:publish`, `pnpm check:curriculum` nach `curriculum:render`, `pnpm check:deno`.
- **Tutor:** `check:tutor:catalogue` (245 Fälle) und `check:tutor:catalogue-v2` (315 Fälle). Dazu die simulierte Batchmechanik wie in der CI (prepare/simulate/evaluate, 1.470 Dialoge) und `assert-tutor-benchmark`, ohne Modellanfrage.
- **Vitest:**
  - `@harmonia/exercises`: 47 Dateien, 765 Tests;
  - `@harmonia/i18n`: 14 Dateien, 583 Tests, darunter 6 in `m5-k6-texts.test.ts`;
  - `@harmonia/content`: 58 Dateien, 1.680 Tests, darunter 90 in `m5-k6.test.ts`.
- **Werkzeugtests:** `pnpm test:tools`, 448 Tests. Der Browsertest der Klangmappe braucht in dieser Cloud `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/opt/pw-browsers/chromium`.

**Gegenprobe:** Mit zurückgestellten Quelländerungen (`git stash` von `feedback.ts`, Übersetzungen und Inhaltstexten) schlagen 23 der 90 Tests in `m5-k6.test.ts` fehl: 6 bei H-7, 13 bei N-1d, 1 bei H3 und 3 bei H-6/H-10. Dazu scheitern alle 5 ursprünglichen Tests in `m5-k6-texts.test.ts`. Die beiden H-3-Tests für „B-natural“ scheitern am Text vor dem Nachtrag (siehe unten) und melden genau die zwei Stellen.

Die Ergebnisse der CI stehen im PR.

## Nachtrag während der CI

Bei der Vorbereitung des Erstdurchgangs fiel auf, dass dieselbe Karte nach H-3 „B-flat“, aber noch „B natural“ schrieb. Andere en-US-Karten schreiben „B-natural“. Beide Stellen sind im selben PR angeglichen. Neu erzeugt sind die Prüfwerte von `scales.l2.key-reading.card-flats` und des Artikels; ihre Version bleibt 40. Die Prüfwertdiff zeigt den Stand nach dem Nachtrag.

Die CI meldete außerdem fest eingetragene alte Lektionsversionen in den Jest-Tests der App (`apps/mobile/__tests__`). Diese Tests waren lokal nicht gelaufen. Angepasst sind sie in `lesson`, `lesson-repository`, `notation-lessons`, `register-lessons`, `clefs-registers-start`, `values-lessons` und `keyboard-lessons`. Die Werte kommen jeweils aus `catalogue.json`. Danach lief die App-Suite lokal wie in der CI (`jest --runInBand`, 4 GB): 109 Suiten mit 862 Tests ohne Heap-Überlauf. Die beiden zuletzt gefundenen Dateien wurden danach einzeln erneut geprüft, 13/13 bestanden. Den Heap-Überlauf im ersten CI-Lauf führe ich auf die fehlschlagenden Tests zurück. Das ist plausibel, aber nicht gesondert nachgewiesen.

Ein Rush-Browsertest im Supabase-Job (de-DE, 375 px) war einmal rot. Axe meldete `scrollable-region-focusable` für ein überbreites Notenbild, das mit der Tastatur nicht erreichbar ist. Die erste Rush-Frage hängt vom zufälligen Server-Seed ab, und K6 ändert keine Partitur. Der Fehler ist also unabhängig von diesem PR, aber echt und noch offen.

## Erstdurchgang im selben PR

Der Erstdurchgang der 48 Zeilen der Stufen 1–2 ist in diesem PR eingetragen ([Bericht](k6-erstdurchgang.md)). Die Prüfwerte auf dem Branch sind dieselben wie nach dem Merge. Er ist unter `claude-code` als Selbstprüfung eigener Korrekturen gekennzeichnet. Ergebnis: 48 von 48 bestanden, alle wieder `in_pruefung`.
- Über 4.864 Aufgaben sind Aufgabe, Partitur, Lösung und Wertung byte-gleich mit `main@8f5f1e7`.
- Der Hinweis zum Versetzungszeichen stimmt in allen 1.664 Fällen mit dem Notenbild überein. Am alten Stand stimmte er in 1.499 Fällen nicht.
- Die ausdrücklich festgeschriebenen Status in den älteren Tests stehen dafür wieder auf `in_pruefung`.

`pnpm content:second-round --prepare` meldet danach 598 bereite Zeilen, `notReady` ist leer. Die [Anleitung](zweitdurchgang/README.md) ist nachgezogen:
- Stand;
- Mindestdatum 15.12.2026;
- offene Hinweise nur noch H2, H-4 und H-9;
- neue Zählung der Erstberichte.

Dazu kommt der [Plan für die Stufen 3–4](stufe-3-4/plan.md), nur als Dokument.

## Nächster Schritt

Übergabe an die Fachperson nach Abschnitt 3 der Anleitung. Für die Stufen 3–4 braucht es zuerst Phillips Entscheidungen aus Abschnitt 7 des Plans.
