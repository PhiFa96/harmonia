<!-- claude-projects-attribution: {"github_login":"PhiFa96"} -->
_Requested by **Phillip** · [project thread](https://claude.ai/code/project/chan_01SDkTuHwqeC2y2oM8KhHNtx?thread=cmsg_01SDkTuHwqeC2y2oM8KhHNtxEN9J5PQcytkLBJhZucA2vE)_

## Arbeitsschritt

M5 W3/W4 und V3/V4: Prüfwerkzeuge und technische Vorprüfung der Stufen 3–4. Kein Issue; auf Phillips „Ja“ vom 18.12.2026 die nächsten Schritte aus `docs/quality/m5/stufe-3-4/plan.md` Abschnitt 5. Bericht: [vorbereitung.md](docs/quality/m5/stufe-3-4/vorbereitung.md).

## Was ändert sich?

- `content:review-pack` und `content:sound-pack` nehmen `--level 3|4` an.
- Einheiten mit Mikrofonaufgaben fehlen in der Mappe (ADR 0089 Nr. 3); heute nur `aural.l4.choir`.
- Satzaufgaben (`VOICE_LEADING`) zeigen und spielen nach der Wertung die Engine-Aussetzung, beschriftet als eine mögliche Lösung.
- `stage-audit.mjs --level 2|3|4` ersetzt die fest auf Stufe 2 gebundene Vorprüfung; `stage-two-audit.mjs` ruft es weiter für Stufe 2 auf (Probelauf Stufe 2: 0 Befunde).
- Neues `stage-three-four-oracle.mjs`: unabhängige Nachrechnung für Septakkorde, Funktionen, Kadenzen, Diktate, 20 Kontextquellen und Schlüssel aus dem gezeichneten Bild, Regelprüfung der Satzaufgaben. Hilfsfunktionen der Stufe-2-Nachrechnung sind dafür exportiert, ihr Verhalten ist gleich.
- `content:second-round --prepare [--scope]` und `inspectCandidate` nehmen den Release-Umfang als Parameter. Ohne Angabe bleibt `kern-v1`: 598 Zeilen, 259/339 wie bisher.
- `review-packages.mjs` schreibt die Prüfpaketlisten.

Katalog, Status, Texte, Prüfwerte und `release-log.json` sind unverändert.

## Ergebnis mit 64 Seeds

| | Stufe 3 | Stufe 4 |
| --- | ---: | ---: |
| Prüfbogen / davon `entwurf` | 272 / 198 | 342 / 264 |
| Antworten nachgerechnet | 4.352 | 4.864 |
| Satzaufgaben regelgeprüft | – | 1.152 |
| Abweichungen / technische Befunde | 0 / 0 | 0 / 0 |

Zusammen 425 Datensätze im Entwurf. Klangbefunde in `klangbefunde-stufe-3.tsv` und `-4.tsv`. Die Häufungen bei Rhythmusdiktaten, Generalbass und Zweistimmigkeit muss der Erstdurchgang nachmessen.

## Offen

- **Release-Umfang für die Stufen 3–4:** Produktentscheidung (Phillip), nicht Teil dieses PRs.
- **Erstdurchgang** je Prüfpaket folgt in eigenen PRs, als Selbstprüfung gekennzeichnet. Der Zweitdurchgang braucht eine Person.

## Wie wurde es geprüft?

- `node --test tools/content-review/stage-three-four.test.mjs`: 6/6, darunter Grenzfälle der Enharmonik, vier Schlüssel und eingeschleuste Satzfehler.
- `pnpm test:tools` (493 Tests), `pnpm lint`, `pnpm typecheck`, `pnpm check:content`: grün.
- Vollläufe `stage-audit.mjs --level 3` und `--level 4` mit 64 Seeds: 0 Befunde.
- App nicht betroffen; keine Gerätetests nötig.

## Definition of Done

- [ ] Erforderliche GitHub-CI am aktuellen Stand
- [x] Neue Logik hat Tests
- [x] Plan und CLAUDE.md aktualisiert
- Texte und Inhalte unverändert

## Fachliche Prüfung

Die Nachrechnung nutzt eigene Tabellen über Stammton und Halbton und `tonal` als zweites Mittel (ADR 0005), Grenzfälle der Enharmonik im Test. Ein fachlicher Durchgang der Inhalte ist das nicht; er folgt als Erstdurchgang.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RtdRhRD5uobkTRDj4ZkZWi
