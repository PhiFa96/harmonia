# M5-K5 – Nacharbeit Stufe 2 (E-1 bis E-3)

## Arbeitsschritt

Kein Issue. Dieser Schritt behebt die Befunde E-1 bis E-3 und die Hinweise H-12 und H-14 aus dem [Erstdurchgang der K4-Zeilen](stufe-2/erstdurchgang/k4-nacharbeit.md). Grundlage ist `main@495f9d4` (#212). Katalog und Fähigkeitsplan gehen von 38 auf 39.

Codex hatte keine Kapazität, deshalb hat Claude die Nacharbeit selbst umgesetzt. Das Übergabeformat ist dasselbe wie bei K4: Prüfwertdiff und Zuordnungstabelle.

**Unabhängigkeit:** Der nächste Erstdurchgang dieser Zeilen prüft Claudes eigene Korrekturen. Der Bericht dazu muss das offen sagen. Der Zweitdurchgang mit anderer Kennung bleibt Pflicht.

## Was ändert sich?

| Befund | Änderung | Datensätze | Test (`packages/content/src/m5-k5.test.ts`) |
| --- | --- | --- | --- |
| E-1 | Erklärung und Hinweis 3 beginnen mit dem Akkordnamen. `sentenceStartChordName` in `feedback.ts` schreibt ein Adjektiv am Anfang groß: „Verminderter Dreiklang auf C“, „Übermäßiger Dreiklang auf Es“. Tonartnamen mit Bindestrich wie „c-Moll-Dreiklang“ bleiben klein. Im Deutschen kennzeichnet der Kleinbuchstabe Moll, ein großes „C-Moll“ wäre fachlich falsch. Englische Namen beginnen ohnehin mit dem Tonnamen. Fragen, die den Namen mitten im Satz verwenden, haben eigene Werte und sind unverändert. | alle Akkordsätze mit verminderten, übermäßigen oder (Stufe 3/4) Septakkorden, siehe Prüfwertdiff | „E-1“: kein kleines Adjektiv am Anfang von Hinweis 3 und Erklärung, für alle Akkordsätze, 64 Seeds, drei Sprachen; „lässt Moll-Tonartnamen klein“ |
| E-2 | DE-Hinweis 1 `contextHint1_fifth-neighbour`: „Eine Quinte aufwärts geht auf dem Quintenzirkel einen Schritt in die Kreuzrichtung. Das kann zuerst ein vorhandenes b entfernen.“ Der Wortlaut folgt der Karte `fifthsBody`. en-US ergänzt: „This can first remove an existing flat.“ en-GB übernimmt den en-US-Text. | `scales.l2.keys.practice(.exercises)` | „E-2“: kein „um ein Kreuz“, neuer Satz in DE und en-US, mindestens eine Aufgabe aufwärts von einer b-Tonart |
| E-3 | Hinweis 2 bei `CHORD_IDENTIFY` mit mehr als zwei Optionen ist jetzt `exercise.choiceHint2`. Der vorhandene Mechanismus (`narrowChoices`) nennt die Lösung und eine falsche Option, wie in K1/K3 für andere Typen. Bei zwei Optionen bleibt der bisherige Hinweis; er nennt keine Option. `CHORD_BUILD` behält `chordHint2`/`chordSeventhHint2`, denn beim Schreiben sagt der Hinweis nichts über eine Auswahl. | `aural.l2.triads.practice/.apply`, `chords.l2.inversions.practice` (Sätze und Lektionen) | „E-3/H-14“: genau zwei echte Optionen einschließlich der Lösung bei mehr als zwei Optionen, keine Option bei zwei, keine Terz-/Quintangabe |
| H-14 | Dieselbe Regel gilt für Septakkorde (`chordSeventhHint2`) in Erkennungsaufgaben. | `chords.l3.sevenths.lesson1–3`, `chords.l4.extensions.lesson1–3`, `jazzpop.l3.harmony.lesson2–3`, `jazzpop.l4.voicings.lesson1–3`, `aural.l4.preparation.lesson1` (Sätze und Lektionen) | wie E-3 |
| H-12 | Neue Schlüssel `exercise.chordIdentifyExplanation` und `exercise.chordSeventhIdentifyExplanation`, ohne den Satz „Beim Schreiben zählen …“ / „Written answers require …“. Sie gelten nur für `CHORD_IDENTIFY`. Die Texte für `CHORD_BUILD` sind bytegleich. | alle Akkord-Erkennungssätze, darunter `aural.l2.triads.foundation(.exercises)` | „H-12“: Erkennung ohne, Schreiben mit dem Satz |

Prüfwerte: 38 geändert, 0 neu, alle auf Version 39 und `entwurf`. Davon sind 14 Zeilen der Stufe 2 und 24 der Stufen 3 und 4. Fünf Zeilen fallen von `in_pruefung` auf `entwurf` zurück:
- `chords.l2.qualities.apply.exercises`;
- `chords.l2.inversions.practice.exercises` und die Lektion `chords.l2.inversions.practice`;
- `aural.l2.triads.foundation.exercises` und die Lektion `aural.l2.triads.foundation`.

Einzelheiten stehen in der [Prüfwertdiff](k5-pruefwertdiff.md). Das Freigabeprotokoll `release-log.json` ist bytegleich. Partituren, Klang, Lösungen und Optionen sind unverändert, geändert sind nur Texte.

Die eingefrorenen Tutor-Testkataloge v1/v2 (`tools/tutor-benchmark/catalogue*.json`) sind nachgezogen: `chords.l2.inversions.practice` steht dort jetzt auf 39, mit je vier Fällen pro Katalog. Ohne diese Änderung bricht die simulierte Batchvorbereitung mit „Lernnachweis: changed“ ab, wie zuerst bei K4.

## Offen, nicht Teil dieses Schritts

- H-1, H-2, H-3, H-6, H-7, H-10, H-11 und H-13 aus den Berichten.

## Neustart aktiver Durchgänge

Lektionen mit neuer Version verlangen einen neuen Durchgang. Das gilt auch für gespeicherte Lektions- und Vorschaudurchgänge, deren Mischplan Aufgaben aus einem geänderten Satz importiert. Der Katalogwechsel 38 → 39 setzt kataloggebundene Vorschauen zurück, wie bei K1 bis K4.

## Wie wurde es geprüft?

Lokal am K5-Stand:
- **Typen und Lint:**
  - `pnpm typecheck`;
  - `pnpm lint` mit `NODE_OPTIONS=--max-old-space-size=8192`. Der vollständige Lauf meldete drei automatisch behebbare Fehler in `m5-k5.test.ts`. Ich habe sie mit `eslint --fix` behoben und danach nur diese Datei und `feedback.ts` erneut mit ESLint geprüft, ohne Befund. Den vollständigen Lauf übernimmt die CI.
- **Formatierung:** `prettier --check` auf allen geänderten Dateien.
- **Inhalte und Übersetzungen:** `pnpm check:i18n`, `pnpm check:content` nach `content:publish`, `pnpm check:curriculum` nach `curriculum:render`, `pnpm check:deno`.
- **Tutor:** `check:tutor:catalogue` (245 Fälle) und `check:tutor:catalogue-v2` (315 Fälle). Dazu die simulierte Tutor-Batchmechanik (prepare/simulate/evaluate mit 1.470 Dialogen) und `assert-tutor-benchmark`, beides ohne Modellanfrage.
- **Vitest:**
  - `@harmonia/exercises`: 47 Dateien, 765 Tests;
  - `@harmonia/i18n`: 577 Tests;
  - `@harmonia/content`: 1.590 Tests, darunter 57 in `m5-k5.test.ts`.

**Gegenprobe:** Mit zurückgestellten Quelländerungen (`git stash`) schlagen 43 der neuen Tests fehl. Davon entfallen 17 auf E-1, 1 auf E-2, 12 auf E-3/H-14 und 13 auf H-12.

**Unabhängige Zählung am alten Stand:** Kleingeschriebene Adjektive standen in `chords.l2.qualities.apply` in 128 Aufgaben, in `chords.l2.inversions.practice` in 73, in `chords.l2.inversions.apply` in 14 und in `aural.l2.triads.practice` in 73. Das entspricht dem Bericht. Nach K5 sind es überall 0.

Die Ergebnisse der übrigen Läufe stehen im PR.

## Nächster Schritt

Erstdurchgang der 38 Zeilen mit dem Hinweis auf die Selbstprüfung. Da sich keine Partitur geändert hat, braucht es keine neue Klangaufnahme. Die Prüfmappe der Stufe 2 wird dafür am Prüfwert von Katalog 39 neu erzeugt.
