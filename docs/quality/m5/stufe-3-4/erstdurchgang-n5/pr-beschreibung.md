<!-- claude-projects-attribution: {"github_login":"PhiFa96"} -->
_Requested by **Phillip** · [project thread](https://claude.ai/code/project/chan_01SDkTuHwqeC2y2oM8KhHNtx?thread=cmsg_01SDkTuHwqeC2y2oM8KhHNtxEN9J5PQcytkLBJhZucA2vE)_

## Arbeitsschritt

M5, Erstdurchgang der Stufen 3–4 nach der Nacharbeit N5 (Plan `docs/quality/m5/stufe-3-4/plan.md`, Abschnitt 5). Kein Issue.

## Was ändert sich?

Neuer Erstdurchgang der Stufen 3–4 nach der Nacharbeit N5 (#231). Alle 150 Zeilen ohne gültigen Erstnachweis sind unter `claude-code` eingetragen, **offen gekennzeichnet als Selbstprüfung**: 150/150 bestanden, damit stehen alle 614 Zeilen der Prüfmappen Stufe 3–4 auf `in_pruefung`. Freigegeben ist nichts; der Zweitdurchgang braucht eine Person mit anderer Kennung (ADR 0087). `aural.l4.choir` bleibt ohne Durchgang (ADR 0089).

- **Vor dem Eintrag behoben (Katalog 50):**
  - E5-1: en-Erklärung der Verdopplungsaufgabe „The chord is the {{chord}}“ statt „a F major triad“/„a A minor triad“.
  - E5-2: en „ii–V–I“, „ii, V and I“, „Between ii and V“ wie im Bestand; Kartentitel der Stufe 3 „The ii–V–I progression“. Deutsch bleibt bei „II–V–I“.
  - Zwölf Prüfwerte geändert (alle schon `entwurf`). 13 Lektionen der Stufe 3 stehen ohne inhaltliche Änderung auf Version 50, wie in K4: Ihr alter Eintrag `nachbessern` (nur wegen der Einführungskarte) hätte ihren Stand sonst dauerhaft blockiert.
- **Nachrechnung über 64 Seeds:** Stufe 3 4.736 und Stufe 4 6.016 Antworten aus der Quelle, 1.152 Satzaufgaben gegen eigene Regeln, 0 Abweichungen, 0 technische Befunde.
- **Klang:** Alle neuen Meldungen sind nachgemessen. Zusätzliche Einsätze zeigen keinen Anschlag oder sind Doppelauslösungen; bei fehlenden Einsätzen ist der Ton an der Sollzeit vorhanden.
- Die sechs geänderten Satzzeilen der Stufe 5 bleiben `entwurf`.

Berichte: [Übersicht](docs/quality/m5/stufe-3-4/erstdurchgang-n5/README.md) · [Stufe 3](docs/quality/m5/stufe-3-4/erstdurchgang-n5/stufe-3.md) · [Stufe 4](docs/quality/m5/stufe-3-4/erstdurchgang-n5/stufe-4.md)

Laufende Durchgänge: Aktive Durchgänge der 17 Lektionen auf Version 50 neu starten.

## Wie wurde es geprüft?

- [x] `pnpm lint`
- [x] `pnpm typecheck`
- [x] `pnpm test` (betroffene Pakete, siehe unten)
- [ ] Auf Geräten/Plattformen getestet: nicht nötig, nur Texte und Prüfprotokoll

Lokal grün: `check:content`, `check:i18n`, `check:curriculum`, `check:content:fingerprint`, `check:reviews`, `check:tutor:catalogue`, `check:tutor:catalogue-v2`, `check:knowledge:v2`, `typecheck`, `lint`, `format:check`, Vitest `@harmonia/content` 1.859, `@harmonia/i18n` 672, `@harmonia/exercises` 869, `test:tools` 450 und 43.

Testanpassungen: `part-writing.test.ts` erlaubt die Satzlektionen der Stufe 4 auf `in_pruefung` (Stufe 5 bleibt `entwurf`, nichts freigegeben); `m5-n5.test.ts` prüft Katalog und Sätze mindestens auf 49. Neu: `packages/i18n/src/m5-erst5.test.ts`.

## Definition of Done

- [ ] Erforderliche GitHub-CI und Reviews am aktuellen PR-Stand erfolgreich; lokale Tests getrennt dokumentiert
- [x] Abnahmekriterien des Arbeitsschritts erfüllt (alle Zeilen der Stufen 3–4 mit Erstnachweis)
- [x] Alle Texte in Deutsch **und** Englisch
- [x] Neue Logik hat Tests
- [x] Barrierefreiheit beachtet (Bildunterschriften aus N5 geprüft)
- [x] CLAUDE.md aktualisiert

## Fachliche Prüfung

Selbstprüfung unter `claude-code` (ADR 0005/0087): Nachrechnung mit dem V3-Orakel und `tonal` über 64 Seeds, eigene Satzregeln, Klangmessung; jede neue Bildunterschrift gegen ihre Partitur. Kein neuer Literaturabgleich; B08, B10, C02, C04 bleiben für den Zweitdurchgang offen.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RtdRhRD5uobkTRDj4ZkZWi
