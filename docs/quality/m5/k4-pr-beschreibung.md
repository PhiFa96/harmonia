# M5-K4 – Nacharbeit Stufe 2 (C-1 bis G-3)

## Arbeitsschritt

Kein Issue. Dieser Schritt behebt die Befunde aus dem [Erstdurchgang der übrigen Stufe-2-Pakete](stufe-2/erstdurchgang/uebrige-pakete.md). Grundlage ist `main` mit #210, Katalog und Fähigkeitsplan 37 → 38.

Codex hatte keine Kapazität. Claude hat die Nacharbeit deshalb selbst umgesetzt, im üblichen Übergabeformat (Prüfwertdiff, Zuordnungstabelle).

**Unabhängigkeit:** Der nächste Erstdurchgang dieser Zeilen prüft damit Claudes eigene Korrekturen. Der Bericht dazu muss das offen sagen. Der Zweitdurchgang mit anderer Kennung bleibt Pflicht.

## Was ändert sich?

| Befund | Änderung | Datensätze | Test |
| --- | --- | --- | --- |
| C-1 | `question_CHORD_DIATONIC` und `contextQuestion_diatonic-triad` je mit eigener Mollfassung (`_minor`). Den Satz zu natürlichem Moll gibt es nur noch in Molltonarten. | `chords.l2.inversions.apply(.exercises)` | `m5-k4.test.ts` „C-1“: 64 Seeds; Dur ohne, Moll mit Klausel |
| C-2 | Bei `rootPosition: true` trägt die Quelle das Merkmal. Frage, Hinweis 1/2 und Erklärung haben eigene Grundstellungsfassungen (`_root`). | `chords.l2.qualities.foundation(.exercises)` | „C-2/C-3“: kein „Lage kann wechseln“, kein Umkehrungshinweis; gemischte Lagen behalten ihn |
| C-3 | „Die Engine bestimmt …“ wird zu „Aus den notierten Tönen ergibt sich …“ / „From the notated pitches …“. | dieselben, Vorlage auch für gemischte Lagen | „C-2/C-3“: kein „engine“ |
| C-4 | „Schreibtask(s)“ wird zu „Schreibaufgabe(n)“. | `chords.l2.inversions.article`, `.card-major-degrees`, `chords.l2.qualities.article`, `.card-four`, Lektionen `chords.l2.inversions.apply`, `chords.l2.qualities.apply` | `content-pipeline.test.mjs` „K4“: `germanTaskProblems`; `check:content` prüft alle DE-Texte |
| S-1 | en-GB: „The quaver pitch“ wird zu „The eighth pitch“. | `scales.l2.major.article`, `.card-letters`, Lektion `scales.l2.major.foundation` | `britishNounProblems` („quaver pitch“) |
| S-2 | DE „Der Grundton ist der Ton, auf dem die Tonart aufbaut.“; EN „The tonic is the home note on which the key is built.“ | `scales.l2.major.article`, `.card-tonic`, Lektion `scales.l2.major.apply` | Textdiff, neuer Erstdurchgang |
| S-3 | „innerhalb des Takt“ wird zu „in seinem Takt“. Damit gibt es keinen Genitiv aus dem Glossar mehr. | `scales.l2.key-reading.article`, `.card-scope`, Lektion `.lesson` | Textdiff, neuer Erstdurchgang |
| S-4 | `question_SCALE_BUILD` und `scaleExplanation` setzen `scaleNoun_*` mit Artikel ein: „Schreibe die harmonische Molltonleiter …“ / „Write the harmonic minor scale …“. Die Erklärung beginnt mit „Die …“ / „The …“. | `scales.l2.major.practice`, `scales.l2.minor.foundation/.practice/.apply` (Sätze und Lektionen) | „S-4“: alle vier Typen, 64 Seeds, drei Sprachen |
| S-5 | en-US: neighbor(s), neighboring, neighborhood, color, program. en-GB behält die britischen Formen über eigene Overrides. | `scales.l2.keys.article`, `.card-fifths`, `.card-nearby`, `.practice(.exercises)`; `aural.l2.melody.article`, `.card-major-sound`, Lektion `.practice`; `aural.l2.rhythm-detail.article`, `.card-silence`, Lektion `.apply`; `history.l2.jazz-pop-sources.foundation/.apply` | `americanSpellingProblems` in `check:content` für alle Inhalts- und `exercise.*`-Texte in en-US; „S-5“ in `m5-k4.test.ts` |
| A-1 | `chordAuralHint1`: „Höre danach auf den tiefsten Akkordton“. Der falsche Genitiv „des Akkord“ entfällt. | `aural.l2.triads.foundation/.practice/.apply` (Sätze und Lektionen) | „A-1 und H-5“: kein „des Akkord“ |
| G-1 | Gleiche Jahre bei derselben Aufführung bekommen einen eigenen Satz: „… übereinstimmend auf 1923“ / „Two reports both date …“. | `history.l2.jazz-pop-sources.apply(.exercises)` | „G-1/G-2“: kein „1923 beziehungsweise 1923“, eigener Satz vorhanden |
| G-2 | Das zweite Jahr ist `year + pick([0, 1, 2])` statt bis zu 100 Jahre später. DE heißt es jetzt „aus dem Jahr 1917“. Die Antwort folgt weiter aus der Beziehung. | dieselben und über die Vorlage `history.l3.methods.lesson2/3`, `history.l4.survey.lesson2/3` | „G-1/G-2“: Abstand 0–2, Antwort aus Beziehung, kein „aus 1917“ |
| G-3 | en-GB: „musical practise“ wird zu „musical practice“. | `history.l2.jazz-pop-sources.article`, `.card-communities`, `.card-record-business`, Lektion `.foundation` | `britishNounProblems` („musical practise“) |
| H-5 | Hörfrage bei reiner Grundstellung (alle Antworten in Lage 0): „… den Dreiklang in Grundstellung. Welche Art hörst du?“ | `aural.l2.triads.foundation/.practice` | „A-1 und H-5“ |
| H-8 | DE „Nicht vermutete Klangfarben, sondern der Rhythmus ist gefragt.“ | `aural.l2.rhythm-detail.article`, `.card-silence` | Textdiff |

