# K2-Erstdurchgang der Stufe 2 · technische Vorbereitung

Arbeitsbranch `codex/m5-k2-erstdurchgang-vorbereitung` auf `main@16d0605` mit K2 #199, Klaviaturregel #200, Tutor-Befund T #201 und T-Flake-3 #202. Der Text- und Notenbildvergleich verwendet `a5d4a0e`. Die Fachprüfung von Notation und Rhythmus folgt als Erstdurchgang durch Claude. [ADR 0005](../../../decisions/0005-fachliche-pruefung-durch-claude.md) · [ADR 0087](../../../decisions/0087-freigabe-nur-mit-gebundenem-pruefnachweis.md)

## Nachprüfliste und Prüfbogen

| Klasse | Zeilen | Für den Erstdurchgang |
| --- | ---: | --- |
| A | 37 | 15 Notation und 22 Rhythmus mit älterem Nachbesserungseintrag. Alle 37 Prüfwerte sind geändert. |
| B | 3 | `notation.l2.clefs-registers.bass`, `notation.l2.spelling.practice` und `rhythm.l2.subdivision.apply`. Alle drei Lektionen gingen auf `entwurf` zurück. |
| C | 7 | Gehörbildung, alle unter `aural.l2.rhythm-detail.*`. |
| D | 81 | Unveränderter bestandener Prüfwert einschließlich übernommener Einträge aus Stufe 1. |
| Offen | 249 | Unveränderte Zeilen ohne Erstdurchgangseintrag. |

47 geänderte Werte in der Prüfhülle plus fünf unter `rhythm.l4.complex.*` ergeben die 52 aus dem Gesamtdiff. Die Liste enthält außerdem 14 Lektionen mit geändertem Mischplanschlüssel bei identischem Prüfwert. Das Schema bindet die eigenen Übungssätze einer Lektion. Eingestreute Quellen des festen Mischplans erscheinen weder im Prüfwert noch im Ablauf der Mappe. [377 Zeilen und Gegenproben](k2-nachpruefung.md) · [JSON](k2-nachpruefung.json)

Der Teilbogen unter `artifacts/quality/m5-pruefmappe/stufe-2/k2/pruefbogen-k2.json` enthält die 40 A/B-Zeilen in der Originalreihenfolge und mit bytegleichen Zeilenobjekten. Durchgang, Prüfkennung, Datum, Urteile, Bemerkungen und Berichte sind leer. Der Test hat alle 40 Zeilen mit synthetischen Testwerten über `recordReview` importiert. Ein zweiter Import mit ersetztem SHA-256 wurde als „Prüfbogen veraltet“ abgewiesen. Beide Aufrufe verwendeten eine temporäre Kopie des Protokolls und der referenzierten Berichte.

## Prüfmappe und Sprachprüfung

Standard- und Vollmappe enthalten 17 Einheiten, 49 Lektionen und 377 Prüfbogenzeilen. Die HTML-Mappen zeigen 472 beziehungsweise 3.776 Seed-Paare. Unter `artifacts/quality/m5-pruefmappe/stufe-2/k2/` liegen:

| Datei | Inhalt |
| --- | --- |
| `k2-vergleich.html` | 40 Zeilen in DE, en-US und en-GB mit markierten Textänderungen, 63 Paare von Karten- und Artikelbeispielen und 30 Aufgabenpaare aus den tatsächlichen alten und neuen SVG-Ansichten. |
| `k2-volltexte.html` | Aufgelöste Katalogfelder und alle unterschiedlichen dargestellten Aufgabentexte der acht Sätze in drei Spalten. |
| `k2-nachrechnung.json` | Satzsummen, alle Abweichungen mit Aufgabe und Phase, Synkopenhäufigkeit und Sprachprüfung. |
| `klangklassen-k2.tsv`, `klangvergleich-k2.json` | Eine Messklasse je Aufnahme, Einzeländerungen und Summen je Datensatz. |

