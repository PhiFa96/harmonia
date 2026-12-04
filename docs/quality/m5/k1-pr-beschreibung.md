# M5-K1 – Korrekturen am Erstdurchgang der Stufe 1

Arbeitsbranch `codex/m5-k1-stufe-1-korrekturen` auf `main@b19e161b17ba7726989a1235e79d5bad2149f8e3`. Katalog und Fähigkeitsplan stehen auf Version 34. Alle 1.171 Katalogdatensätze haben den Status `entwurf`. Das Freigabeprotokoll ist leer, der öffentliche Katalog enthält null Lektionen.

## Abgleich mit dem Erstdurchgang (Claude Code, 04.12.2026)

Die Berichte unter `docs/quality/m5/stufe-1/erstdurchgang/` lagen auf dem ungemergten Branch `claude/clever-goodall-u953k2` und werden mit diesem PR nach `main` übernommen. Der Abgleich mit der [Gesamtübersicht](stufe-1/erstdurchgang/README.md) ergibt Folgendes: Die Gruppen A–E und die drei Nebenbefunde der Stufe 2 entsprechen den Zeilen A1–F3 unten. Damit sind alle 22 `nachbessern`-Zeilen und die ohne Fehlerstatus genannten englischen Bewegungsoptionen abgedeckt. Für E empfahl der Bericht eine Kante zu `interval.semitone-distance` beziehungsweise `interval.generic-size`. Die umgesetzten Kanten zu den Intervallqualitäten schließen beide transitiv ein und decken zusätzlich die Antwortnamen ab. B2 nannte im Bericht `rhythm.l1.simple-meter.read.exercises`. Die Vorlagenkorrektur erfasst diesen Satz, wie der Prüfwertdiff zeigt.

## Zuordnung der Befunde

Der im Auftrag genannte Ordner `docs/quality/m5/stufe-1/erstdurchgang/` fehlt auf der Basis, auf dem beim Abgleich aktuellen `main` und im verfügbaren Workspace. Die 22 Zeilen und F1–F3 sind deshalb aus den ausgeschriebenen Punkten abgeleitet. Die ursprünglichen Befund-IDs und Einzelurteile konnten nicht abgeglichen werden. B5 und D7 dienen als gemeinsame Regressionen der betreffenden Zeilen.

