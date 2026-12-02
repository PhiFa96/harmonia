## Arbeitsschritt

T4b · Liga und Theory Rush im Browser mit lokaler Anmeldung. Basis `8d46a5bd72d2f4e3a60a450861f64e711f319c41` (`main`, #180), Branch `codex/t4b-league-rush-auth`.

## Was ändert sich?

- Alle sechs Fälle laufen im vorhandenen Pflichtjob „Supabase und Profil-Zugriffsschutz“ mit Chromium und dem lokalen Auth-Export. Der Job verwendet die bereits gestarteten Vorschau-Functions.
- Ein gemeinsamer Fixture-Helfer bezieht API und PostgreSQL aus dem CLI-Status, beschränkt beide auf Loopback und räumt pro Fall die eigenen Wegwerfkonten, Auth-Audit-Einträge und leeren neu entstandenen Kohorten auf. Auth-Fremdschlüssel entfernen abhängige Läufe und Antworten. Der Gesamtlauf kontrolliert die verbleibenden Fixture-Konten.
- Die Liga-Fälle warten beim Wiederverbinden auf eine erfolgreiche RPC-Antwort. Die Rush-Fälle vergleichen Lauf und Aufgabenindex nach dem Wiederverbinden mit dem zuletzt bestätigten Stand. Bei Fehlern lädt der Job ausschließlich die Aktions-Traces ohne DOM- und Netzwerkaufzeichnungen hoch.

## Wie wurde es geprüft?

Die sechs Basisfälle bestanden nach Aktivierung von Stack, Vorschau-Functions und Auth-Export. Die UI-Texte und Selektoren waren weiterhin gültig. Drei Wiederholungen waren jeweils 6/6 grün (70,8 s, 68,2 s und 68,3 s). In PostgreSQL blieben jeweils null Fixture-Konten, Kohorten, Mitgliedschaften, Rush-Läufe, Antworten und zugehörige Audit-Einträge. Die erwartete CI-Mehrzeit liegt bei rund 2 min 40 s. [Fallmatrix und DB-Prüfungen](https://github.com/PhiFa96/harmonia/blob/codex/t4b-league-rush-auth/docs/quality/m2-befunde/triage.md#t4b--ligarush-mit-anmeldung-02122026).

Die bestehende DB-Suite einschließlich 629/629 pgTAP-Tests war lokal grün. Dazu kamen 75 Liga-API-, 54 Liga-Benachrichtigungs- und 110 Rush-Prüfungen. Die Tutor-Welle hielt das Budget mit 30 HTTP 200 und 30 HTTP 429 ein. `pnpm lint` mit 8.192 MiB, `pnpm typecheck`, `pnpm format:check`, `pnpm check:content` und `actionlint` bestanden.

## Abnahme

- [x] Liga und Rush lokal in de-DE, en-US und en-GB mit echten Sitzungen, Offline-Wiederaufnahme und axe geprüft.
- [x] Verbleibende Fixture-Konten nach jedem vollständigen Lauf gezählt.
- [x] Plan und CLAUDE.md aktualisiert. T7d ist über #180 integriert.
- [ ] GitHub-CI und Review am PR-Head durch Claude. Der DB-Job war in PR #180 grün. Der anschließende Lauf auf `main@8d46a5b` brach beim Supabase-Start ab. [PR-Lauf 342](https://github.com/PhiFa96/harmonia/actions/runs/46920368199) · [Main-Lauf 343](https://github.com/PhiFa96/harmonia/actions/runs/46925818871/job/143620199286)
- [ ] Reale Konto- und Mehrgeräteabnahme in M6/M8.

## Produktbefunde

Die sechs Fälle ergaben keinen reproduzierbaren Produktfehler. Katalog 33 und null öffentlich freigegebene Lektionen.
