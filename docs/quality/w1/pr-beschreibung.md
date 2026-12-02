## Arbeitsschritt

W1 · Wissenssuche nach Bedeutung für P3-29.01. Basis `8d46a5bd72d2f4e3a60a450861f64e711f319c41`, Branch `codex/w1-knowledge-semantic-study`. #181 war bei Beginn offen.

## Was ändert sich?

- Neuer Abstimmungssatz mit 120 Positiv- und 60 Negativfragen, gleich verteilt auf DE/en-US/en-GB. 81 Positive sind für Stufe 1–2, 36 Negative liegen nah am Musikwortschatz.
- Lokales Messwerkzeug für bestehende Wortsuche, kuratierte Themenaliase, hybride Rangfusion und simulierte Verzeichnisauswahl. Suchindex und Prototyp-SQL laufen im eigenen Testcluster und werden zurückgerollt. Ein JSON-Prüfsatz verwendet die zuvor eingefrorene Regel und kann einmalig ausgewertet werden.
- Entscheidungsvorlage und ADR-Entwurf 0086. P3-29.01 bleibt offen. V2 braucht lokal verfügbare Modellgewichte und eine Ressourcenmessung. V5 bleibt eine Anbieterentscheidung in M3.

## Wie wurde es geprüft?

Der vollständige lokale Abstimmungslauf der verfügbaren Varianten dauerte 60,89 s. Wortsuche 49/120 und 0/60, V1 52/120 und 0/60, V3 bei 0,66 8/120 und 60/60. Keiner der 102 Schwellenpunkte qualifizierte sich. Die Slim-PostgreSQL-Probe bestätigte `pgvector` 0.8.2 und den Rollback. Beide direkten Modell-Downloads meldeten HTTP 403. [Messwerte, Fehlfälle und Kostenannahmen](https://github.com/PhiFa96/harmonia/blob/codex/w1-knowledge-semantic-study/docs/plan/wissenssuche-semantik.md)

`pnpm lint` mit 8.192 MiB, `pnpm typecheck`, `pnpm format:check`, `pnpm check:content`, `pnpm check:i18n` und 385/385 Werkzeugtests bestanden. Der öffentliche Index enthält 0 Artikel.

## Abnahme

- [x] Abstimmungssatz, Basislinie und verfügbare Varianten gemessen und belegt.
- [x] Der Prüfsatzmodus verwirft doppelte Fragen sowie fehlende oder veränderte Regeln vor dem Suchlauf.
- [x] Plan und CLAUDE.md aktualisiert. ADR 0086 liegt als Vorschlag vor.
- [ ] Offline-Vektorsuche und CPU/Speicher pro Anfrage unter Deno bzw. Edge messen.
- [ ] Eigenen Prüfsatz durch Claude einmalig auswerten. Mindestwerte insgesamt 95 % / 90 %, je Sprache 90 % / 85 %.
- [ ] Fachreview, GitHub-CI und Review am PR-Head durch Claude.
