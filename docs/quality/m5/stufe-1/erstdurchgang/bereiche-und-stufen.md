# M5 Erstdurchgang Stufe 1 – Bereiche und Stufen

- Durchgang: `erst`, Prüfdatum 2026-12-04, Prüfer: Claude Code
- Prüfbereiche: `fachlich`, `sprache-de`, `sprache-en-us`, `sprache-en-gb` (Notation und Klang sind für diese Datensätze ohne Inhalt)
- Grundlage: Prüfmappe Stufe 1 (`pnpm content:review-pack --level 1`), `packages/content/src/catalogue.json`, `packages/i18n/src/authored-content.json`, `packages/i18n/src/glossary.ts`, Anzeige in `apps/mobile/src/components/placement-results.tsx`

| kind | id | v | Ergebnis | Kurzbefund |
| --- | --- | --- | --- | --- |
| areas | area.aural | 2 | bestanden | Gehörbildung / Aural skills |
| areas | area.history | 2 | bestanden | Musikgeschichte und Quellen / Music history and sources |
| areas | area.intervals | 2 | **nachbessern** | EN-Titel beginnt klein: „intervals“ |
| areas | area.notation | 2 | bestanden | Notation und Tonhöhen / Notation and pitches |
| areas | area.rhythm | 2 | bestanden | Rhythm and meter (US) / metre (GB) |
| areas | fundament | 1 | bestanden | Hinweis: Titel „Grundlagen“ gleicht dem Stufe-2-Titel |
| levels | aural.level-1 | 2 | bestanden | Stufe 1: Einstieg / Level 1: Getting started |
| levels | fundament.level-1 | 1 | bestanden | Stufe 1 / Level 1 |
| levels | history.level-1 | 2 | bestanden | wie oben |
| levels | intervals.level-1 | 2 | bestanden | wie oben |
| levels | notation.level-1 | 2 | bestanden | wie oben |
| levels | rhythm.level-1 | 2 | bestanden | wie oben |

## Befunde

**area.intervals (Fehler, en-US und en-GB).** Der Titel lautet `$t(glossary:interval_other)` und wird deshalb als „intervals“ ausgegeben. Alle anderen Bereichstitel beginnen groß („Aural skills“, „Rhythm and meter“, „Notation and pitches“). Die Einstufungsergebnisse zeigen Bereichstitel als Überschrift (`placement-results.tsx`, `variant="title2"`). Das Glossar erzeugt dafür die Form `interval_other_cap` (`glossary.ts`, `capitalizeFirst`). Vorschlag: `$t(glossary:interval_other_cap)`. Im Deutschen ist „Intervalle“ als Substantiv ohnehin groß. Derselbe Fehler steckt im Stufe-2-Bereich `scales` („scales and keys“); er gehört zur Stufe-2-Prüfung.

**fundament (Hinweis, kein Fehler).** Der Bereich „Grundlagen / Foundations“ trägt denselben Namen wie die Stufe „Stufe 2: Grundlagen / Level 2: Foundations“. Das kann verwirren, ist aber fachlich und sprachlich korrekt.

## Geprüft ohne Befund

„Rhythmus und Metrum“ folgt korrekt der US/UK-Schreibung meter/metre. Die Stufennummern passen zu ihren Bereichen (`areaId`, `number: 1`).