Die Vergleichsansicht deckt alle beobachteten alten und neuen Quellformen von `dotted-duration`, `tied-duration`, `crossbar-duration` und `syncopation` ab. Sie zeigt die Vergleichskarte, das N6-Lösungsbild auf H3/B3 und C4, die Akkolade im großen System, die vier Optionen und Hinweis 2 für 3/4 und 6/8 sowie die ganzzahligen Dauerbeschriftungen. Zehn Karten- und Artikelbeispiele der Vergleichsansicht enthalten U+E000. Die übrigen Pakete wurden mit der vollständigen Mappe erzeugt.

Der R2-Lauf prüfte 576 aufgelöste Katalogtexte und 50.304 Aufgabentexte einschließlich Optionen, Lösungen, Beschreibungen und Hinweisen. 16.960 Texte entfielen auf en-GB, wo die R2-Regel angewandt wurde. Es gab 0 Treffer und 0 leere oder unaufgelöste Texte im Umfang der Prüfung. Die zulässigen Fälle „three quarters of“ (Bruchangabe) und „measure duration“ (Verb) standen je zweimal im Textfeld `content.levelTwoDottedTied.fractionBody` von Karte und Artikel. `pnpm check:i18n` lief zusätzlich über die im Projekt hinterlegten Übersetzungsprüfungen.

## Unabhängige Nachrechnung

Die 64 festen Seeds wurden für jede der zwölf Spezifikationen als Erst- und Fehlerwiederholungsaufgabe erzeugt. Die Nachrechnung leitet die Erwartung aus geschriebenen Ereignissen, Tonhöhen und Taktangaben ab. Für 1.536 Aufgaben stimmten die Antwort-IDs. Bei 34 Kartenbildern wurde die Taktmitte untersucht.

| Satz | Aufgaben | Prüfpunkte | Abweichungen |
| --- | ---: | --- | --- |
| `notation.l2.clefs-registers.grand.exercises` | 256 | Zieltaste aus notiertem Ton, U+E000 im App-Layout, britische Beschreibungen und Hinweise, Antwortwechsel | 0 |
| `notation.l2.clefs-registers.names.exercises` | 256 | Ton und notierter Lösungsschlüssel, Antwort-ID, Klangquelle, Antwortwechsel | 0 |
| `notation.l2.spelling.apply.exercises` | 128 | Antwort aus Stammton und Vorzeichen, „empty stave“, Wiederholungsbild | 0 |
| `rhythm.l2.dotted-tied.foundation.exercises` | 128 | Punktierte Dauer, Taktmitte, Dauertexte und Optionen | 0 |
| `rhythm.l2.dotted-tied.practice.exercises` | 128 | Gebundene Dauer, Taktmitte, Dauertexte und Optionen | 0 |
| `rhythm.l2.dotted-tied.apply.exercises` | 256 | Taktübergreifende Bindungen, Taktmitte, Synkopen, Dauertexte, Optionen und Fehlerpfad | 0 |
| `rhythm.l2.subdivision.foundation.exercises` | 256 | Triolendauer, Taktmitte, Dauertexte und Daueroptionen, Tippzeiten und Rhythmuswechsel | 128 Bilder mit überdeckter Taktmitte |
| `rhythm.l2.subdivision.practice.exercises` | 128 | Grundschlag aus Taktangabe, vier Optionen, Hinweis 2, separates Ratingprofil und Antwortwechsel | 0 |

Dauern wurden mit exakten Brüchen in 96 Ticks je Viertel nachgerechnet. Punktierung multipliziert mit 3/2, die Dreiergruppe mit 2/3. Bindeketten summieren nur aufeinanderfolgende Noten gleicher Tonhöhe, auch über den Taktstrich. Ganzzahlen wurden als Option, `answerLabel`, in der Erklärung und mit 1.137 Aufrufen des Tutor-Kontextwerkzeugs als `solutionLabel` abgeglichen. Der Tutor-Pfad rekonstruierte jeweils die gebundene Spezifikation in einer Ein-Aufgaben-Lektion im Speicher. Für die Schreibwiederholung auf Seed 8 (`Db4`), 19 (`B#3`) und 60 (`Bb3`) bleibt die Antwort-ID gleich. Der Wechsel vom Violin- zum Bassschlüssel ergibt jeweils ein anderes Eingabebild.

### Abweichungen an der Taktmitte

