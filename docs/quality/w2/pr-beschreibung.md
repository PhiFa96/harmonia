## Arbeitsschritt

W2 · Lokale Vektorsuche für P3-29.01. Messregeln von Codex auf `codex/w2-knowledge-vector-search` (Basis `a5085c1`, PR #182). Die Messung hat Claude am 03.12.2026 selbst ausgeführt, weil die Codex-Umgebung keine Modellgewichte laden konnte.

## Was ändert sich?

- Neues Messwerkzeug `tools/knowledge-semantic-vector.mjs` für V2 (Vektorsuche) und V3b (Wortsuche + Vektor, RRF k = 60) nach den vorab festgelegten Regeln. Das W1-Werkzeug bleibt unverändert.
- `tools/knowledge-semantic/embedding.mjs` mit versioniertem Modellmanifest für `intfloat/multilingual-e5-small` und `Supabase/gte-small`: Revision, Dateigrößen und SHA-256. Die Gewichte liegen nur im ignorierten Cache und werden vor jeder Nutzung geprüft.
- `tools/knowledge-semantic/resources.mjs` misst Kaltstart, warme Einzelanfragen und zehn parallele Anfragen im isolierten Deno-Prozess.
- Das isolierte Werkzeugpaket pinnt `@huggingface/transformers` exakt auf 4.3.2. Keine Änderung an App, Functions, Migrationen oder Inhalten.
- Dokumentation: Ergebnisse und Abweichungen in `docs/plan/wissenssuche-semantik.md`, ADR-Entwurf 0086, Triage, Fertigstellungsplan, CLAUDE.md.

## Wie wurde es geprüft?

Der Hash des versiegelten Prüfsatzes wurde vor dem ersten Vektorlauf committet. Abstimmung auf dem unveränderten W1-Satz mit 120 Positiv- und 60 Negativfragen, PostgreSQL 17.12, pgvector 0.8.7, exakte Cosinusdistanz, Rollback.

| Variante | Zielartikel | Leer | Kriterium |
| --- | ---: | ---: | --- |
| V2 E5, 0,84 | 55/120 | 59/60 | verfehlt |
| V3b E5, 0,84 | 59/120 | 59/60 | verfehlt, bester Punkt |
| V2 GTE, nur en, 0,85 | 42/80 | 40/40 | verfehlt |

Gefordert waren 114/120 und 54/60. Keine Regel wurde eingefroren, der Prüfsatz blieb ungenutzt. E5 braucht im Deno-Prozess beim Kaltstart 2,2–2,4 s CPU und 314–336 MiB zusätzlich. Das liegt über dem gehosteten Budget von 2 s CPU und 256 MB.

Lokal bestanden: `pnpm lint` mit 8.192 MiB, `pnpm typecheck`, `pnpm format:check`, `pnpm check:content`, `pnpm check:i18n`, `pnpm check:ai`. `pnpm test:tools` 346/346 und 39/39.

## Abnahme

- [x] Modellrevisionen, Gewichte und Tokenizer verifiziert.
- [x] V2 und V3b auf dem W1-Satz gemessen, GTE als englischer Vergleich.
- [x] Ressourcen im isolierten Deno-Prozess gemessen. Ein lokaler Edge-Worker war ohne Docker nicht verfügbar.
- [x] Keine Regel qualifiziert, daher keine eingefrorene Regel und kein Prüfsatzlauf.
- [ ] GitHub-CI.
- [ ] Entscheidung zum weiteren Vorgehen bei P3-29.01 (Architekturfrage M3).