| Befund | Datensatz | Version alt → neu | Änderung | Regression |
| --- | --- | --- | --- | --- |
| A1 | `fundament.reading-and-listening.exercises` | 1 → 34 | Hörintervall-Hinweis 2 zeigt zwei Optionen | A3, Grundlagen |
| A1 | `aural.l1.pitch-intervals.intervals.exercises` | 14 → 34 | Zwei Optionen für Terzen und reine Intervalle | A3, Gehörbildung |
| A2 | `rhythm.l1.simple-meter.meter.exercises` | 8 → 34 | Zwei Optionen für 2/4, 3/4 und 4/4 | A3, Taktarten |
| A2 | `rhythm.l1.simple-meter.count-in.exercises` | 8 → 34 | Eingrenzung bei Taktartfragen im Einzählen | A3, Einzählen und Auftakt |
| B1 | `fundament.reading-and-listening.exercises`, `intervals.l2.qualities-build.practice.exercises` | 1 → 34, 13 → 34 | Englischer Artikel für alle Intervallqualitäten, etwa „an augmented fourth“ und „an octave“ | B1, sieben Qualitäten plus Prime und Oktave |
| B2 | `rhythm.l1.simple-meter.meter.exercises`, `rhythm.l2.subdivision.apply.exercises` | 8 → 34, 13 → 34 | Notenanfänge und Grundschläge unabhängig flektiert | B2, vier Zahlenkombinationen |
| B3 | `history.l1.overview.periods.exercises` | 11 → 34 | Epochenrichtung als Wendung | B5, drei Themen und beide Richtungen |
| B4 | `history.l1.overview.observation.exercises` | 11 → 34 | Beobachtung mit DE/US/GB-Anführungszeichen in der Erklärung | B5, beide Klangquellen und alle vier Antwortauswahlen |
| C | `area.intervals` | 2 → 34 | Englischer Bereichstitel mit Glossar-`_cap` | Sprachprüfung C |
| C | `notation.l1.register.article` | 5 → 34 | Englischer Artikeltitel mit Glossar-`_cap` | Sprachprüfung C |
| C | `rhythm.l1.pulse.card-rhythm` | 6 → 34 | Englischer Satzbeginn des Kartentextes | Sprachprüfung C |
| C | `rhythm.l1.pulse.card-tempo` | 6 → 34 | Englischer Satzbeginn des Kartentextes | Sprachprüfung C |
| C | `rhythm.l1.pulse.article` | 6 → 34 | Artikelüberschrift und Einleitungen zweier Abschnitte | Sprachprüfung C |
| C | `rhythm.l1.values.card-short-rests` | 7 → 34 | Englischer Beginn der Bildunterschrift | Sprachprüfung C |
| C | `rhythm.l1.values.article` | 7 → 34 | Gemeinsame Bildunterschrift mit Großbuchstaben | Sprachprüfung C |
| D1 | `notation.l1.staff.article` | 3 → 34 | Stammtöne E4–F5 werden ohne Oktavangabe abgefragt | D1, alle sieben Namen und neun Notenpositionen über 400 Seeds |
| D2 | `rhythm.l1.values.card-shapes`, `rhythm.l1.values.article` | je 7 → 34 | Zweimal „an eighth note“ in en-US | D2, gesamter Lernkatalog, und D7, beide gemeinsame Vorkommen |
| D3 | `rhythm.l1.values.card-long-rests`, `rhythm.l1.values.article` | je 7 → 34 | Glossar löst im britischen Text „stave“ ein | D3/D7, Karte und Artikel |
| D4 | `history.l1.overview.card-forces`, `history.l1.overview.article` | 11 → 34, 12 → 34 | „The performing forces describe“ | D4/D7, beide Englischvarianten |
| D5 | `history.l1.overview.card-evidence`, `history.l1.overview.article` | je 12 → 34 | „A source label may give“ | D5/D7, beide Englischvarianten |
| D6 | `history.l1.overview.card-coexistence`, `history.l1.overview.article` | 11 → 34, 12 → 34 | „Many styles have coexisted since 1900“ | D6/D7, beide Englischvarianten |
| E | `aural.third-fourth-fifth` | 2 → 34 | Voraussetzungen `interval.thirds` und `interval.perfect-fourth-fifth-octave` | Graph, Lernpfad und Einstufung |
| F1 | `key.signature-read-treble` | 28 → 34 | Korrekte Flexion im deutschen Titel, gleiche Reichweite in US/GB | F1, alle drei aufgelösten Titel |
| F2 | `area.scales` | 2 → 34 | Englischer Bereichstitel mit Glossar-`_cap` | Sprachprüfung C |
| F3 | 12 Übungssätze der Stufe 2 mit Notenbild-Quellen für `CONTEXT_CHOICE`, u. a. `notation.l2.spelling.foundation.exercises`. Weitere 36 Sätze im Prüfwertdiff. | Stufe 2 je 13 → 34 | Großbuchstabe am Schlüsselnamen der Screenreader-Beschreibung | F3, Notationsbeschreibung DE/US/GB |

In visuellen Qualitätsfragen führt die Halbtonzahl ebenfalls unmittelbar zur richtigen Option. Bei der expliziten Qualitätsfrage enthielt Hinweis 2 sogar die Zuordnung aller Zahlen zu den Qualitäten. Beide Varianten verwenden nun die Eingrenzung. Fragen nach Intervallnummer, Halbtonabstand und der separate Reinheitsvergleich behalten ihre jeweiligen Anleitungen. Der Reinheitsvergleich nennt allgemeine Vergleichswerte, ohne den Abstand der konkreten Aufgabe vorzugeben. Die englischen Bewegungsoptionen in `intervals.l1.size.motion.exercises` (9 → 34) heißen jetzt „Leap“, „Step“ und „Repeated note“.

Der Ablenker ist die erste falsche Option in der bereits mit dem Aufgaben-Seed gemischten Reihenfolge. Die Lösung kann links oder rechts stehen. Der einzige Auftritt der Lösung in Hinweis 2 ist als gleichwertige Alternative. Bei Taktarten ist die Schlagzahl Teil beider Antwortbeschriftungen. Die erläuternde Hinweissprache nennt keine Zahl, die alleine auf eine der Optionen weist. Andere Aufgaben in denselben Sätzen, etwa Auftaktfragen oder Singaufgaben, wurden auf versehentliche Eingrenzung geprüft.

In der Stufe-2-Aufgabe `rhythm.l2.subdivision.practice.exercises` identifiziert die Gruppierung 1 + 1 + 1 gegenüber 3 + 3 die Antwort 3/4 bzw. 6/8. Deshalb gilt die Eingrenzung auch dort und im Stufe-1-Satz `rhythm.l1.simple-meter.read.exercises`. Wenn mehrere angebotene Taktarten dieselbe Gruppierung haben, bleibt die Gruppierung im Hinweis erhalten. Ein Beispiel ist 3/4 gegenüber 3/8.