| Datensatz und Stelle | Erwartung | Gelieferte Darstellung und Antwort |
| --- | --- | --- |
| `rhythm.l2.subdivision.foundation.exercises`, Spezifikation 1 (`triplet-duration`), Seeds **1–64**, Erst- und Wiederholaufgabe | Sichtbare Zählzeit 3. Eine ungebundene Note, die Zählzeit 3 überdeckt, beginnt auf Zählzeit 1. | Drei Triolenachtel auf Zählzeit 1, danach eine ungebundene punktierte Halbe ab Zählzeit 2. Die fachliche Antwort auf die Dauerfrage ist `quarters:1/1` (erwartet und geliefert). |
| `rhythm.l2.dotted-tied.card-eighth`, Beispiel 1 | Sichtbare Zählzeit 3 | `G4/8. G4/16 G4/2.` im 4/4-Takt. Die ungebundene punktierte Halbe beginnt auf Zählzeit 2. |
| `rhythm.l2.subdivision.card-three`, Beispiel 1 | Sichtbare Zählzeit 3 | Drei Triolenachtel auf Zählzeit 1, danach `G4/2.` ab Zählzeit 2 im 4/4-Takt. |

Das sind 130 Befunde unter der vorgegebenen Notationsregel R3. `card-compare` war in der Nachrechnung unauffällig. Die vollständige Liste unter `k2/k2-nachrechnung.json` enthält je Aufgabenfall Spezifikationsnummer, Seed, Phase, Quelle sowie die Lage des Ereignisses.

### Synkopenquellen und Aufnahmen

Die Nachrechnung verbindet notierte Tondauern und prüft, ob ein Einsatz zwischen zwei Viertelschlägen über den nächsten Schlag klingt. Daraus folgen Antwort, Einsatzangabe und überbrückter Schlag beziehungsweise die Begründung für „nein“. Diese Werte wurden in den deutschen, amerikanischen und britischen Erklärungen abgeglichen. Die Stichprobe erzeugte alle neun Formen und alle sechs Tonhöhen C4–A4. Zusätzlich wurden 54 Kombinationen aus Quelle und Tonhöhe durch Transposition der notierten Quelle geprüft. Nach einer simulierten falschen Antwort änderte sich in allen 64 Fällen sowohl die Antwort als auch das Rhythmusbild.

| Notierte Form | Antwort | Erst | Wiederholung | Aufnahmen mit Messmarkierung | Markierungen |
| --- | --- | ---: | ---: | ---: | --- |
| `r/8 X/8~ X/4 X/2` | ja | 12 | 9 | 0 | – |
| `X/4 r/8 X/8~ X/4 X/4` | ja | 7 | 6 | 0 | – |
| `X/2 r/8 X/8~ X/4` | ja | 5 | 11 | 0 | – |
| `X/8 X/4 X/8 X/2` | ja | 5 | 9 | 4 | 8 × `einsatz-fehlt` |
| `X/4 X/4 X/2` | nein | 7 | 6 | 0 | – |
| `X/8 X/8 X/4 X/2` | nein | 6 | 7 | 5 | 7 × `einsatz-fehlt` |
| `X/4. X/8 X/2` | nein | 6 | 5 | 4 | 4 × `einsatz-fehlt` |
| `X/4 r/8 X/8 X/2` | nein | 10 | 6 | 2 | 2 × `einsatz-fehlt` |
| `X/4~ X/4 X/2` | nein | 6 | 5 | 0 | – |

Für einen gebundenen Ton erwartet der Ablauf am Anfang der Kette einen Einsatz und über der Bindung fortgesetzten Klang. Die Detektion prüft Wiedereinsätze innerhalb von 20 ms. Nachklang wird in Pausenfenstern über −30 dBFS markiert. Bei den drei gebundenen Ja-Quellen gab es weder `einsatz-fehlt` noch `nachklang`. Bei Seed 1, Erstaufgabe mit `r/8 X/8~ X/4 X/2`, waren 0,383 und 1,383 s erwartet und 0,388 sowie 1,388 s gemessen. Auf den Bindungsübergang fällt kein erwarteter Anschlag. Bei `X/2 r/8 X/8~ X/4` in Seed 2 lagen die Einsätze bei 0,056 und 1,724 s, die notierte Pause bei −37,906 dBFS Spitze. Die 21 Einsatzmarkierungen im Synkopensatz liegen auf getrennt notierten Anschlägen. Sie geben an, wo der Detektor im erwarteten Zeitfenster keinen passenden Pegelanstieg gefunden hat.

