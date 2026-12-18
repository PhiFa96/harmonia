# M5 Stufen 3–4 · Bestandsaufnahme und Plan für die Vorbereitung

Stand 15.12.2026, Katalog 40. Dieses Dokument ist ein Plan, keine Umsetzung. Es ist die Grundlage für Phillips Entscheidung über Umfang und Reihenfolge.

## 1. Einordnung

Release A (`kern-v1`) umfasst nur die Stufen 1–2. Die Stufen 3–4 gehören zu einem späteren Release. Deshalb blockiert keine der folgenden Lücken Release A.

## 2. Bestand

Die Zuordnung folgt `buildPack()` (`tools/content-review/pack.mjs`): Stufe → Einheiten → Lektionen, dazu die Abhängigkeitshülle. Die Zahlen hat ein eigenes Skript nachgezählt. Sie sind noch nicht mit einem echten Lauf von `buildPack` gegengeprüft. Bei Karten, die in mehreren Lektionen stehen, kann die Zuordnung abweichen.

| Art | Stufe 3 | Stufe 4 |
| --- | ---: | ---: |
| Stufen (`levels`) | 8 | 12 |
| Einheiten | 12 | 15 |
| Lektionen | 36 | 46 |
| Übungssätze | 36 | 46 |
| Fähigkeiten | 36 | 46 |
| Karten | 48 | 59 |
| Wissensartikel | 12 | 13 |
| **Summe** | **188** | **237** |

- Alle 425 Datensätze stehen auf `entwurf`. Keiner hat einen Eintrag im Freigabeprotokoll.
- Von den Bereichen (`areas`) stehen 10 auf `entwurf`, darunter harmony, forms, instruments und jazzpop.
- Die Stufen 3–4 hängen über Voraussetzungen an den Stufen 1–2: 20 Kanten aus Stufe 3, 25 aus Stufe 4. Die Abhängigkeitshülle einer Stufe-3-Freigabe enthält also die Stufen 1–2.

Aufgabentypen, die es in den Stufen 1–2 nicht gibt, mit der Zahl der Aufgabeneinträge in Stufe 3 / Stufe 4:
- `FUNCTION_ANALYSIS` 4 / 2
- `CADENCE_IDENTIFY` 3 / 2
- `MELODY_DICTATION` 2 / 1
- `RHYTHM_DICTATION` 2 / 1
- `PLAY_BACK` 1 / 1
- `SIGHT_SING` 1 / 1
- `CHOIR_PART` 0 / 8
- `VOICE_LEADING` 0 / 9

`PLAY_BACK` und `SIGHT_SING` sind Mikrofonaufgaben. In den Stufen 1–2 sind sie nach ADR 0088 durch Erkennungsaufgaben ersetzt; ob das für die Stufen 3–4 auch gelten soll, ist nicht entschieden.

Notation, die in den Stufen 1–2 nicht vorkommt:
- Alt- und Tenorschlüssel (`notation.l4.multivoice`);
- mehrere Systeme und Stimmen (`satz.l4.writing`);
- Septakkorde (`chords.l3.sevenths`);
- Generalbass (`satz.l4.figured-bass`).

## 3. Offene Nacharbeit aus der Phase-3-Fachprüfung

Die Fachprüfung vom 20.10.2026 ([Übersicht](../../../plan/fachpruefung-phase-3.md)) hat Befunde hinterlassen, die bewusst zurückgestellt sind:
- **Stufe 3** ([Liste](../../../plan/stufe-3-vollstaendig.md)), etwa 9 Posten:
  - G-04: Terminologie der Septakkord-Umkehrungen;
  - G-05: gleiche Lektionsstruktur, Zuordnung der Karten zu Fähigkeiten nach Index;
  - G-06/G-13: Die Aufgaben decken die Ziele zu Modus, Formverlauf und Quellen nicht ab;
  - G-10: Singumfang;
  - G-11: Prompt „Stufe“;
  - G-07b/d: generische Beispiele;
  - E-01: UK-Kadenzbegriffe;
  - E-04/E-05: Literaturabgleich;
  - fehlende Glossareinträge.
- **Stufe 4** ([Liste](../../../plan/stufe-4-vollstaendig.md)), etwa 11 Posten:
  - A3: Beispiele tragen die Aussagen nur begrenzt;
  - A8: Fähigkeitsanspruch gegenüber den tatsächlichen Aufgaben, Hörstufe 4 mit denselben Parametern wie Stufe 3;
  - A12: wie G-05;
  - A13: Stimm- und Instrumentenumfänge mit Quelle;
  - A7-Rest: Voraussetzungen;
  - B3, B5, B10, B11, B12;
  - Abgleich mit der Primärliteratur.

Mehrere Posten betreffen die Struktur und nicht einzelne Sätze, etwa G-05/A12 und G-06/G-13/A8. Ein M5-Erstdurchgang vor dieser Nacharbeit würde sie nur erneut als `nachbessern` eintragen. Jede spätere Korrektur würde die Prüfwerte wieder ändern.

## 4. Werkzeuglücken