## Sprachprüfung

`check:content` prüft die aufgelösten Katalogtitel einschließlich Abschnittsüberschriften, außerdem Anfänge und Satzanfänge der zugehörigen Lerntexte und Bildunterschriften. Die englische Artikelregel läuft über dieselbe Textmenge in US/GB. Sie erkennt Schreibungen wie „a eighth“, „a octave“ und „a augmented“. B1 prüft die tatsächlich gerenderten Intervall-Erklärungen.

Die Satzprüfung berücksichtigt `z. B.`, `d. h.`, `bzw.`, `usw.`, `e.g.` und `i.e.` sowie die deutsche Schreibweise „20. und 21. Jahrhundert“. Helmholtz-Töne und deutsche Molltonarten behalten ihre fachlich erforderliche Kleinschreibung in Lerntexten und Bildunterschriften. Die Titelregel gilt auch für diese Notation. Katalogtitel wurden dafür beispielsweise mit „Mittleres c¹“ oder „The ii–V–I progression“ formuliert. Die englische Artikelprüfung berücksichtigt /w/ und /j/ bei `one`, `unison`, `unit`, `uniform`, `unique`, `universal` und `use` samt aufgeführten Beugungen. `A` kann ein Tonname oder Formteil sein, und `ii` in einer Akkordfolge wird „two“ gelesen. Diese Ausnahmen liegen im [Prüfskript](../../../tools/check-content-language.mjs).

## Lernpfad und Einstufung

Die beiden neuen Graphkanten verlangen die Qualitäten, die in den Hörantworten vorkommen. `interval.generic-size` und `interval.semitone-distance` sind von beiden neuen Kanten transitiv erreichbar. Der Fähigkeitsplan und seine Diagramme zeigen die tatsächlichen Kanten und führen die Intervallqualitäten vor der Gehörbildung. Die getrennte fachliche Prüfung folgt [ADR 0005](../../decisions/0005-fachliche-pruefung-durch-claude.md).

Der Lernpfad behandelt die Einheit `aural.l1.pitch-intervals` als sequenziell. Daher bleibt ihre erste Lektion gesperrt, bis kleine und große Terz sowie reine Quarte, Quinte und Oktave in `intervals.l1.first-qualities` bestanden oder durch zulässige Einstufungsnachweise abgedeckt sind. Die Reihenfolge in der Gehörbildung ist anschließend Richtung → Melodievergleich → Hörintervalle.

**Ja, eine Bereichsempfehlung kann ein aktuell gesperrtes Ziel nennen.** Beim Gehörbildungs-Tier 0 empfiehlt sie weiter `aural.l1.pitch-intervals.direction` und listet die fehlenden Voraussetzungen. Der allgemeine Startpunkt führt zu einer verfügbaren Lektion. Der Bereichsbutton kann weiterhin die gesperrte Ziellektion öffnen, deren Zugang der Lernpfad prüft. Bei Tier 1 fällt `aural.l1.pitch-intervals` aus den geschätzt übersprungenen Einheiten, solange die Intervallqualitäten fehlen. Die alte Einstufungsbank 33 kann wegen der Versionsbindung im Katalog 34 nicht wiederaufgenommen werden.

## Inhaltsversionen, Wiederaufnahme und erneute Fachprüfung

Der [vollständige Prüfwertdiff](k1-pruefwertdiff.md) nennt alle 175 geänderten Katalogdatensätze mit alten und neuen Versionen und Prüfwerten. Er listet außerdem die 59 Lektionen mit geänderten festen Mischplänen und gleich gebliebenem Lektionsprüfwert. Der Wiederaufnahmedialog erkennt alte aktive Durchgänge über die Lektionsversion und den Planschlüssel. Bei geändertem Inhalt muss die betroffene Lektion neu gestartet werden. Ein adaptiver Plan ist ebenfalls veraltet, sobald er eine alte Wiederholungsquelle referenziert. Für fokussiertes Üben und Wiederholen ändert sich die gebundene Katalogversion. Alte Abschlüsse zählen im aktuellen Lernpfad nur, sofern ihre Lektionsversion weiterhin passt.

## Negativnachweis auf der Basis

In einem abgetrennten Worktree auf `b19e161` liefen dieselben neuen Testdateien und Prüfregeln gegen die ursprüngliche Engine, Texte und Daten. Beim Prüflauf `check:content` wurde zusätzlich der Aufruf der Sprachprüfung übernommen.

