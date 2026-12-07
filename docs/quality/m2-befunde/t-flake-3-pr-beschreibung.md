# T-Flake-3 – Tutor-Paralleltest mit Anfragepool

Branch `codex/t-flake-3-tutor-wave` auf `main@d66a207`.

Variante B hält die Welle bei 60 logischen Anfragen und begrenzt die Gleichzeitigkeit auf sechs. Der Pool nutzt die vorhandene Antwortdiagnose für zwei eng umrissene Infrastrukturfehlerklassen. Die Budgetprüfung gleicht signierte Nachweise mit dem PostgreSQL-Zähler ab. Ausgabe und Trace zählen sämtliche Antworten und Wiederholungen. Details stehen in der [Triage](triage.md#t-flake-3--begrenzte-tutor-welle-07122026).

`node --test tools/tutor-parallel-diagnostics.test.mjs` prüfte sechs Fälle erfolgreich, darunter Parallelität, serielle Wiederholungen, Fehlerklassen, fehlerhafte Antworten und Budgetgrenzen. Die lokalen Integrationsläufe mit den offiziellen Slim-Images bestanden in 17 von 20 Fällen. Drei Wellen brachen bei 500ern ohne Retirement-Kennung ab. Drei leere 503er in erfolgreichen Wellen wurden wiederholt. Im Einzelbetrieb bestanden zehn weitere Wellen. Die elfte scheiterte an derselben Fehlerklasse. Die lokale Abnahme von 20 fehlerfreien Wellen steht aus. Claude Code stößt fünf aufeinanderfolgende Supabase-Jobs am finalen Head an.
