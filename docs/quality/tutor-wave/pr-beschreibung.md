## Arbeitsschritt

T-Flake, M2, Ziel A. Ursache der instabilen 60er-Welle an `tutor?view=attempt` untersuchen und M1-R5 messen.

## Was ändert sich?

- Die lokale Testmessung korreliert Antworten mit Kong über eine zufällige Testkennung. Die geschützte Runtime-Diagnose erfasst CPU-Soft- und Hardlimits, Worker-Retirements und Abbrüche als feste Klassen.
- Drei fehlerhafte Wellen sind lokal zugeordnet. 44 HTTP 500 stammen vom Dispatch an bereits ausgemusterte Worker, drei leere HTTP 503 von abgebrochenen Runtime-Verbindungen. Der Auslöser des internen Verbindungsabbruchs steht noch aus.
- Die Budgetmessung und drei Produktoptionen sind im Befundregister verlinkt. Eine Änderung am Produktionspfad und die 30/30-Nachabnahme stehen aus. [Messungen und Übergabe](../m2-befunde/triage.md#tutor-paralleltest--ursache-02122026).

## Wie wurde es geprüft?

- [x] `NODE_OPTIONS=--max-old-space-size=8192 pnpm lint`
- [x] `pnpm typecheck`
- [ ] `pnpm test` als vollständige Suite
- [ ] Auf Geräten/Plattformen getestet (hier keine App-Änderung).
- [x] `pnpm install --frozen-lockfile`, `pnpm format:check`, `pnpm test:tools` (346 + 39 Tests) und `pnpm check:tutor` (1.408 Prüfungen).
- [x] 38 reguläre Vorschauwellen lokal gemessen. 35 erfüllten 30/30, drei reproduzierten den Fehler.
- Lokale DB- und Function-Prüfungen siehe [Prüftabelle](../m2-befunde/triage.md#prüfungen-auf-dem-branch).

## Definition of Done

- [ ] Erforderliche GitHub-CI und Reviews am aktuellen PR-Stand erfolgreich. Claude startet den Supabase-Job mehrfach mit Standard-Images.
- [ ] Abnahmekriterien des Arbeitsschritts erfüllt. Nach dem Ursachenfix folgen 400 Vorschau- und 100 veröffentlichte Wellen mit je exakt 30 HTTP 200 und 30 HTTP 429.
- [ ] Alle Texte in Deutsch **und** Englisch (hier keine UI- oder Inhaltsänderung).
- [x] Neue Logik hat Tests. Der Node-Test prüft die erlaubten Klassen und die Schwärzung der Rohdaten.
- [ ] Barrierefreiheit beachtet (hier keine UI-Änderung).
- [x] Befundregister, Triage und `CLAUDE.md` aktualisiert.

## Fachliche Prüfung

Keine fachliche Inhaltsprüfung erforderlich. Phillip entscheidet separat über die Budgetregel aus M1-R5.
