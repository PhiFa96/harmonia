# M5-S2-V – Technische Vorbereitung für den Erstdurchgang der Stufe 2

Branch `codex/m5-stufe-2-vorbereitung` auf `main@031209571652feacc5211c95a920c8d3bc72b887`. Beim Branchstart zeigte `origin/main` auf diesen Ersatzstand aus dem Auftrag. T-Flake-3 war dort noch nicht enthalten. Die Grundlage enthält den Erstdurchgang Stufe 1 und Nachtrag W. Die fachliche Prüfung der Stufe 2 folgt als eigener Durchgang nach ADR 0005. [Erstdurchgang Stufe 1](../stufe-1/erstdurchgang-v2/README.md) · [Nachtrag W](../stufe-1/erstdurchgang-v2/w-loesungstexte.md) · [ADR 0005](../../../decisions/0005-fachliche-pruefung-durch-claude.md) · [ADR 0087](../../../decisions/0087-freigabe-nur-mit-gebundenem-pruefnachweis.md)

## Umfang und Prüfpakete

Der Schema-2-Prüfbogen enthält die 377 Datensätze der Prüfhülle. Zu den 84 Fähigkeiten zählen die 51 Lernziele der Stufe 2 und 33 in der Hülle erforderliche Voraussetzungen. Die üblichen Mappen zeigen acht Seeds je Spezifikation. Die vollständige Fassung unter `alle-seeds/` zeigt die 64 gebundenen Seeds.

| Katalogart | Datensätze |
| --- | ---: |
| Bereiche | 7 |
| Bereichsstufen | 7 |
| Einheiten | 17 |
| Fähigkeiten einschließlich Voraussetzungen | 84 |
| Lektionen | 49 |
| Übungssätze | 49 |
| Wissenskarten | 147 |
| Wissensartikel | 17 |
| **Summe** | **377** |

Die [sechs Prüfpakete](pruefpakete.md) enthalten jede ID aus dem Prüfbogen genau einmal. Lektion und Übungssatz gehören zusammen. Fachübergreifende Voraussetzungen behalten ihr Paket aus dem jeweiligen Fachbereich.

| Fachbereich | Datensätze |
| --- | ---: |
| Notation | 51 |
| Rhythmus | 51 |
| Intervalle | 47 |
| Akkorde | 42 |
| Tonleitern und Tonarten | 71 |
| Gehörbildung | 68 |
| Geschichte | 47 |

| Prüfbereiche laut Schema 2 | Zeilen |
| --- | ---: |
| Fachlich, Sprache DE, en-US und en-GB | 127 |
| Fachlich, drei Sprachbereiche, Notation und Klang | 248 |
| Fachlich, drei Sprachbereiche und Klang | 2 |

## Werkzeugdurchsicht

- Die Aufgaben und Lehrbilder mit Violin- und Basssystem verwenden jetzt `layoutGrandStaff` aus der App. Dadurch teilen die beiden Systeme Taktbreite und Ausrichtung.
- Noten- und Intervallschreiben, Tonleiterbau und Akkordbau zeigen die ausgefüllte Korrekturansicht neben dem Eingabebild. Das Werkzeug ruft die vorhandenen Lösungsfunktionen der App auf, auch beim diatonischen Akkordbau.
- Die Antwortzellen der Hör-Rhythmusergänzung erscheinen wie in der App ohne Taktangabe und Schlussstrich. Das dreiviertellange Gerüst zeigt weiterhin seine Taktangabe.
- Der FLAC-Export trägt die Anzahl der PCM-Samples in `STREAMINFO` ein. Vor der Korrektur meldete Chromium für diese Dateien eine unbestimmte Dauer. In allen 7.734 erzeugten Dateien wurde die Längenangabe mit der PCM-Analyse abgeglichen. In der Browser-Stichprobe ließ sich bei WAV und FLAC die Mitte der Aufnahme anspringen. Ein Regressionstest vergleicht die PCM-Tonspur nach dem Kodieren und Dekodieren byteweise.
- `pack.test.mjs` vergleicht die SVGs aus diesen Darstellungen mit den Layoutdaten und prüft je fünf fest ausgewählte Aufgaben aus Stufe 1 und 2 gegen Generator, Wertung und Texte. Die vollständige Mappe und die Standardmappe führen denselben Schema-2-Prüfbogen.

Der Prüfbogen vor und nach den Werkzeugkorrekturen ist für alle 377 Zeilen bytegleich. Die Korrekturen betreffen die Darstellung. Katalog, Status und `release-log.json` sind bytegleich mit der Basis.