## Klangmessungen der fünf Einheiten

Der App-Sampler wurde in Chromium gerendert. Die Messung verarbeitet Mono-PCM mit 48 kHz, gespeichert als WAV. Alle Einheiten haben eigene Klangindizes, Analysedateien und Hörlisten im Verzeichnis `alle-seeds/klang/einheiten/`.

| Einheit | Aufnahmen | Dauer (s) | ok | befund | nicht prüfbar |
| --- | ---: | ---: | ---: | ---: | ---: |
| `notation.l2.clefs-registers` | 1.054 | 2.584,800 | 824 | 230 | 0 |
| `notation.l2.spelling` | 402 | 1.072,800 | 402 | 0 | 0 |
| `rhythm.l2.dotted-tied` | 530 | 2.086,667 | 483 | 47 | 0 |
| `rhythm.l2.subdivision` | 1.042 | 4.960,077 | 861 | 181 | 0 |
| `aural.l2.rhythm-detail` | 402 | 1.074,024 | 287 | 115 | 0 |
| **Summe** | **3.430** | **11.778,368** | **2.857** | **573** | **0** |

Die 767 Einzelmarkierungen verteilen sich auf 393 × `einsatz-fehlt`, 144 × `nachklang`, 230 × `stille`. Eine Aufnahme kann mehrere Markierungen enthalten. `stille` zeigt einen zu leisen Zeitraum im erwarteten Tonfenster an. Die Markierungen wurden über Datensatz, Beispiel oder Aufgabe einschließlich Seed und Phase sowie Wiedergaberolle gepaart. Innerhalb einer Aufnahme zählen gleiche Befundart und Messwerte als identisch. Übrige Markierungen derselben Befundart zählen in Listenreihenfolge als geändert. [Aktuelle Markierungen](klangbefunde-k2.tsv) · [Vergleichsbasis](klangbefunde.tsv)

| Datensatz mit veränderten Markierungen | Neu | Entfallen | Geändert | Identisch |
| --- | ---: | ---: | ---: | ---: |
| `rhythm.l2.dotted-tied.apply.exercises` | 21 | 0 | 0 | 0 |
| `rhythm.l2.subdivision.practice.exercises` | 4 | 6 | 3 | 40 |
| Übrige Datensätze der fünf Einheiten | 0 | 0 | 0 | 699 |

Die Messklassen sind technische Angaben zu den Aufnahmen. Das fachliche Hören und die Geräteabnahme bleiben offen.

## Reproduktion

Vorausgesetzt sind der Arbeitsbranch, ein separater Checkout auf `a5d4a0e` und installierte Abhängigkeiten über `pnpm install --frozen-lockfile`. Für den Vorher-Nachher-Vergleich des vollständigen Prüfbogens zuerst denselben Standardbefehl auf `16d0605` laufen lassen und den Bogen als `pruefbogen-vorher.json` außerhalb des Arbeitsbranchs sichern.

```bash
export PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium
baseline=/absoluter/pfad/zum/checkout-a5d4a0e
mappe=artifacts/quality/m5-pruefmappe/stufe-2

pnpm content:review-pack --level 2
pnpm content:review-pack --level 2 --all-seeds
for u in notation.l2.clefs-registers notation.l2.spelling rhythm.l2.dotted-tied rhythm.l2.subdivision aural.l2.rhythm-detail; do
  pnpm content:sound-pack --level 2 --unit "$u" --all-seeds
done
(cd "$baseline" && pnpm content:review-pack --level 2 --all-seeds)
node tools/content-review/k2-nachpruefung.mjs "$baseline"
node tools/content-review/subset-sheet.mjs --ids docs/quality/m5/stufe-2/k2-nachpruefung.json
node tools/content-review/k2-audit.mjs
node tools/content-review/k2-vergleich.mjs "$baseline"
node tools/content-review/k2-klangbefunde.mjs

cmp /absoluter/pfad/pruefbogen-vorher.json "$mappe/pruefbogen-stufe-2.json"
cmp "$mappe/pruefbogen-stufe-2.json" "$mappe/alle-seeds/pruefbogen-stufe-2.json"
git diff --exit-code 16d0605 -- packages/content/src/catalogue.json packages/content/src/curriculum-plan.json packages/content/src/release-log.json packages/i18n/src
```

