# M5-Befund T – Lokalisierter Lösungstext im Tutor

Branch `codex/tutor-solution-label` auf `main@d66a207`.

`get_exercise_context` verwendet `answerLabel` für das Lösungslabel in gewerteten Erklärungen und bei angeforderten Lösungen. Die Werkzeugversion steigt auf 4. Die Function schreibt sie bereits ausdrücklich. Promptversion 5 und Katalogversion 34 gelten weiter. Die Hinweismodus-Prüfung auf Lösungsdaten im Modellkontext bleibt erhalten.

## Lokale Nachweise

- `pnpm check:tutor` prüfte 1.487 Fälle mit simuliertem Transport. Darin enthalten sind Werkzeugaufrufe für alle 13 betroffenen Aufgabentypen in DE, en-US und en-GB samt Abgleich mit `answerLabel`.
- `pnpm check:tutor:catalogue`, `pnpm check:tutor:benchmark` und `pnpm check:deno` liefen erfolgreich. Die Benchmark-Proben verwenden lokale Fixtures.
- Alle 1.171 Prüfwerte aus `createProtocol(…).subject(…)` sind gegenüber der Basis identisch. Der Katalog ist bytegleich.

Mit den offiziellen Slim-Images und direkten Loopback-Healthchecks lief `pnpm db:test:tutor --wave-diagnostics` erfolgreich. Der lokale Test bestand 295 API-Prüfungen mit simuliertem Transport. Die Welle ergab 30 × HTTP 200, 30 × HTTP 429 und 30 Buchungen. Die fünf CI-Pflichtjobs am finalen Head stehen für Claude Code aus. Werkzeuge 4 erfordern eine neue echte Kalibrierung.
