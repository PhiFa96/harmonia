## Arbeitsschritt

T7b, M2, Ziel A (M1-R6). Ersetzt #154. Basis `origin/main@94b4531` nach T7a (#175).

## Was ändert sich?

- Supabase CLI 3.5.0 ist in Manifest und Lockfile exakt gepinnt.
- Der lokale E-Mail-Provider verwendet `auth.email.enabled`. Der Mailtest liest `MAILPIT_URL` aus dem CLI-Status. Reset, Lint und pgTAP nutzen die lokale Zielvorgabe der CLI.
- Der private Startlog liefert feste Diagnosen. Der Job kann die letzte gestartete Migration von einer belegbar fehlgeschlagenen Projektmigration unterscheiden und gibt nur SQLSTATE-Klassen aus. Der Altjob nennt nur die letzte Datei `20261128093000_friend_quest_reads.sql`.
- Postgres-Hauptversion 17 und Edge-Policy `per_worker` bleiben. Die vorhandenen Migrationen, Function-Verträge und Test-Assertions bleiben erhalten.

## Wie wurde es geprüft?

- [x] `pnpm lint`
- [x] `pnpm typecheck`
- [x] `pnpm test:tools` (345 und 39 Tests), Frozen-Lockfile-Installation, Format- und Konfigurationsprüfung.
- [x] Lokaler Slim-Stack mit ausschließlich temporärer Loopback-Probeanpassung. 51/51 Migrationen, 629 pgTAP-Tests, 156 Schul-pgTAP- und 90 separate Schul-Tests sowie alle lokalen DB-API-Checks des Jobs.
- [x] Zehn Vorschau-Aufrufe mit insgesamt 200 Tutor-Wellen. Statusverteilung und fünf Exitcodes ungleich 0 sind in der Prüftabelle festgehalten.
- [ ] Geräte/Plattformen (kein App-Code betroffen)

[Prüftabelle und offener DB-Nachweis](https://github.com/PhiFa96/harmonia/blob/codex/t7b-supabase-cli-3/docs/quality/m2-befunde/triage.md#t7b--supabase-cli-3-02122026).

## Definition of Done

- [ ] Erforderliche GitHub-CI und Reviews am aktuellen PR-Stand erfolgreich. Der DB-Job muss `db:start` und alle Folgeschritte nachweisen. Falls der Start scheitert, die geschützten Annotationen für Fehlerphase, Migration und SQLSTATE-Klasse auswerten.
- [ ] Abnahmekriterien des Arbeitsschritts erfüllt. Die abweichende Cloud-Startumgebung und der Standard-Image-Nachweis sind in der Prüftabelle dokumentiert.
- [x] Deutsch und Englisch (keine UI- oder Inhaltsänderung).
- [x] Regressionstests für strukturierte und textuelle Startfehler sowie private Daten.
- [x] Barrierefreiheit (keine UI-Änderung).
- [x] Triage, Plan, Befundregister, ADR 0062 und `CLAUDE.md` aktualisiert.

## Fachliche Prüfung

Keine Änderung an musikalischen Aussagen, Bewertungen oder dem Katalog. Inhaltsversion 33, alles `entwurf`, öffentlich null Lektionen.