Der Vollprüfung lagen 3.384 Katalogtexte und 227.322 dargestellte Aufgabentexte in DE, en-US und en-GB zugrunde. Darunter waren 22.656 Lösungstexte. Alle 7.552 Engine-Lösungen wurden als gültig und richtig gewertet. Für 6.272 Aufgabenansichten war Notation anwendbar, für 6.656 Klang. Alle 310 Quellenbeispiele waren vorhanden, darunter 10 Beispiele mit großem System. Die Ergebnisse enthalten 0 leere oder unbekannte Lösungstexte, 0 unaufgelöste Schlüssel oder Platzhalter und 0 fehlende Darstellungen oder Klanglinks.

## Unabhängige Nachrechnung

Die Vorprüfung umfasst 59 Spezifikationen mit je 64 Seeds, jeweils Erst- und Wiederholaufgabe. 6.656 von 7.552 Antworten wurden unabhängig nachgerechnet, mit 0 Abweichungen zur Engine. Die 896 übrigen Fälle sind dokumentbasierte Kontextaufgaben. Geprüft sind dort die technische Darstellung, die belegte Engine-Antwort und die drei Sprachfassungen. Die historische Auslegung gehört in den Erstdurchgang.

| Zusätzlicher Rechenvergleich | Fälle |
| --- | ---: |
| Intervall nach Stammton und Halbton gegen `tonal` | 896 |
| Nachgerechnetes Intervall liegt im konfigurierten Vorrat | 640 |
| Dreiklang nach Terzschichtung gegen `tonal` | 1.280 |
| Tonleiter nach eigener Halbtonreihe gegen `tonal` | 512 |
| Taktfüllung nach eigener Dauertabelle | 128 |

Die Dauertabelle rechnet mit 96 Einheiten pro Viertel. Punkte addieren Halbierungen, Triolen multiplizieren mit 2/3. Bindeketten, Pausen, Einsatzlage der Synkope und Tippzeiten werden aus den notierten Ereignissen und dem Tempo berechnet. Für die Intervallumkehrung gilt die Katalogkonvention Prime ↔ Oktave. Die Vereinfachung zur Oktave bei Doppeloktaven folgt derselben Konvention. Tonal dient als zusätzlicher Vergleich für die Ausgangsintervalle und für die Notenschreibweise der Dreiklänge und Tonleitern.

Die hörbaren Lösungen der fünf in Stufe 2 verwendeten `LISTENING_CHOICE`-Formen wurden aus der notierten Quelle hergeleitet. Die übrigen sechs Formen des Generators kommen im Stufe-2-Prüfbogen nicht vor. Die fünf Formen sind punktierte Rhythmuswahl, Unterteilung, Rhythmusergänzung, Dur/natürliches Moll und Melodieposition.

## Klangmessungen

Der App-Sampler wurde in Chromium 151.0.7922.173 gerendert. Die 1.238 Aufnahmen der Standardmappe sind auch in der Vollmappe enthalten. Ihre Messklassen stimmen in allen 1.238 Fällen überein.

| Mappe | Format | Aufnahmen | Gesamtdauer (s) | ok | befund | nicht prüfbar |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 8 Seeds | WAV | 1.238 | 4.330,768 | 994 | 104 | 140 |
| 64 Seeds | FLAC | 7.734 | 27.228,028 | 6.275 | 647 | 812 |

Eigene Aufnahmen liegen für 207 Datensätze vor. Die 43 ebenfalls klangrelevanten Lektionen referenzieren die Aufnahmen ihrer Karten und Übungssätze. Die Aufnahmen umfassen 310 Karten- und Artikelbeispiele sowie 7.424 Wiedergaben aus Aufgaben. Für alle 812 Aufnahmen in der Messklasse „nicht prüfbar“ war keine einzeln messbare Tonhöhe verfügbar. Die Aufnahmen stehen für das spätere Hören weiterhin in der Hörliste.

Die automatischen Einzelmarkierungen verteilen sich auf 449 × `einsatz-fehlt`, 163 × `nachklang`, 230 × `stille`. Eine Aufnahme kann mehrere Markierungen enthalten. `einsatz-fehlt` bezeichnet einen vom Detektor erwarteten und nicht erkannten Einsatz. `nachklang` markiert Signal in einem erwarteten Pausenfenster. `stille` markiert einen zu leisen Zeitraum im erwarteten Tonfenster. Die [vollständige TSV-Liste](klangbefunde.tsv) benennt jeweils Seed, Phase, Wiedergabe, Messwert und Messdatei.

