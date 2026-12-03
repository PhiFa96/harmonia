# M5 – Prüfmappe und Freigabe

## Mappe erzeugen

```sh
pnpm content:review-pack --level 1
pnpm content:review-pack --level 2
pnpm content:review-pack --level 1 --unit notation.l1.staff
```

Die vollständigen Mappen liegen unter `artifacts/quality/m5-pruefmappe/stufe-1/` und `stufe-2/`. Die Einzelmappe liegt darunter in `einheiten/<id>/`. Die Übersichtsseite `index.html` verlinkt auf die Einheiten und den leeren Prüfbogen. Die Notenschrift ist in die HTML-Seiten eingebettet. Öffnen lässt sich die Mappe offline im Browser. Gelbe Felder markieren US-/UK-Abweichungen.

Pro Übungsspezifikation einer Lektion erscheinen acht repräsentierbare Seed-Beispiele mit getrennt aufklappbarer Fehlerwiederholung. Die Zahl der Spezifikationen zählt die Einträge in den referenzierten Übungssätzen je Lektion. Das Feld `count` gibt die Häufigkeit im Übungssatz an. Für die Prüfwerte werden je Spezifikation alle 64 festen Seeds berechnet. Die Klangzeitleisten zeigen Partiturereignisse und Tempo. Für reine Hörfragen ist die Klangquelle ohne vorweggenommenes Lösungsbild dargestellt. Die tatsächliche Audiowiedergabe, Geräte und Schrift-Rasterisierung sind eigene Prüfschritte.

Quellenbefunde erscheinen bei den zugeordneten Datensätzen. Einträge mit unklarer Zuordnung oder ohne Datensatz in der gewählten Mappe können zusätzlich in der Übersicht stehen. Die Datensatzliste im Prüfbogen enthält auch mittelbare Voraussetzungen und Textquellen. Die Liste der Wissensartikel einer Lektion folgt unmittelbar geübten Fähigkeiten und berücksichtigt die früheste Einführungsstufe aller Fähigkeiten des Artikels.

## Erst- und Zweitdurchgang

1. Einen Bericht unter `docs/quality/m5/` ablegen. Die Referenzen im Prüfbogen sind Pfade ab Repository-Wurzel. Berichte müssen beim Import und bei der späteren Katalogprüfung existieren.
2. Im erzeugten JSON `round` auf `erst` setzen und `reviewer`, `date` (YYYY-MM-DD), `areas` und `reports` ausfüllen. Die Bereiche sind `fachlich`, `sprache-de`, `sprache-en-us`, `sprache-en-gb`, `notation` und `klang`. In den tatsächlich geprüften Zeilen `result` auf `bestanden` oder `nachbessern` setzen und Befunde bei Bedarf in `remark` notieren. Leere Ergebnisfelder bleiben `null`.
3. Mit `pnpm content:review --record <prüfbogen.json>` importieren. Der Import prüft jede Zeile auf den aktuellen Prüfwert. Als bestanden gilt für den Status ein Erstdurchgang mit allen sechs Bereichen. Der Import trägt ihn im versionierten Protokoll ein und setzt den Datensatz bei Bedarf auf `in_pruefung`.
4. Die unabhängige zweite Person verwendet `zweit`, eine eigene Prüfkennung, ein Datum ab der Erstprüfung und ihren eigenen Bericht. Den ausgefüllten Bogen über denselben Befehl importieren. Ein aktuelles `nachbessern` sperrt die Freigabe und nimmt einen Datensatz gegebenenfalls aus `in_pruefung`. Bei einem bereits veröffentlichten Datensatz blockiert der Eintrag die weitere Publikation. Die verantwortliche Person entscheidet über Rücknahme oder Korrektur des Inhalts und seiner Abhängigkeiten.

Wenn ein Prüfwert veraltet ist, die Mappe erneut erzeugen und die betroffenen Zeilen mit aktuellem Stand neu prüfen. Historische Einträge bleiben im Protokoll. Eine Freigabe unter dem veralteten Prüfwert scheitert in CI.

## Freigabe nach Nachweis

```sh
pnpm content:release --plan <id> [weitere-ids]
pnpm content:release --apply <id> [weitere-ids]
```

Der Plan zeigt den aktuellen Status, fehlende oder veraltete Nachweise, Nachbesserungen und noch unveröffentlichte Abhängigkeiten. `--apply` prüft die komplette Hülle mit beiden Durchgängen und publiziert sie gemeinsam über `content:publish`. Eine Veröffentlichung mit unvollständiger Hülle scheitert vor dem Speichern. Bei einem Fehler in der Publikation stellt das Werkzeug die vorherigen Dateien wieder her. Prüfberichte, Protokoll und öffentliche JSON-Diffs gehen gemeinsam ins Review.

Das Protokoll liegt in `packages/content/src/release-log.json`. Check und Publish erzwingen den Erstnachweis für `in_pruefung` und beide Nachweise für `freigegeben`. Die Prüfmappen sind lokale Arbeitsunterlagen. Der Produktions-Export wird auf Katalogentwürfe und Prüfmappe geprüft. [ADR 0087](../decisions/0087-freigabe-nur-mit-gebundenem-pruefnachweis.md)
