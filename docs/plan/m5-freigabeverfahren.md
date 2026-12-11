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

## Klangbelege erzeugen

```sh
pnpm content:sound-pack --level 1
pnpm content:sound-pack --level 2
pnpm content:sound-pack --level 1 --unit fundament.reading-and-listening
```

Der Aufruf erzeugt die Aufnahmen und aktualisiert die dazugehörige Prüfmappe. Er benötigt Chromium aus Playwright oder den konfigurierten lokalen Chromium-Pfad. Für den Klang nutzt Chromium bei 48 kHz mono die geladenen App-Klavierproben, deren vorhandenen Stimmausgleich und `createAudioEngine` mit dem App-Sampler und den App-Standardwerten von 440 Hz und Lautstärke 0,8. Die WAV-Dateien enthalten 16-Bit-PCM. Ab einem geschätzten WAV-Umfang über 500 MB verwendet das Werkzeug verlustfreies FLAC über `ffmpeg`. Das Verzeichnis `klang/` enthält die Aufnahmen, die JSON-Messwerte und die Hörliste für M6. Die Skript-freien HTML-Seiten verlinken diese Dateien relativ.

Die Belege erfassen die acht Aufgaben-Seeds pro Spezifikation und die Fehlerwiederholungen. Aufgabenbelege tragen den Prüfwert des Übungssatzes und erscheinen in jeder referenzierenden Lektion. Bei Rhythmusaufgaben werden das Vorspiel, der Aufnahmezyklus mit Klicks und der Aufnahmezyklus mit reinem Einzähltakt aufgezeichnet. Es gilt das Tempo der erzeugten Aufgabe. Bei Tastenaufgaben ist die gehaltene Zieltaste der feste Eingabebeleg. Tempoänderungen im Übungsmodus, beliebige Tasteneingaben, persönliche Stimmung und Lautstärke bleiben individuelle Interaktionen.

Die Analyse misst Einsätze gegen die geplante Zeitleiste mit einer Toleranz von 20 ms, Pitchy-Tonhöhen innerhalb von ±35 Cent und Nachklang in notierten Pausen und A/B-Trennungen über −30 dBFS. Die Pegelprüfung meldet Spitzen ab −0,1 dBFS und Stille über 0,5 s in erwarteten Tonfenstern. Die Zeit zwischen erkannten Grundschlägen wird mit dem Solltempo verglichen. Die Messwerte enthalten außerdem die RMS-Pegel je Datei. Ein fehlender erkannter Einsatz ist ein Messbefund zur Nachprüfung. Mehrstimmige Tonhöhen, Klangfarbe und subjektive Hörbarkeit stehen auf der Hörliste.

Diese Aufnahmen sind reproduzierbare Prüfbelege für die Klangberechnung. Geräteabnahme, reale Latenz, Lautsprecher, Kopfhörer und Bluetooth gehören zu M6. Fachliche und hörbezogene Entscheidungen treffen die zuständigen Prüfer.

## Erst- und Zweitdurchgang

1. Einen Bericht unter `docs/quality/m5/` ablegen. Die Referenzen im Prüfbogen sind Pfade ab Repository-Wurzel. Berichte müssen beim Import und bei der späteren Katalogprüfung existieren.
2. Im erzeugten JSON `round` auf `erst` setzen und `reviewer`, `date` (YYYY-MM-DD) und `reports` ausfüllen. Das Feld `areas` steht vorausgefüllt in jeder Datensatzzeile. In den tatsächlich geprüften Zeilen `result` auf `bestanden` oder `nachbessern` setzen und Befunde bei Bedarf in `remark` notieren. Leere Ergebnisfelder bleiben `null`.
3. Mit `pnpm content:review --record <prüfbogen.json>` importieren. Der Import prüft jede Zeile auf den aktuellen Prüfwert. Als bestanden gilt für den Status ein Erstdurchgang mit den anwendbaren Bereichen der Zeile. Der Import trägt ihn im versionierten Protokoll ein und setzt den Datensatz bei Bedarf auf `in_pruefung`.
4. Die unabhängige zweite Person verwendet `zweit`, eine eigene Prüfkennung, ein Datum ab der Erstprüfung und ihren eigenen Bericht. Den ausgefüllten Bogen über denselben Befehl importieren. Ein aktuelles `nachbessern` sperrt die Freigabe und nimmt einen Datensatz gegebenenfalls aus `in_pruefung`. Bei einem bereits veröffentlichten Datensatz blockiert der Eintrag die weitere Publikation. Die verantwortliche Person entscheidet über Rücknahme oder Korrektur des Inhalts und seiner Abhängigkeiten.

Für den Zweitdurchgang der Stufen 1–2 durch eine Person gibt es eine Tabellenfassung: `pnpm content:second-round --prepare` erzeugt aus dem Zweitbogen der Kern-Hülle `pruefbogen-zweit.csv`, `--from-csv` wandelt die ausgefüllte Tabelle in einen Bogen für `content:review --record` zurück. [Anleitung](../quality/m5/zweitdurchgang/README.md)

Wenn ein Prüfwert veraltet ist, die Mappe erneut erzeugen und die betroffenen Zeilen mit aktuellem Stand neu prüfen. Historische Einträge bleiben im Protokoll. Eine Freigabe unter dem veralteten Prüfwert scheitert in CI.

## Anwendbare Prüfbereiche

`fachlich`, `sprache-de`, `sprache-en-us` und `sprache-en-gb` gelten für jeden Datensatz. `notation` kommt für sichtbare Notenbilder, Klaviaturen und Notensymbole hinzu. `klang` kommt für vorhandene Wiedergabepfade hinzu. Je Übungsspezifikation fließen die 64 festen Seeds einschließlich ihrer Fehlerwiederholungen ein. Einführungskarten und Artikel haben eigene Prüfbogenzeilen. Die anwendbaren Bereiche sind Bestandteil des Prüfwerts. Prüfprotokoll und Prüfbogen verwenden Schema-Version 2. Alte Prüfbögen der Version 1 werden mit Hinweis zur Neuerzeugung abgewiesen.

## Freigabe nach Nachweis

```sh
pnpm content:release --plan <id> [weitere-ids]
pnpm content:release --apply <id> [weitere-ids]
```

Der Plan zeigt den aktuellen Status, fehlende oder veraltete Nachweise, Nachbesserungen und noch unveröffentlichte Abhängigkeiten. `--apply` prüft die komplette Hülle mit beiden Durchgängen und publiziert sie gemeinsam über `content:publish`. Eine Veröffentlichung mit unvollständiger Hülle scheitert vor dem Speichern. Bei einem Fehler in der Publikation stellt das Werkzeug die vorherigen Dateien wieder her. Prüfberichte, Protokoll und öffentliche JSON-Diffs gehen gemeinsam ins Review.

Das Protokoll liegt in `packages/content/src/release-log.json`. Check und Publish erzwingen den Erstnachweis für `in_pruefung` und beide Nachweise für `freigegeben`. Die Prüfmappen sind lokale Arbeitsunterlagen. Der Produktions-Export wird auf Katalogentwürfe und Prüfmappe geprüft. [ADR 0087](../decisions/0087-freigabe-nur-mit-gebundenem-pruefnachweis.md)
