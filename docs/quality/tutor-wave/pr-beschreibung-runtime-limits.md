## Arbeitsschritt

T-Flake-2, M2, Ziel A. An die Runtime-Diagnose aus #177 anschließen und den POST-Fall für Supabase aufbereiten.

## Was ändert sich?

- Dokumentiert die konfigurierbaren CLI-Optionen und die belegten Grenzen der gehosteten Functions. CPU-Limits und `per_worker` bleiben auf dem Stand von CLI 3.5.0. Für den Hosted-Softwert fehlt ein Zahlenbeleg.
- Ein eigenständiges lokales Projekt reproduzierte acht generische HTTP 500 mit `WorkerAlreadyRetired`. Der englische Issue-Entwurf mit Reproduktion und Vorschlag liegt für Phillip bereit. [Upstream-Bericht](upstream-bericht.md)
- Der interne Auslöser der Tutor-503 bleibt offen. [Quellen und Messung](../m2-befunde/triage.md#t-flake-2--runtime-grenzen-02122026)

## Wie wurde es geprüft?

- [x] `NODE_OPTIONS=--max-old-space-size=8192 pnpm lint`
- [x] `pnpm typecheck`
- [ ] `pnpm test` als vollständige Suite
- [ ] Auf Geräten/Plattformen getestet (hier keine App-Änderung).
- [x] `pnpm install --frozen-lockfile`, `pnpm format:check`, `pnpm test:tools` (346 + 39 Tests) und `pnpm check:tutor` (1.408 Prüfungen).
- [x] Generischer POST-Lasttest mit unverändertem CLI-Bootstrap. 768 Anfragen, davon 760 HTTP 200 und acht generische HTTP 500. Acht `WorkerAlreadyRetired`-Meldungen.
- [ ] `pnpm db:test:tutor` in der Vorschau. Die strikte Welle scheiterte mit 18 HTTP 200, 18 HTTP 429, 12 HTTP 500 und 12 HTTP 503. Im veröffentlichten Modus bestanden 295/295 Tutor-Prüfungen. Weitere lokale Datenbank- und Function-Prüfungen siehe [Prüftabelle](../m2-befunde/triage.md#prüfungen-für-t-flake-2).

## Definition of Done

- [ ] Erforderliche GitHub-CI und Reviews am aktuellen PR-Stand erfolgreich. Claude Code übernimmt den PR.
- [x] Konfigurierbarkeit belegt. Die bedingte Nachabnahme von 400 Vorschau- und 100 veröffentlichten Wellen greift bei einer belegten Angleichung.
- [ ] Alle Texte in Deutsch **und** Englisch (hier keine UI- oder Inhaltsänderung).
- [x] Eigenständige Reproduktion für den Upstream-Bericht lokal ausgeführt.
- [ ] Barrierefreiheit beachtet (hier keine UI-Änderung).
- [x] Befundregister, Fertigstellungsplan, Triage und `CLAUDE.md` aktualisiert.

## Fachliche Prüfung

Keine fachliche Inhaltsprüfung erforderlich. Phillip übernimmt die Einreichung und entscheidet separat über M1-R5.