| Datensatz mit Messmarkierung oder unmessbarer Einzeltonhöhe | ok | befund | nicht prüfbar |
| --- | ---: | ---: | ---: |
| `aural.l2.melody.apply.exercises` | 239 | 17 | 0 |
| `aural.l2.melody.article` | 6 | 3 | 0 |
| `aural.l2.melody.card-major-sound` | 0 | 1 | 0 |
| `aural.l2.melody.card-minor-sound` | 0 | 1 | 0 |
| `aural.l2.melody.card-transpose-ear` | 0 | 1 | 0 |
| `aural.l2.melody.practice.exercises` | 66 | 62 | 0 |
| `aural.l2.rhythm-detail.apply.exercises` | 91 | 37 | 0 |
| `aural.l2.rhythm-detail.article` | 7 | 2 | 0 |
| `aural.l2.rhythm-detail.card-silence` | 0 | 1 | 0 |
| `aural.l2.rhythm-detail.card-small-values` | 0 | 1 | 0 |
| `aural.l2.rhythm-detail.foundation.exercises` | 54 | 74 | 0 |
| `aural.l2.triads.article` | 7 | 0 | 2 |
| `aural.l2.triads.card-compare-four` | 0 | 0 | 1 |
| `aural.l2.triads.card-hear-third` | 0 | 0 | 1 |
| `chords.l2.inversions.apply.exercises` | 128 | 0 | 128 |
| `chords.l2.inversions.article` | 0 | 0 | 9 |
| `chords.l2.inversions.card-diatonic` | 0 | 0 | 1 |
| `chords.l2.inversions.card-first` | 0 | 0 | 1 |
| `chords.l2.inversions.card-fixed-role` | 0 | 0 | 1 |
| `chords.l2.inversions.card-major-degrees` | 0 | 0 | 1 |
| `chords.l2.inversions.card-minor-degrees` | 0 | 0 | 1 |
| `chords.l2.inversions.card-recognize` | 0 | 0 | 1 |
| `chords.l2.inversions.card-reorder` | 0 | 0 | 1 |
| `chords.l2.inversions.card-root-bass` | 0 | 0 | 1 |
| `chords.l2.inversions.card-second` | 0 | 0 | 1 |
| `chords.l2.inversions.foundation.exercises` | 0 | 0 | 128 |
| `chords.l2.inversions.practice.exercises` | 0 | 0 | 128 |
| `chords.l2.qualities.apply.exercises` | 0 | 0 | 128 |
| `chords.l2.qualities.article` | 0 | 0 | 9 |
| `chords.l2.qualities.card-augmented` | 0 | 0 | 1 |
| `chords.l2.qualities.card-diminished` | 0 | 0 | 1 |
| `chords.l2.qualities.card-fifth` | 0 | 0 | 1 |
| `chords.l2.qualities.card-four` | 0 | 0 | 1 |
| `chords.l2.qualities.card-major` | 0 | 0 | 1 |
| `chords.l2.qualities.card-minor` | 0 | 0 | 1 |
| `chords.l2.qualities.card-roles` | 0 | 0 | 1 |
| `chords.l2.qualities.card-stack` | 0 | 0 | 1 |
| `chords.l2.qualities.card-write-chord` | 0 | 0 | 1 |
| `chords.l2.qualities.foundation.exercises` | 0 | 0 | 128 |
| `chords.l2.qualities.practice.exercises` | 0 | 0 | 128 |
| `history.l2.jazz-pop-sources.article` | 6 | 1 | 2 |
| `history.l2.jazz-pop-sources.card-distribution` | 0 | 1 | 0 |
| `history.l2.jazz-pop-sources.card-production` | 0 | 0 | 1 |
| `history.l2.jazz-pop-sources.card-record-business` | 0 | 0 | 1 |
| `notation.l2.clefs-registers.grand.exercises` | 282 | 230 | 0 |
| `rhythm.l2.dotted-tied.article` | 8 | 1 | 0 |
| `rhythm.l2.dotted-tied.card-eighth` | 0 | 1 | 0 |
| `rhythm.l2.dotted-tied.foundation.exercises` | 98 | 30 | 0 |
| `rhythm.l2.subdivision.apply.exercises` | 350 | 34 | 0 |
| `rhythm.l2.subdivision.article` | 2 | 7 | 0 |
| `rhythm.l2.subdivision.card-compound` | 0 | 1 | 0 |
| `rhythm.l2.subdivision.card-distinguish` | 0 | 1 | 0 |
| `rhythm.l2.subdivision.card-equal` | 0 | 1 | 0 |
| `rhythm.l2.subdivision.card-group` | 0 | 1 | 0 |
| `rhythm.l2.subdivision.card-simple` | 0 | 1 | 0 |
| `rhythm.l2.subdivision.card-tap` | 0 | 1 | 0 |
| `rhythm.l2.subdivision.card-three` | 0 | 1 | 0 |
| `rhythm.l2.subdivision.foundation.exercises` | 426 | 86 | 0 |
| `rhythm.l2.subdivision.practice.exercises` | 79 | 49 | 0 |

