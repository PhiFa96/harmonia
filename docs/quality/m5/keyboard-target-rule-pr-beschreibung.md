# Gemeinsame Regel für Klaviatur-Zielbilder

Branch `codex/keyboard-target-rule` auf `main@d66a207`.

`keyboardExampleTargets` leitet die markierten MIDI-Tasten und die Töne außerhalb des Ausschnitts aus derselben Partitur ab. Die App behält die Originalschreibweise für die Ansage. `usesGrandStaffImage` wählt bei Klaviaturbeispielen mit zwei Systemen das große Lernbild. Das Katalogschema weist dabei getrennte Stimmen und mehrstimmige Takte ab. Die Prüfmappe nutzt dieselben Funktionen wie die App. Für `KEY_FIND` liefert `keyFindKeyboardRange` den festen Ausschnitt oder den kleinsten der drei bisherigen Standardbereiche.

## Vergleich gegen die Basis

- Alle 1.171 Ergebnisse aus `createProtocol(…).subject(…)` sind identisch.
- Stufe 1 mit 16 Dateien und Stufe 2 mit 20 Dateien wurden auf Basis und Arbeitsbranch neu erzeugt. `diff -qr` meldete null Unterschiede.
- 104 Katalog-Klaviaturen einschließlich zehn zweisystemiger Beispiele wurden gegen die tatsächlich gerenderten SVG-Markierungen und die Validierung geprüft. Fünf `KEY_FIND`-Sätze mit sechs Spezifikationen ergaben über 64 Seeds je Spezifikation 768 Erst- und Wiederholungsaufgaben mit passendem Ausschnitt.
- Negativfälle decken einen Ton außerhalb des Bereichs, `parts` und Mehrstimmigkeit ab.

`pnpm lint`, `pnpm typecheck`, `pnpm check:content`, `pnpm test:tools` sowie der Produktions-Webexport und seine Prüfung mit `pnpm check:content:bundle` liefen erfolgreich.

Die sechs betroffenen App-Suiten deckten 36 Fälle ab. Ein Fall zur Klaviatureinführung überschritt im Sammellauf die Zeitgrenze und bestand im gezielten Wiederholungslauf. `pnpm test` stoppte in zwei Dreiklangtests an deren Zeitgrenzen. Beide bestanden in der gezielten Wiederholung mit einem Worker. Ein ergänzender Lauf des Inhaltspakets bestand 1.519 von 1.527 Fällen. Die acht Fälle mit Zeitüberschreitung bestanden in der gezielten Wiederholung mit einem Worker. Die vollständige Testsuite am PR-Head bleibt für die CI offen.
