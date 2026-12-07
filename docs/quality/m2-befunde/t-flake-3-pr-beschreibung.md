# T-Flake-3 – Tutor-Paralleltest mit Anfragepool

Branch `codex/t-flake-3-tutor-wave` auf `main@d66a207`.

Variante B hält die Welle bei 60 logischen Anfragen und begrenzt die Gleichzeitigkeit auf sechs. Der Pool nutzt die vorhandene Antwortdiagnose für drei eng umrissene Infrastrukturfehlerklassen. Die Budgetprüfung gleicht signierte Nachweise mit dem PostgreSQL-Zähler ab. Ausgabe und Trace zählen sämtliche Antworten und Wiederholungen. Details stehen in der [Triage](triage.md#t-flake-3--begrenzte-tutor-welle-07122026).

## Ergänzung nach CI-Lauf 47798101090

Im CI-Lauf von PR #198 kamen 30 Antworten mit HTTP 200, 18 mit HTTP 429 und zwölf mit HTTP 500 zurück. Alle zwölf 500er meldeten „Internal Server Error“ ohne Laufzeitkennung im Header oder Retirement-Signal. [CI-Lauf](https://github.com/PhiFa96/harmonia/actions/runs/47798101090).

Die Suche mit `rg -ni 'internal server error' supabase/functions/tutor supabase/functions/_shared` ergab keinen Treffer. Die Nachweisroute serialisiert Fehler aus `prepareTutorAttempt` als `{ error: outcome.error }`. Der Nachweisservice liefert dort die Codes `schema`, `content`, `rate`, `storage` und `server`. Der Handler gibt im Auffangpfad HTTP 503 mit `{ error: 'server' }` aus. `observeHandler` protokolliert einen geworfenen Fehler und reicht ihn weiter. [Tutor-Handler](../../../supabase/functions/tutor/index.ts) · [Nachweisservice](../../../supabase/functions/_shared/tutor-attempt-service.ts) · [Wrapper](../../../supabase/functions/_shared/operations.ts).

Der Klassifikator weist HTTP 500 mit exakt „Internal Server Error“ als `runtime_generic_500` aus. Die Meldung kann als Klartext, JSON-String oder einziges Meldungsfeld in JSON vorliegen. Zusätzlich gilt die exakte Bootstrap-Antwort der gepinnten CLI 3.5.0 mit `code: "Internal Server Error"` und `message: "Request failed due to an internal server error"`. JSON-Antworten mit eigenen Funktionscodes bleiben Fehler. Der Pool lässt höchstens zwei Wiederholungen pro Anfrage zu. Ein reguläres Ende erfordert einen gültigen signierten Nachweis oder einen Ratenfehler mit `Retry-After` von 1 bis 60 Sekunden. Diagnosebericht und Trace weisen Infrastrukturklasse und den Auslöser jeder Wiederholung getrennt aus. Die serielle Vorprüfung und die Budgetzusicherungen aus Variante B gelten weiter. [CLI-Bootstrap 3.5.0](https://github.com/supabase/cli/blob/v3.5.0/packages/stack/src/functions/serve.main.ts#L227-L248).

## Lokale Prüfungen

`node --test tools/tutor-parallel-diagnostics.test.mjs` bestand sieben Fälle. Die simulierten Antworten decken die exakte generische Meldung, Funktionsfehler, dauerhaft scheiternde Laufzeitantworten, Nachweise, Ratenantworten und die Abrechnung je Klasse ab.

Die erste lokale Serie bestand 19 von 20 Läufen. Lauf 12 lieferte einen generischen JSON-500er. Danach wurde die exakte Bootstrap-Antwort der CLI ergänzt. Die abschließende Serie mit `pnpm db:test:tutor --wave-diagnostics` bestand **20 von 20 Läufen**. Alle seriellen Vorprüfungen liefen durch und alle Wellen endeten mit dem Zählerstand 30. Insgesamt wurden 5 gebuchte Antworten ohne Nachweis durch beobachtete Infrastrukturfehler erklärt. Es blieben keine Wellenfehler.

| Laufzeitklasse | Antworten | Wiederholungen |
| --- | ---: | ---: |
| `worker_retired` | 0 | 0 |
| `runtime_generic_500` | 1 | 1 |
| `runtime_empty_503` | 7 | 7 |

Claude Code stößt fünf aufeinanderfolgende Supabase-Jobs am finalen Head an.