Die Abnahme verwendet die normalen Projektbefehle:

```bash
NODE_OPTIONS=--max-old-space-size=8192 pnpm lint
pnpm typecheck
pnpm test
pnpm test:tools
pnpm format:check
pnpm check:content
pnpm check:curriculum
pnpm check:i18n
pnpm check:content:fingerprint
```

Die lokalen Läufe verwendeten Node 22.23.3, pnpm 10.34.6, Chromium 151.0.7922.173, Playwright 1.65.1, Deno 2.9.6, ESLint 10.16.0, TypeScript 6.0.3 und Prettier 3.10.1. Die Prüfwertdaten verwenden Schema 2, die Tutor-Kontextprobe Werkzeuge 4.

## Bytevergleich und wiederholte Läufe

- Beide `cmp`-Aufrufe lieferten Exitcode 0. Vorher-Bogen, Standardmappe und 64-Seed-Mappe haben den SHA-256 `0e066211808123bda61011e337565c6f00a18a2566d94c3738146abbb381fd12`. Standard- und Vollmappe wurden für den Vorher-Nachher-Vergleich erneut gebaut.
- `git diff --exit-code 16d0605` für die drei geschützten Katalogdateien und `packages/i18n/src` lieferte Exitcode 0.
- Die Nachrechnung wurde wiederholt, nachdem ihre erste Fassung die SVG-Zeichenreferenz und den lokalisierten Antwortzusatz der Synkopenerklärung in der eigenen Vergleichserwartung ergänzt hatte. Die 130 Befunde an der Taktmitte stammen aus dem korrigierten Lauf.
- Die Chromium-Probe wurde nach gesperrtem `file:`-Zugriff und danach fehlender HTTP-Bereichsunterstützung wiederholt. Über Loopback-HTTP mit Byte-Range bestätigte sie beide HTML-Ansichten, den Bravura-Font, die Akkolade, die Links und die Suche zur Mitte einer 3,067 Sekunden langen WAV-Datei.

## Lokale Abnahme

Lint, Typprüfung, Formatprüfung, Inhaltsprüfung, Curriculumprüfung, Übersetzungsprüfung und der Node/Deno-Prüfwertvergleich waren erfolgreich. `pnpm test:tools` bestand in beiden Blöcken mit 389 und 39 Fällen einschließlich des K2-Importtests.

Im Sammellauf `pnpm test` bestanden die Pakettests sowie 107 von 109 App-Suiten. `lesson.test.tsx` erreichte im Einführungstest das Zeitlimit von 60 s. Eine erste Einzelwiederholung während des Sammellaufs erreichte dasselbe Zeitlimit. Nach dessen Ende bestand der Test mit `--runInBand` und dem ursprünglichen Zeitlimit in 44,3 s. Der Worker für `level-two-complete.test.tsx` erreichte im Sammellauf sein JavaScript-Heaplimit. Im eigenen Prozess mit 4.096 MiB Node-Heap bestanden alle 43 Fälle der Suite. Damit sind über den Sammel- und die Nachläufe alle 109 Suiten abgedeckt. Der Sammelbefehl selbst lieferte Exitcode 1.

```bash
pnpm --filter @harmonia/mobile exec jest --runInBand --runTestsByPath __tests__/lesson.test.tsx --testNamePattern 'öffnet aus Lernen die Einführung'
NODE_OPTIONS=--max-old-space-size=4096 pnpm --filter @harmonia/mobile exec jest --runInBand --runTestsByPath __tests__/level-two-complete.test.tsx
```

Die fachlichen Urteile, Prüfkennung und das Datum bleiben für Claudes Erstdurchgang offen. Weitere Schritte sind das fachliche Hören, die Geräteabnahme und die echte Tutor-Kalibrierung.