| Befehl im Basis-Worktree | Beobachtete Ausgabe |
| --- | --- |
| `pnpm --filter @harmonia/content exec vitest run src/m5-k1-graph.test.ts src/m5-k1-hints.test.ts` | `10 failed \| 1 passed`. A3 erwartete zwei Optionen und erhielt u. a. null. E fand lediglich `aural.pitch-direction`, die Gehörbildung war zu früh offen und die Einstufung meldete die Qualitätseinheit nicht. Der alte Durchgang ließ sich auf seiner ursprünglichen Version wiederaufnehmen. |
| `pnpm --filter @harmonia/exercises exec vitest run src/m5-k1-feedback.test.ts src/level-two-sources.test.ts` | `16 failed \| 60 passed`. Unter anderem fehlte „a major third“, der Text enthielt „1 Notenanfänge“, Epochen lieferten einen Satz statt der Wendung, die Beobachtung blieb unzitiert, die Bewegungsoptionen waren kleingeschrieben und F3 ergab „treble clef.“. |
| `node tools/check-content.mjs --check` | Exit 1 mit 36 Sprachbefunden. Darunter `content.curriculum.areas.intervals: Titel beginnt klein`, `content.levelTwoPeriodContexts.baroqueBody: Satz beginnt klein mit „basso“` sowie „A eighth“ und „a eighth“ in `content.valuesStart.shapesBody`. |
| `node --test --test-name-pattern=M5-K1 tools/content-pipeline.test.mjs` | `# pass 0`, `# fail 11`. D1, die acht Lokalisierungsfälle D2–D7, die Katalogprüfung und F1 schlugen an. |

Die Kontrollfälle für unverändertes Verhalten bleiben auf der Basis grün. Dazu gehören die mehrdeutige Taktgruppierung, B2 bei zwei Pluralen und die vorhandenen Sortierwendungen für Notenwerte und Tonhöhen.

## Prüfmappen

`pnpm content:review-pack --level 1` und `pnpm content:review-pack --level 2` erzeugten die lokalen HTML- und JSON-Prüfunterlagen unter `artifacts/quality/m5-pruefmappe/`.

| Stufe | Einheiten | Lektionen | Spezifikationen | Erstaufgaben | Karten | Artikel | Prüfbogenzeilen |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 13 | 37 | 78 | 624 | 106 | 13 | 258 |
| 2 | 17 | 49 | 59 | 472 | 147 | 17 | 377 |

## Lokale Prüfungen

- `pnpm typecheck`, `pnpm check:i18n`, `pnpm check:content`, `pnpm check:curriculum` und `pnpm check:deno` waren erfolgreich. Der neue Sprachcheck erfasst je Sprache 1.770 aufgelöste Katalogtexte.
- `APP_VARIANT=production pnpm --filter @harmonia/mobile build:web` exportierte die App frisch. `pnpm check:content:bundle` prüfte 50 JavaScript-Dateien und die HTML-Dateien auf unveröffentlichte IDs und Texte.
- `NODE_OPTIONS=--max-old-space-size=8192 pnpm lint` wurde vom Cloud-Speicherlimit beendet (Exit 137). Die vollständige Lintprüfung mit dem CI-Limit von 4.096 MiB war erfolgreich.
- Die Pakettests wurden mit einem Vitest-Worker nacheinander ausgeführt. Alle 4.024 Fälle bestanden über den Gesamtlauf und die gezielte Wiederholung der beiden Suiten mit aktualisierten Versionsassertionen. Der erste Sammelaufruf `pnpm test` stoppte an einer älteren D5-Texterwartung, die anschließend an die korrigierte Form angepasst wurde.
- Die Werkzeugtests deckten 406 Fälle ab. Von 367 Fällen im ersten Block bestanden 366 sofort. Die historische Stufe-5-Fixture wurde für ihre eigenen Datensätze auf die Migrationsversion 31 zurückgesetzt und bestand in der gezielten Wiederholung. Der zweite Block bestand alle 39 Fälle.
- Alle 108 App-Suiten sind über die Teil- und Wiederholungsläufe abgedeckt. Das Cloud-Speicherlimit beendete den Gesamtlauf während der Stufe-2-Suite. Die übrigen 53 Suiten bestanden in drei getrennten Jest-Prozessen. Alle 43 Stufe-2-Fälle bestanden in vier eigenen Prozessen mit 11, 11, 11 und 10 Fällen. Die korrigierten Assertions für Karten, Artikelzitate und SQLite-Speicherung wurden separat nachgeprüft.
