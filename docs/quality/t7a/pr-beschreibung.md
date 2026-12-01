## Arbeitsschritt

T7a, M2, Ziel A (`M1-R6`). Ersetzt #171 und das ältere #166. Basis ist
`origin/main@1522093` nach dem Merge des reinen Doku-PRs #173.

## Was ändert sich?

- 24 Minor- und Patch-Updates aus #171, neu aufgelöst mit pnpm. Das Sammelupdate umfasst Expo 57 und die zugehörigen Paketupdates aus #171.
- Der Chortest verwendet die tatsächlich konstruierte `FakeContext`-Instanz. Die Zod-Verfeinerung verwendet `error` und hat denselben Fehlerpfad, -code und -text wie zuvor.
- Anthropic SDK 1.14.0 an allen Node- und Deno-Pins. Die Transportsimulation prüft API-Version `2026-10-21`, Bearer-Auth und ausbleibende Trace-Header. Der Batch-Transport und die bisherige Nano-USD-Rechnung sind lokal simuliert.
- `ts-fsrs` 6.0.1 an allen vier Stellen. 75.000/75.000 Vergleichsschritte sind identisch. Kennung `fsrs-6/ts-fsrs-6.0.0/v1` und die bestehende Speicher- und Sync-Semantik bleiben erhalten.
- T7b (Supabase-CLI 3, #154), T7c (Audio API 1.0, #155) und T7d (Expo SDK 58 samt Metro, #153) sind Folgepakete. Inhaltsversion 33, alles `entwurf`, öffentlich null Lektionen.

## Wie wurde es geprüft?

- [x] `pnpm lint`
- [x] `pnpm typecheck`
- [ ] `pnpm test` am Stück. Alle 3.995 Pakettests, 831 App-Tests und beide Werkzeugtestgruppen (342 und 39) sind über den Gesamtlauf und separate Läufe belegt. Der Gesamtlauf endete mit Zeitlimit und Speicherfehler in zwei App-Suiten, die isoliert bestanden.
- [x] Web mit Chromium. 77 Gastfälle einschließlich isoliertem Performance-Nachlauf, sechs Produktionsfälle, 0 Axe-Verstöße. Sechs Auth-Fixture-Fälle ausstehend.
- [ ] iOS / Android. Nativer Build und Geräteabnahme offen.

[Prüfbefehle, Ergebnisse und offene Nachweise](https://github.com/PhiFa96/harmonia/blob/codex/t7a-minor-patch/docs/quality/m2-befunde/triage.md#t7a--sammelupdate-minorpatch-01122026).
DB-Nachweis in der CI ausstehend. Die Expo-Onlineprüfung scheiterte am
Cloud-Proxy. Die Offlineprüfung meldete Metro Runtime `57.0.18` statt
`~57.0.19` und das gepatchte SQLite `57.0.4` statt `~57.0.6`. Der echte
Anthropic-Aufruf ist mangels Schlüsselbindung offen.

## Definition of Done

- [ ] Erforderliche GitHub-CI und Reviews am aktuellen PR-Stand erfolgreich. Lokale Tests sind in der Triage dokumentiert.
- [ ] Abnahmekriterien des Arbeitsschritts erfüllt. Offene Nachweise siehe oben.
- [x] Keine neuen UI- oder Inhaltstexte.
- [x] Regressionstests für die Zod-Issues und den SDK-Transport. FSRS-Vergleich dokumentiert.
- [ ] Barrierefreiheit auf Web und Geräten abgenommen.
- [x] Fertigstellungsplan, Befundregister, ADR 0065, ADR 0075 und `CLAUDE.md` aktualisiert.

## Fachliche Prüfung

Keine musikalische Inhalts- oder Bewertungsänderung. Der rechnerische
FSRS-Patchvergleich ist in ADR 0075 dokumentiert. Die Schutzprüfung des
Produktions-Exports steht in der Triage.