| Stelle | Begrenzung |
| --- | --- |
| `tools/content-review/pack-io.mjs` | `--level` nur 1 oder 2. Das betrifft `content:review-pack`, `content:sound-pack` und die K2-Werkzeuge. |
| `tools/content-review/second-round-cli.mjs` | Bögen und Auswertung fest für die Stufen 1 und 2. `second-round.mjs` selbst ist allgemein. |
| `tools/content-review/release-candidate.mjs` | Lehnt Stufen über 2 ab. Das ist an den Umfang `kern-v1` gebunden und braucht für ein späteres Release einen eigenen Umfang. |
| `stage-two-audit.mjs`, `stage-two-oracle.mjs`, `subset-sheet.mjs`, `k2-*.mjs` | Fest auf Stufe 2 und deren Material. |
| `pack.mjs` | Zeichnet Partituren allgemein, liest an einer Stelle aber nur die erste Stimme (`voices[0]`). Für die Typen `FUNCTION_ANALYSIS` und `RHYTHM_DICTATION` gibt es keine eigene Darstellung. |
| `sound-plan.ts` | Allgemein. Keine Sonderlogik für mehrere Stimmen, Generalbass oder Chorstimmen. |
| Nachrechnung | Für die neuen Typen fehlen unabhängige Orakel: Funktionsanalyse, Kadenzen, Stimmführung, Chorstimmen, Diktate. |

Ob die Prüfmappe Alt-/Tenorschlüssel und mehrere Systeme richtig zeigt, zeigt erst ein Probelauf.

**Stand 18.12.2026 (W3/W4):** geschlossen, siehe [vorbereitung.md](vorbereitung.md). Die Stelle `voices[0]` in `pack.mjs` betrifft nur Tastenaufgaben der Stufen 1–2. `FUNCTION_ANALYSIS` zeigt den Akkord im Notenbild, `RHYTHM_DICTATION` das Notenbild nach Wertung; eigene Darstellungen waren nicht nötig. Chorstimmen entfallen mit ADR 0089. Offen bleibt nur ein Release-Umfang für die Stufen 3–4 (Produktentscheidung).

## 5. Vorgeschlagene Reihenfolge

1. **Nacharbeit N3/N4** (Inhalt): die zurückgestellten Posten aus Abschnitt 3 beheben, strukturelle zuerst. Zu entscheiden ist auch, ob die Mikrofonaufgaben wie in den Stufen 1–2 ersetzt werden.
2. **Werkzeuge W3/W4** (Stand 18.12.2026: umgesetzt):
   - `--level 3|4` in den Mappen;
   - mehrstimmige Darstellung und Darstellung der neuen Typen;
   - Zweitdurchgang allgemein über Stufen;
   - eigener Release-Umfang für die Stufen 3–4;
   - Orakel für die neuen Typen.
3. **Technische Vorprüfung V3/V4** (Stand 18.12.2026: abgeschlossen, 0 technische Befunde, [vorbereitung.md](vorbereitung.md)) wie [M5-S2-V](../stufe-2/vorbereitung.md): Mappen in DE/en-US/en-GB, 64 Seeds, unabhängige Nachrechnung, Klangmessung, leere Prüfbögen, Prüfpakete.
4. **Erstdurchgang** je Prüfpaket, dann **Zweitdurchgang** durch eine Person, wie bei den Stufen 1–2.

## 6. Aufwand (Schätzung, nicht belegt)

Gemessen an den Stufen 1–2. Dort liefen für etwa 600 Zeilen Vorprüfung, Erstdurchgänge und sechs Korrekturrunden (K1–K6) vom 03. bis 15.12.2026, also knapp zwei Wochen, mit Codex und Claude parallel.

| Schritt | Umfang | Schätzung |
| --- | --- | --- |
| N3/N4 | ca. 20 Posten, davon mehrere strukturell | 1–2 Wochen |
| W3/W4 | Werkzeuge und Orakel für 8 neue Typen | 1 Woche |
| V3/V4 | 425 Zeilen, mehr Notation und Klang als in den Stufen 1–2 | 3–5 Tage |
| Erstdurchgang | 425 Zeilen | 1–2 Wochen, dazu voraussichtlich Korrekturrunden |
| Zweitdurchgang | durch eine Person | offen |

Die Schätzung beruht nur auf dem Verlauf der Stufen 1–2. Sie ist nicht gemessen.

## 7. Entscheidungen Phillip (15.12.2026)

1. Die Stufen 3–4 werden jetzt vorbereitet, parallel zum Zweitdurchgang der Stufen 1–2.
2. Die Nacharbeit N3/N4 kommt vor der M5-Vorbereitung.
3. Mikrofonaufgaben werden wie in den Stufen 1–2 ersetzt. Die Einheit `aural.l4.choir` kommt aus Stufe 4 heraus.
4. Claude setzt um.

Dazu kommen zwei Entscheidungen zur Umsetzung:
- **Struktur wie Stufe 2:** Jede Lektion übt eine Fähigkeit mit eigenen Karten.
- **Aufgabendeckung gemischt:** Wo es geht, kommen Anwendungsaufgaben mit vorhandenen Typen dazu. Wo das nicht geht, werden die Ziele abgeschwächt.

Die Umsetzung beschreibt der [Arbeitsplan](n3-n4-arbeitsplan.md).