Prüfwerte: 57 geändert, alle Version 38 und `entwurf`, keine `in_pruefung`-Zeile betroffen. Einzelheiten in der [Prüfwertdiff](k4-pruefwertdiff.md). Das Freigabeprotokoll ist unverändert.

Die Sprachprüfung (`tools/check-content-language.mjs`) prüft jetzt zusätzlich:
- en-US: britische Schreibweisen (neighbour, colour, favour, honour, behaviour, labour, programme, practis…, centre, theatre, travell…, organis/recognis/realis-Formen);
- en-GB: das Substantiv „practise“ und „quaver pitch“;
- DE: „task“.

Die Prüfung erfasst Inhalts- und Aufgabentexte.

Die eingefrorenen Tutor-Testkataloge v1/v2 (`tools/tutor-benchmark/catalogue*.json`) sind nachgezogen, wie bei K2 und K3. `scales.l2.key-reading.lesson` (28) und `scales.l2.major.practice` (13) stehen dort jetzt auf 38, je vier Fälle pro Katalog. Die vier SCALE_BUILD-Fragen übernehmen die S-4-Formulierung. Vorher brach die simulierte Batchvorbereitung mit „Lernnachweis: changed“ ab.

## Offen, nicht Teil dieses Schritts

- H-1, H-2, H-3, H-6, H-7, H-10 aus dem Bericht. Sie betreffen Zeilen auf `in_pruefung`; eine Änderung würde deren Erstdurchgang ungültig machen. Sie sind für einen späteren gemeinsamen Durchgang vorgemerkt.
- H-4 und H-9 bleiben nach der Entscheidung im Bericht unverändert.
- Neuer Hinweis H-11: en-US `levelTwoSpelling.naturalCaption` schreibt „cancelled“. Das ist im amerikanischen Englisch zulässig, aber seltener als „canceled“. Die Sprachprüfung prüft „cancel…“ bewusst nicht. Die Zeile steht auf `in_pruefung`.

## Neustart aktiver Durchgänge

Lektionen mit neuer Version (siehe Prüfwertdiff) verlangen einen neuen Durchgang. Das betrifft auch gespeicherte Lektions- und Vorschaudurchgänge, deren Mischplan Aufgaben aus einem geänderten Satz importiert. Der Katalogwechsel 37 → 38 setzt kataloggebundene Vorschauen zurück, wie bei K1 bis K3.

## Wie wurde es geprüft?

Lokal am K4-Stand:
- `pnpm typecheck`;
- `pnpm lint` (mit `NODE_OPTIONS=--max-old-space-size=8192`): Der vollständige Lauf meldete vier Fehler in `m5-k4.test.ts`. Danach habe ich nur noch diese Datei mit ESLint geprüft, ohne Befund. Den vollständigen Lauf übernimmt die CI;
- `pnpm format:check`;
- `check:tutor:catalogue`, `check:tutor:catalogue-v2` und die simulierte Tutor-Batchmechanik (prepare/simulate/evaluate mit 1.470 Dialogen und `assert-tutor-benchmark`) ohne Modellanfrage, dazu `tutor-benchmark.test.mjs` 24/24;
- `pnpm test:tools` (mit `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`), `pnpm check:deno`;
- `pnpm check:i18n`, `pnpm check:content` (nach `content:publish`), `pnpm check:curriculum` (nach `curriculum:render`);
- Vitest: `@harmonia/exercises` 47 Dateien mit 765 Tests, `@harmonia/i18n` 13/577, `@harmonia/content` 56/1.533.

Die neuen Tests in `m5-k4.test.ts` schlagen am alten Stand fehl; geprüft mit `git stash` der Quelländerungen. Die Ergebnisse der übrigen Läufe stehen im PR.

## Nächster Schritt

Prüfmappe Stufe 2 neu erzeugen. Danach folgt der Erstdurchgang der 57 Zeilen mit dem Hinweis auf die Selbstprüfung. Klangaufnahmen sind nur für `aural.l2.triads` (Hinweistexte, unveränderter Klang) und `aural.l2.melody`/`rhythm-detail` (Karten mit unveränderter Partitur) betroffen; der Klang selbst ist unverändert.