## Reproduktion

```bash
export PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium
pnpm content:review-pack --level 2
pnpm content:sound-pack --level 2
node tools/content-review/stage-two-audit.mjs --sample
pnpm content:sound-pack --level 2 --all-seeds
pnpm content:review-pack --level 2 --all-seeds
node tools/content-review/stage-two-audit.mjs
```

Der Klanglauf schreibt auch die verknüpfte Prüfmappe. `content:review-pack` kann sie anschließend mit dem vorhandenen Klangindex neu aufbauen. Der Prüfbogen heißt `pruefbogen-stufe-2.json` und hat leere Urteilsfelder. Die vollständige technische Zusammenfassung und das TSV werden lokal unter `artifacts/quality/m5-pruefmappe/stufe-2/alle-seeds/` erzeugt. Die Dateinamen im TSV beziehen sich auf dessen Unterordner `klang/`.

`cmp` bestätigte die Bytegleichheit des Prüfbogens vor und nach den Korrekturen sowie zwischen beiden Mappen. `git diff --exit-code 0312095 -- packages/content/src/catalogue.json packages/content/src/curriculum-plan.json packages/content/src/release-log.json packages/i18n/src` lieferte Exitcode 0. Die 377 IDs im Paketdokument stimmen mit dem Prüfbogen überein. Alle 49 Übungssätze stehen bei den zugehörigen Lektionen.

## Lokale Abnahme

Verwendet wurden Node 22.23.3, pnpm 10.34.6, Chromium 151.0.7922.173 und FFmpeg. `pnpm install --frozen-lockfile --offline` war erfolgreich.

| Befehl | Ergebnis |
| --- | --- |
| `NODE_OPTIONS=--max-old-space-size=8192 pnpm lint` | Erfolgreich, einschließlich Paketabhängigkeiten |
| `npm_config_workspace_concurrency=1 pnpm typecheck` | Erfolgreich für Workspace, Werkzeuge und Supabase-Funktionen |
| `pnpm test` | Erfolgreich im Wiederholungslauf. 4.042 Pakettests, 831 App-Tests in 108 Suites und 414 Werkzeugtests. Die Umgebungsvariablen stehen unter der Tabelle. |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium pnpm test:tools` | 414 Tests erfolgreich im Wiederholungslauf von `pnpm test`, einschließlich des neuen FLAC-Tests. Der gezielte Aufruf `node --test tools/content-review/sound.test.mjs` meldete 6/6. |
| `pnpm format:check` | Erfolgreich |
| `pnpm check:content` | Erfolgreich, 200 Fähigkeiten, 195 interne Lektionen und 0 freigegebene Lektionen |
| `pnpm check:curriculum` | Erfolgreich, 200 Fähigkeiten vollständig zugeordnet |
| `pnpm check:i18n` | Erfolgreich, Übersetzungen vollständig |
| `pnpm check:content:fingerprint` | Erfolgreich, gleiche Schema-2-Prüfwerte in Node und Deno |

Beide Gesamtläufe verwendeten `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium VITEST_MAX_WORKERS=1 npm_config_workspace_concurrency=1 NODE_OPTIONS=--max-old-space-size=4096 pnpm test`. Beim ersten Lauf mit gleichzeitigem Klangexport überschritten zwei App-Tests das Zeitlimit. Beide waren im gezielten Wiederholungslauf mit `NODE_OPTIONS=--max-old-space-size=4096 pnpm --filter @harmonia/mobile exec jest --runInBand --runTestsByPath __tests__/lesson.test.tsx __tests__/level-two-complete.test.tsx --testNamePattern 'öffnet aus Lernen die Einführung|chords\.l2\.inversions\.apply vollständig'` erfolgreich. Der zweite Gesamtlauf nach Abschluss des Klangexports endete mit Exitcode 0.

## Grenzen der technischen Prüfung

Die Belege stammen aus dem App-Sampler in Chromium und aus den gebundenen Katalogdaten. Menschliches Hören, echte Geräte, die Beurteilung der Schriftrasterung auf Geräten und Screenreader gehören zu M6. Inhaltliche und sprachliche Einzelurteile sowie der Import in das Freigabeprotokoll gehören zum fachlichen Durchgang durch Claude.
