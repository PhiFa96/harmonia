# M5 N-B/G · Stufe 3: Glossar, Graph und Beispiele (Katalog 46)

## Arbeitsschritt

Sechstes Paket der Nacharbeit N3/N4 ([Arbeitsplan](n3-n4-arbeitsplan.md)), erster Teil von N-B/G. Es bearbeitet aus den Fachprüfungen [`p3-15-stufe-3.md`](../../fachpruefung-phase-3/p3-15-stufe-3.md) und [`p3-16-stufe-4.md`](../../fachpruefung-phase-3/p3-16-stufe-4.md):

- **G:** fehlende Glossarbegriffe für die harmonischen Funktionen;
- **A7:** zwei restliche Graphkanten in Stufe 4;
- **G-07b–d:** Beispiele der Stufe 3, die ihre Karte nicht zeigen.

Die Stufe 4 (A3, B3, B5, B10, B11 und B12 nach Phillips Entscheidung „Karten vertiefen“) folgt im zweiten Teil N-B4 mit Katalog 47. Die Arbeit liegt auf `claude/quirky-fermi-bgy2k5`, Basis `main@5de4b43` (N-D Stufe 4, #223).

## Was ändert sich?

### Glossar: harmonische Funktionen

Acht neue Einträge in `packages/i18n/src/glossary.ts`, Kategorie `chords`, jeweils mit Anmerkung für Autorinnen und Autoren:

| Schlüssel | DE | en-US | en-GB |
|---|---|---|---|
| `tonicFunction` | Tonika | tonic | – |
| `dominant` | Dominante | dominant | – |
| `subdominant` | Subdominante | subdominant | – |
| `secondaryDominant` | Zwischendominante | secondary dominant | – |
| `leadingTone` | Leitton | leading tone | leading note |
| `tonicization` | Tonikalisierung | tonicization | tonicisation |
| `tonicParallel` | Tonikaparallele | tonic parallel | – |
| `subdominantParallel` | Subdominantparallele | subdominant parallel | – |

- **Tonika:** Der Schlüssel heißt `tonicFunction`, weil „Tonika“ die Funktion meint, nicht den Grundton einer Tonleiter. Im Englischen sind beide „tonic“; ersetzt wird dort deshalb nur, wo der deutsche Text die Funktion nennt.
- **Tp/Sp:** Für Riemanns Parallelklänge gibt es im Englischen keine feste Entsprechung; „relative“ hieße im Glossar schon `relativeKey`. Die Anmerkung sagt das. Die Wahl „tonic parallel / subdominant parallel“ ist eine Arbeitsentscheidung und Teil der Literaturprüfung in N-L.
- **Eingesetzt:** In den Texten der Stufen 3–4 (`authored-content.json`, `level-three-exercise.json`, `level-four-exercise.json`) stehen diese Begriffe jetzt als `$t(glossary:…)`. Das betrifft 46 Schlüssel und 135 Sprachfassungen. Deutsch ersetzt freie Wörter, keine Komposita wie „Dominantseptakkord“. Englisch lässt „dominant seventh/key/function/chord“ aus.
- **Gleicher Text:** Ein Skript hat alle 135 geänderten Fassungen vor und nach der Änderung aufgelöst. Sie sind in allen drei Sprachen bis aufs Zeichen gleich. Nur en-GB ändert sich gewollt: „leading note“ und „tonicisation“ statt der US-Formen, die dort vorher standen.

### Graph (Rest von A7)

| Fähigkeit | Bisher | Neu |
|---|---|---|
| `analysis.l4.score.s1` | `forms.l4.sonata.s3` | `forms.l3.designs.s3`, `harmony.l3.cadences.s3` |
| `history.l4.survey.s1` | `history.l3.methods.s3`, `analysis.l4.score.s3` | `history.l3.methods.s3` |

Werkanalyse setzt damit Formen und Kadenzen der Stufe 3 voraus, nicht die Sonatenform, und der Geschichtsüberblick nicht mehr die Werkanalyse. `check:curriculum` meldet keinen Zyklus; die Diagramme sind neu erzeugt.

### Beispiele der Stufe 3 (G-07b–d)

Jedes geänderte Beispiel steht auf der Karte und gleich im Artikelabschnitt. Die Beschriftungen sind in DE, en-US und en-GB neu geschrieben und nennen Fachbegriffe über das Glossar.

| Karte | Bisher | Neu |
|---|---|---|
| Jazz/Pop: Backbeat | ein Takt C–E–G–E in Vierteln, ohne Betonung | zwei Takte, zwei Systeme (`parts`): Akkord auf 2 und 4, Bass auf 1 und 3 |
| Jazz/Pop: Leadsheet | G–H–D–F ohne Symbol | Melodie mit Akkordsymbolen G7 und C (`@ch:`) |
| Jazz/Pop: II–V–I | drei Vierklänge ohne Symbole | dieselben Klänge mit Dm7, G7, Cmaj7 (`@ch:`) |
| Familien: Streicher | Tonleiterausschnitt, ein System | zwei Systeme (`parts`): Violine im Violin-, Violoncello im Bassschlüssel |
| Familien: Holzbläser | Tonleiterausschnitt, ein System | zwei Systeme (`parts`): Oberstimme und Fagottlinie |
| Familien: Blechbläser | Dreiklangszerlegung | gleiche Noten, Beschriftung: Posaune und Tuba notieren ohne Transposition |
| Familien: Schlagwerk | zweimal C3 | zwei Paukentöne C3 und G2 |
| Familien: Grenzen | G4 und D5 | derselbe notierte Ton D5 zweimal, für Flöte und Trompete |
| Partituren: Ordnung | ein System | zwei Systeme (`parts`), die gleichzeitig zu lesen sind |
| Modulation: Pivot | a-Moll und D-Dur ohne Kontext | C – a – D – G mit Funktionszeichen I, vi=ii, V, I (`@fn:`) |

- **Klangquellen:** Wo ein Instrument gemeint ist, sagt die Beschriftung jetzt „Klavierklang, keine Instrumentenprobe“.
- **Bewusst unverändert:**
  - Die Transpositionskarte (G-07c) war schon zweisystemig und richtig beschriftet.
  - Die Geschichtskarten haben ehrliche, allgemeine Beschriftungen; Karten brauchen ein Beispiel, und ein besseres Notenbild gibt es für diese Aussagen nicht.
- **Instrumentenfamilien L1 und Partituren L1** (offen aus N-D3): Auch mit den neuen Beispielen gibt es keine automatisch prüfbare Anwendungsaufgabe ohne Instrumentenklang. Die Ziele lauten bereits „zuordnen“ bzw. „unterscheiden“ und bleiben so.

### Fehler aus N-M behoben

Im Artikel `aural.l3.dictation.article` zeigte der Abschnitt „Abweichung finden“ noch das alte eintaktige Beispiel. Die Karte hatte ich in N-M (#219) auf zwei Takte geändert, den Artikel aber nicht nachgezogen. Der neue Test, der Karten und Artikelabschnitte vergleicht, hat das gefunden. Der Abschnitt zeigt jetzt dasselbe Beispiel wie die Karte.

## Prüfwerte

- **Geändert:** 56 Datensätze, alle `entwurf`, Version 46:

  | Art | Stufe 3 | Stufe 4 |
  |---|---|---|
  | Fähigkeiten | 4 | 5 |
  | Übungssätze | 4 | 3 |
  | Karten | 19 | 3 |
  | Artikel | 9 | 2 |
  | Lektionen | 4 | 3 |

- **Grund:** Prüfwerte binden die Rohtexte samt Glossarverweisen. Deshalb ändern sich auch Datensätze, deren aufgelöster Text gleich bleibt.
- **Neu oder entfernt:** keine Datensätze.
- **Unverändert:** Stufen 1, 2 und 5. Keine `in_pruefung`-Zeile ist betroffen.
- **Methode:** Vergleich mit `main@5de4b43`, je Datensatz über alle Datensätze. Kein Datensatz steht auf Version 46, ohne dass sich sein Prüfwert geändert hat.

## Neustart aktiver Durchgänge

Aktive Durchgänge der sieben geänderten Lektionen müssen neu starten:
- Funktionen L1 und L2;
- Modulation L2 und L3;
- Angewandte Harmonik L1 und L3;
- Vierstimmiger Satz L1.

Geänderte Karten anderer Lektionen erscheinen ohne Neustart.

## Wie wurde es geprüft?

- **Prüfbefehle** (Exitcode 0):
  - `pnpm check:content`, `check:i18n`, `check:curriculum`, `check:content:fingerprint`, `check:reviews`, `check:knowledge:v2`, `check:tutor:catalogue`, `check:tutor:catalogue-v2` (v2 neu erzeugt), `check:deno`;
  - `content:publish` und `curriculum:render`.
- **Statische Prüfungen:** `pnpm typecheck` und `pnpm lint` (8 GB), jeweils mit geprüftem Exitcode 0; Prettier.
- **Tests:**
  - Vitest: content 1.839, exercises 829, i18n 655.
  - `pnpm test:tools` mit `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/opt/pw-browsers/chromium`: 414/414 und 43/43.
  - App-Tests (`apps/mobile`, `jest --runInBand`, 4 GB): 870 Tests in 109 Dateien. Im ersten Lauf scheiterte einer: `staff-presentation.test.tsx` erwartete eine feste Liste von `parts`-Beispielen nur aus Stufe 5. Die Liste kennt jetzt die vier neuen; dieselbe Datei rendert jedes `parts`-Beispiel einzeln, und alle vier neuen bestehen. Danach 32/32 in dieser Datei.
- **Neue Tests:**
  - `packages/content/src/m5-n-bg3.test.ts`: Graphkanten, Versionen, gleiche Beispiele auf Karte und Artikel, Katalog 46 ohne Stufe-1–2-Datensatz auf 46.
  - `packages/i18n/src/m5-n-bg3-texts.test.ts`: Glossarbegriffe, kein freier Funktionsbegriff in den Texten der Stufen 3–4 (DE, en-US, en-GB), Auflösung je Sprache.
  - `tools/m5-n-bg3-examples.test.mjs`: liest die Beispiele mit dem Notationsparser. Prüft zwei Systeme und Schlüssel, Backbeat-Zählzeiten 2/4 bzw. 1/3, Paukentöne, gleichen notierten Ton für Flöte und Trompete, Akkordsymbole und die Funktionszeichen des Pivots.
- **Gegenprobe auf `main@5de4b43`:** Die neuen Graph-, Versions-, Beispiel- und Glossartests scheitern dort (content 5/5, tools 9/9, i18n 4/10). Die sechs Auflösungstests bestehen auch dort, wie erwartet: Sie sichern, dass der aufgelöste Text gleich bleibt.
- **Angepasste bestehende Tests:**
  - `m5-n-s3`, `m5-n-s4`, `m5-n-d3`, `m5-n-d4` prüfen ihre festen Versionen nur noch für Datensätze unter 46.
  - `m5-k6.test.ts`: Ein Test bekam 30 s Zeitlimit. Er braucht allein etwa 3,6 s und brach unter paralleler Last nach 5 s ab.
  - `tools/content-review/pack.test.mjs`: Die Prüfmappe enthält jetzt 18 statt 10 zweisystemige `parts`-Bilder.
- **Fachlich nachgerechnet** (Selbstprüfung durch Claude, keine unabhängige Fachprüfung):
  - Pivot mit eigenen Tonleitertabellen: a-Moll ist Stufe 6 in C-Dur und Stufe 2 in G-Dur, D-Dur ist Stufe 5 in G-Dur.
  - Backbeat, Paukentöne und gleicher notierter Ton aus den geparsten Noten.
  - Die Beispiele sind als SVG gerendert und angesehen: zwei verbundene Systeme, Symbole über dem System.
- **Wissenssuche:** Der deutsche Suchindex hat in allen 384 Abschnitten denselben Titel und Text wie vorher; nur die Abschnittskennungen ändern sich. Am PG-Nachbau finden alle 66 deutschen Suchfragen der Stufen 3–4 ihren Artikel vorher und nachher, ohne Rangänderung. Englisch ist nicht am PG-Nachbau gemessen; die aufgelösten englischen Texte sind gleich (siehe oben).

## Offen

- **N-B4 (Katalog 47):** Stufe 4 mit A3, B3, B5, B10, B11 und B12.
- **N-L:** Literaturprüfung, darunter die englische Wiedergabe von Tp/Sp, A13 und die Aussagen aus B5/B10.
